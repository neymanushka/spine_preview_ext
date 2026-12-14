# Changelog

## [3.13.7] - 2026-12-14

### Fixes

- Rebuild physics motion when scrubbing, jumping to events or stepping through
  an animation in either direction.

## [3.13.6] - 2026-12-14

### Fixes

- Show zero-duration animations as static poses on the timeline and disable
  playback shortcuts for static poses and empty tracks.

## [3.13.5] - 2026-12-14

### Fixes

- Measure render FPS over the full elapsed time so slow and uneven frames
  no longer inflate the reported rate.

## [3.13.4] - 2026-12-14

### Fixes

- Step by one frame at the exported frame rate with the timeline buttons or
  arrow keys. Show the frame number and animation FPS on the timeline.

## [3.13.3] - 2026-12-14

### Fixes

- Show Play when a non-looping animation ends so one click restarts it.

## [3.13.2] - 2026-12-14

### Fixes

- Keep the current position when turning off Loop after multiple cycles,
  including while paused.

## [3.13.1] - 2026-12-14

### Fixes

- Resume looping animations from the paused position after any number of cycles.

## [3.13.0] - 2026-11-19

### Features

- Add a Slot names overlay that labels slots at their bones, including slots
  without attachments.

## [3.12.1] - 2026-11-18

### Fixes

- Detach keyboard shortcuts when the preview loses focus, so inactive previews
  do not handle playback keys or Escape while working in another editor.

## [3.12.0] - 2026-11-16

### Features

- Show a PMA badge in the status bar whenever the selected skeleton references any
  PMA page. List page counts and names in a tooltip; keep the badge visible in narrow windows.
- Count only texture pages referenced by the selected skeleton, including all
  skins, meshes and sequence frames.
- Separate original demos into `demo/straight`. Add `demo/pma/demo.atlas`
  with genuine PMA and straight-alpha texture pages and three skeletons using
  PMA only, straight alpha only, or both, with animated Normal/Additive samples.

## [3.11.2] - 2026-11-10

### Fixes

- Expand the animation panel to fit full names, durations and track conflict
  badges. Scroll horizontally when a row cannot fit in the available window.
- Keep Loop independent for each track and preserve its setting when replacing
  an animation. New and cleared tracks start with Loop enabled.
- Apply Play/Pause, scrubbing and frame stepping only to the selected track.
  Starting an animation leaves paused tracks stopped; disable Play on empty tracks.
- Disable and dim unavailable overlay controls instead of showing a message.
- Include bone lines and joints when Bone names is enabled, without drawing
  them twice when Bones is also enabled.

## [3.11.1] - 2026-11-07

### Maintenance

- Give blend mode display its own component and keep tooltip containers and
  Escape listeners stable while live content updates.

## [3.11.0] - 2026-11-07

### Features

- Show rendered slot counts by blend mode in Performance, with non-normal slot
  names in a hover or keyboard-focus tooltip. Sample only while the panel is open.

## [3.10.7] - 2026-11-07

### Fixes

- Make the entire animation row select its animation, including padding around
  the label, while keeping Copy as an independent button.

## [3.10.6] - 2026-11-07

### Maintenance

- Upgrade Preact to 11.2 and explicitly type nullable skeleton refs for the new API.

## [3.10.5] - 2026-11-07

### Fixes

- Prevent animation tooltips from overlapping after clicking an animation and
  hovering another. Keep keyboard focus descriptions and Escape dismissal.

## [3.10.4] - 2026-11-06

### Maintenance

- Read version, animations, physics constraints and available skins directly
  from the selected skeleton instead of copying export metadata into UI state.

## [3.10.3] - 2026-11-06

### Maintenance

- Give selected-skeleton activation, visibility and skins their own hook, keeping
  playback and track control separate.

## [3.10.2] - 2026-11-06

### Fixes

- Make animation selection accessible with native buttons and keyboard controls.
  Show animation tooltips on focus, associate their descriptions with the buttons,
  and dismiss them with Escape. Focused buttons retain their native Space action.

## [3.10.1] - 2026-11-06

### Maintenance

- Share button, slider and list styles, and reuse metric rows in Performance.
- Separate playback, camera controls and frame updates from the preview layout.
- Rename the profiler module to reflect both draw-call and CPU update metrics.

