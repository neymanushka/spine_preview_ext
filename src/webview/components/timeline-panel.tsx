import type { Animation } from '@esotericsoftware/spine-pixi-v8';
import { useEffect, useMemo, useRef } from 'preact/hooks';
import { collectEvents } from '../animation-events';
import type { AnimationEvent } from '../animation-events';

export const PLAYBACK_SPEEDS = [0.1, 0.25, 0.5, 1, 2, 5] as const;

const SCRUBBER_STEP_SECONDS = 0.001;
const FPS_DECIMAL_PLACES = 3;
const TIME_DECIMAL_PLACES = 3;
const COMPACT_TIMELINE_MAX_WIDTH_PX = 480;
// The thumb is 12px wide and its centre only travels between 6px and
// `width - 6px`. Event markers have to use the same inset or they drift away
// from the playhead towards both ends of the track.
const THUMB_SIZE_PX = 12;
// Markers are found by their formatted time, so the attribute and the lookup
// have to round identically.
const EVENT_TIME_DIGITS = 3;

const EXPORTED_FPS_TITLE = 'Animation FPS from the Spine export';
const FALLBACK_FPS_TITLE = 'Default FPS. The export has no valid frame rate.';

const formatTime = (seconds: number) => `${seconds.toFixed(TIME_DECIMAL_PLACES)}s`;

export const formatTimelinePosition = (seconds: number, fps: number) => {
  return `${formatTime(seconds)}\nFrame ${Math.round(seconds * fps)}`;
};

export const timelinePanelStyles = `
.timeline-container {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    padding: var(--sp-2) var(--sp-3);
    user-select: none;
}
.timeline-button {
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    padding: 0;
    border: 1px solid transparent;
    color: var(--text-secondary);
}
.timeline-button:hover:not(:disabled) {
    color: var(--text-primary);
}
.timeline-button:disabled { opacity: 0.4; cursor: default; }
.timeline-button.is-play { color: var(--text-primary); }
.timeline-button.is-active { color: var(--accent); border-color: var(--accent); }
.timeline-time {
    flex-shrink: 0;
    min-width: 54px;
    color: var(--text-secondary);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
}
.timeline-position { display: contents; }
.timeline-time-current { display: grid; text-align: right; color: var(--text-primary); white-space: pre; }
.timeline-time-current::before {
    content: attr(data-end-position);
    visibility: hidden;
    grid-area: 1 / 1;
}
.timeline-time-current > span { grid-area: 1 / 1; }
.timeline-fps { display: block; white-space: nowrap; }
.timeline-track { flex: 1; min-width: 0; padding-top: var(--sp-1); }
.timeline-range { display: block; width: 100%; margin: 0; }
/* Markers sit under the track rather than over it, so a click still lands on
   the slider and each tick keeps a hit area worth aiming at. */
.timeline-markers { position: relative; height: 9px; margin-top: 3px; }
.timeline-marker {
    position: absolute;
    top: 0;
    display: flex;
    justify-content: center;
    width: 11px;
    height: 100%;
    margin-left: -5.5px;
    padding: 0;
    background: none;
    border: none;
    cursor: pointer;
}
.timeline-marker-tick {
    width: 2px;
    height: 100%;
    border-radius: 1px;
    background: var(--event-marker);
}
.timeline-marker:hover .timeline-marker-tick { background: var(--text-primary); }
.timeline-marker.is-fired .timeline-marker-tick { animation: marker-flash 500ms ease-out; }
@keyframes marker-flash {
    0% { background: var(--text-primary); transform: scale(2, 1.8); }
    100% { background: var(--event-marker); transform: scale(1, 1); }
}
.timeline-speed {
    flex-shrink: 0;
    padding: 2px var(--sp-1);
    background: var(--vscode-dropdown-background, var(--input-bg));
    color: var(--vscode-dropdown-foreground, var(--input-fg));
    border: 1px solid var(--vscode-dropdown-border, var(--input-border-color));
    border-radius: var(--radius);
    font-family: inherit;
    font-size: 12px;
    outline: none;
    cursor: pointer;
}
.timeline-speed:hover { border-color: var(--accent); }
.timeline-empty {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--text-secondary);
    font-size: 12px;
}
@container (max-width: ${COMPACT_TIMELINE_MAX_WIDTH_PX}px) {
    .timeline-container { flex-wrap: wrap; }
    .timeline-speed { margin-left: auto; }
    .timeline-position, .timeline-empty {
        flex-basis: 100%;
        order: 1;
    }
    .timeline-position { display: flex; align-items: center; gap: inherit; }
}`;

type EventMarker = {
  readonly time: number;
  readonly label: string;
};

// Events authored on the same frame would stack into one unreadable tick, so
// they share a marker and list their names in its tooltip.
function groupByTime(events: readonly AnimationEvent[]): readonly EventMarker[] {
  const names = new Map<number, string[]>();
  events.forEach((event) => {
    const existing = names.get(event.time);
    if (existing) existing.push(event.name);
    else names.set(event.time, [event.name]);
  });
  return [...names].map(([time, grouped]) => ({
    time,
    label: `${grouped.join(', ')} @ ${time.toFixed(EVENT_TIME_DIGITS)}s`,
  }));
}

function markerOffset(ratio: number) {
  return `calc(${THUMB_SIZE_PX / 2}px + (100% - ${THUMB_SIZE_PX}px) * ${ratio})`;
}

function PlayIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M5 2.5l9 5.5-9 5.5v-11z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M4 3h3v10H4V3zm5 0h3v10H9V3z" />
    </svg>
  );
}

function StepBackIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M3 3h2v10H3V3zm11 0v10L6 8l8-5z" />
    </svg>
  );
}

function StepForwardIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M11 3h2v10h-2V3zM2 3l8 5-8 5V3z" />
    </svg>
  );
}

function LoopIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M3 8a5 5 0 0 1 5-5h5" />
      <path d="M11 1l2 2-2 2" />
      <path d="M13 8a5 5 0 0 1-5 5H3" />
      <path d="M5 11l-2 2 2 2" />
    </svg>
  );
}

export function TimelinePanel({
  animation,
  frameRate,
  playing,
  loop,
  speed,
  onTogglePlay,
  onScrub,
  onStep,
  onLoop,
  onSpeed,
  scrubberRef,
  timeLabelRef,
  flashRef,
}: {
  animation: Animation | null;
  frameRate: { fps: number; hasExportedFps: boolean };
  playing: boolean;
  loop: boolean;
  speed: number;
  onTogglePlay: () => void;
  onScrub: (time: number) => void;
  onStep: (frames: number) => void;
  onLoop: (value: boolean) => void;
  onSpeed: (value: number) => void;
  // Both are written to by the render loop - see the ticker effect in use-preview-frame.ts.
  scrubberRef: { current: HTMLInputElement | null };
  timeLabelRef: { current: HTMLSpanElement | null };
  // Filled in below so <App> can flash a marker straight from the Spine event
  // listener without a state update per event.
  flashRef: { current: ((time: number) => void) | null };
}) {
  const markers = useMemo(() => (animation ? groupByTime(collectEvents(animation)) : []), [animation]);
  const markersRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    flashRef.current = (time: number) => {
      const marker = markersRef.current?.querySelector(`[data-event-time="${time.toFixed(EVENT_TIME_DIGITS)}"]`);
      if (!(marker instanceof HTMLElement)) return;
      // An event that fires again while the previous flash is still running has
      // to restart it, and a class the element already carries would not
      // re-trigger the animation without forcing a reflow in between.
      marker.classList.remove('is-fired');
      marker.getBoundingClientRect();
      marker.classList.add('is-fired');
    };
    return () => {
      flashRef.current = null;
    };
  }, [flashRef]);

  const duration = animation?.duration ?? 0;
  const idle = duration <= 0;
  const displayedFps = Number(frameRate.fps.toFixed(FPS_DECIMAL_PLACES));
  const fpsTitle = frameRate.hasExportedFps ? EXPORTED_FPS_TITLE : FALLBACK_FPS_TITLE;

  return (
    <div class="panel timeline-container" data-panel>
      <button
        type="button"
        class="ui-icon-button timeline-button"
        title="Step back one frame (Left arrow)"
        aria-label="Step back one frame"
        disabled={idle}
        onClick={() => onStep(-1)}
      >
        <StepBackIcon />
      </button>
      <button
        type="button"
        class="ui-icon-button timeline-button is-play"
        title={playing ? 'Pause (Space)' : 'Play (Space)'}
        aria-label={playing ? 'Pause' : 'Play'}
        disabled={idle}
        onClick={onTogglePlay}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
      <button
        type="button"
        class="ui-icon-button timeline-button"
        title="Step forward one frame (Right arrow)"
        aria-label="Step forward one frame"
        disabled={idle}
        onClick={() => onStep(1)}
      >
        <StepForwardIcon />
      </button>

      {idle ? (
        <span class="timeline-empty" title={animation?.name}>
          {animation ? `Static pose · ${animation.name}` : 'No animation on this track.'}
        </span>
      ) : (
        <div class="timeline-position">
          <span
            class="timeline-time timeline-time-current"
            data-end-position={formatTimelinePosition(duration, frameRate.fps)}
          >
            <span ref={timeLabelRef} />
          </span>
          <div class="timeline-track">
            <input
              class="ui-range timeline-range"
              type="range"
              min="0"
              max={duration}
              step={SCRUBBER_STEP_SECONDS}
              ref={scrubberRef}
              aria-label="Animation time"
              onInput={(e) => onScrub(parseFloat((e.target as HTMLInputElement).value))}
            />
            <div class="timeline-markers" ref={markersRef}>
              {markers.map((marker) => (
                <button
                  key={marker.time}
                  type="button"
                  class="timeline-marker"
                  data-event-time={marker.time.toFixed(EVENT_TIME_DIGITS)}
                  style={{ left: markerOffset(marker.time / duration) }}
                  title={marker.label}
                  aria-label={`Jump to event ${marker.label}`}
                  onAnimationEnd={(e) => e.currentTarget.classList.remove('is-fired')}
                  onClick={() => onScrub(marker.time)}
                >
                  <span class="timeline-marker-tick" />
                </button>
              ))}
            </div>
          </div>
          <span class="timeline-time">
            {formatTime(duration)}
            <span class="timeline-fps" title={fpsTitle}>
              {displayedFps} FPS{!frameRate.hasExportedFps && '*'}
            </span>
          </span>
        </div>
      )}

      <select
        class="timeline-speed"
        title="Playback speed"
        aria-label="Playback speed"
        value={String(speed)}
        onChange={(e) => onSpeed(parseFloat((e.target as HTMLSelectElement).value))}
      >
        {PLAYBACK_SPEEDS.map((value) => (
          <option key={value} value={String(value)}>
            {value}x
          </option>
        ))}
      </select>
      <button
        type="button"
        class={`ui-icon-button timeline-button${loop ? ' is-active' : ''}`}
        title="Loop the animation"
        aria-label="Loop the animation"
        aria-pressed={loop}
        onClick={() => onLoop(!loop)}
      >
        <LoopIcon />
      </button>
    </div>
  );
}