## [3.10.0] - 2026-11-06

### Features

- Add CPU update time to Performance: smoothed animation and skeleton pose update
  time and single-update peak in milliseconds. Excludes overlays and rendering;
  collected only while the panel is open, with reset on skeleton changes.

## [3.9.0] - 2026-11-05

### Features

- Add an on-demand Performance side panel with actual WebGL draw calls per
  rendered frame and peak count. Collection starts when opened and stops
  completely when closed. Visible overlays are included and can be hidden from
  the panel. The counter works while paused and after context restore.

## [3.8.0] - 2026-11-02

### Features

- Add an independent Bone names overlay. Labels follow active bone joints during
  playback and scrubbing, keep a constant screen size when zooming, and use light
  text with a dark outline for contrast.

## [3.7.0] - 2026-11-02

### Features

- Add mesh hulls, region attachment outlines, clipping polygons and path curves
  with control handles to the Overlays panel. Each layer can be enabled separately
  and indicates when its attachment type is absent from the skeleton.

## [3.6.0] - 2026-10-31

### Features

- Debug overlays for bones, mesh wireframes, exported bounding box attachments
  and the skeleton origin. Choose layers from the Overlays panel, temporarily
  hide them without losing the selection, and keep the selection when switching
  skeletons. Overlays follow playback, scrubbing, zoom and pan.

## [3.5.2] - 2026-10-31

### Fixes

- A broken or incompatible skeleton no longer blocks other skeletons next to
  the same atlas. Failed files are marked in the selector and show their own
  error when selected; the first working skeleton opens automatically.

## [3.5.1] - 2026-10-31

### Internal

- Restrict webview scripts and styles with per-page CSP nonces, limit asset
  requests to VS Code resources, and disable dynamic JavaScript evaluation
  using PixiJS's CSP-compatible helpers.

## [3.5.0] - 2026-10-29

### Features

- Load binary Spine `.skel` skeletons alongside `.json` files next to an atlas.

## [3.4.1] - 2026-10-27

### Internal

- Packaging moves to `@vscode/vsce` 4, which needs Node 22: the project now
  pins Node 22.23.4 and `engines.node` requires `>=22`

## [3.4.0] - 2026-10-24

### Features

- The animation tooltip names the physics constraints an animation sets
  moving (`drives physics: pendulum`): a constraint reacts to its bone moving,
  so an animation drives it by keying that bone or any of its parents, even
  without physics keys of its own

### Fixes

- The animation no longer blinks out while the editor is being resized:
  resizing the canvas clears it, and the frame was only redrawn on the next
  tick, so every resize step showed an empty canvas first

## [3.3.0] - 2026-10-24

### Features

- The animation tooltip opens with a summary of what the animation drives:
  how many bones and slots, plus attachments, color, deform, sequence, draw
  order, IK, transform, path and physics keys where present
- Track conflicts in the animation list: badges mark the other tracks whose
  animation keys the same properties as this one would on the active track.
  A red badge counts the higher tracks that will hide it there, a yellow one
  the lower tracks it will override - `T4` for one track, `T4 +3` for the
  nearest plus three more. The tooltip names every track, its animation and
  how many properties they share, in the colour of the matching badge

## [3.2.0] - 2026-10-24

### Features

- The Tracks panel lists only the tracks in use plus one free track after
  them, instead of a fixed five. Starting an animation on the free track adds
  the next one, so there is no upper limit on tracks
- A track can be cleared with the × button that appears on hover. The pose
  drops what that track animated straight away, even while paused, and the
  list shrinks back when the last track in use is cleared

## [3.1.0] - 2026-10-24

### Features

- The Tracks panel shows the name of the animation playing on each track, or
  a dash for an empty one, so the tracks can be told apart without selecting
  each of them

### Fixes

- Switching skeleton files resets the file being opened: its tracks are
  cleared back to the first animation on track 0 and its skin to the default.
  Before, a file came back with the tracks and skin left on it while the Skins
  panel showed none selected

## [3.0.2] - 2026-10-24

### Fixes

- Copying an animation name awaits the clipboard write instead of dropping the
  promise

### Internal

- Hardening: the skeleton list and the atlas URI are written into the webview
  page as JSON with `<` escaped, so the inline script no longer relies on how
  VS Code encodes URIs
- TypeScript 6.0, the newest version typescript-eslint supports
- ESLint 10, typescript-eslint 8.72, esbuild 0.28, Prettier 3.9 and
  `@types/node` 20 to match the Node version VS Code ships; the unused
  `eslint-plugin-import` and the standalone `@typescript-eslint/parser` are gone
- Stricter compiler checks (unused locals/parameters, `noImplicitOverride`,
  `verbatimModuleSyntax` for the webview) and an es2022 target for the webview
  bundle
- Development needs Node 20.19+; the project `.npmrc` pins it for pnpm

## [3.0.1] - 2026-10-17

### Fixes

- Faster startup: the WebGL renderer is built directly instead of through
  PIXI `Application`, skipping a throwaway WebGL context that cost 100-150 ms
  inside a VS Code webview (renderer init ~870 ms -> ~650 ms)

## [3.0.0] - 2026-10-17

### Breaking

- Rendering moves to PixiJS 8 and the official Spine runtime for it
  (`@esotericsoftware/spine-pixi-v8` 4.2). The runtime targets Spine 4.2
  exports; 4.1 exports generally load, but 4.0 and 3.x exports are no longer
  supported

### Internal

- PixiJS and the Spine runtime are bundled into `out/webview/app.js` with the
  UI, so the `libs/` folder is gone and the preview still needs no network
- PIXI and Spine types come from their packages instead of hand-written
  declarations

## [2.3.1] - 2026-09-18

### Fixes

- An event firing steadily no longer holds a single toast open indefinitely: a
  repeat replays the toast, which restarted its fade, so the counter climbed for
  as long as the animation ran. Folding is now bounded by a window measured from
  when the toast opened, and the queue turns over while the burst continues

## [2.3.0] - 2026-09-18

### Features

- Timeline panel with play/pause, frame stepping, a scrubber and the animation's
  duration, driving the track selected in the tracks panel
- Event markers under the scrubber: click one to jump to it, hover for the names,
  and events authored on the same frame share a marker
- Fired events are announced as toasts above the timeline and the marker they
  came from flashes; repeats of one name collapse into a counter
- Playback speed from 0.1x to 5x
- Space toggles playback, left/right arrows step a frame, and a forward step
  reports the events it crossed
- Loop moves out of the toolbar into the timeline, and now governs only playback:
  scrubbing and stepping stop on the first and last frame instead of wrapping

### Internal

- The demo ships two skeletons, fruits and vegetables, so the skeleton selector
  and the skins panel have something to switch between
- The demo's six textures are packed onto one atlas page instead of one page each

## [2.2.0] - 2026-09-16

### Features

- UI now follows the VS Code theme: every colour maps onto a `--vscode-*` variable
- Canvas background switch: checkerboard (default), dark, light, editor background
- Zoom range widened to 5%-800% with a proportional step, anchored at the cursor
- Zoom slider is logarithmic, with a percentage readout that resets the view
- Loading, empty and error states instead of a blank canvas when assets fail
- Keyboard focus styles, real buttons and labels across the panels

### Fixes

- Mouse wheel over a panel scrolls it instead of zooming the canvas
- Panning and double-click reset no longer trigger from inside the panels
- Double-click resets zoom as well as pan
- Stats readout no longer re-renders the whole UI on every frame
- Non-skeleton `.json` files next to the atlas are no longer loaded as skeletons
- Asset loading failures are reported instead of silently swallowed

### Internal

- Preact is bundled from npm and the webview is written in JSX; `htm` and the UMD
  builds of preact are gone, and the webview is type-checked and linted
- `.vscodeignore` keeps sources, demo assets and sourcemaps out of the package

## [2.0.0] - 2026-03-22

### Features

- Preact added with full webview refactor
- Separated components architecture
- Redesigned panels UI
- Tooltip support
- Mouse wheel zoom
- Drag and pan support
- Copy name context menu
- README screenshot and demo asset

### Fixes

- Resolve ESLint errors and webview TypeScript diagnostics
- Type fixes
