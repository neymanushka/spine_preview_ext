import {
  AnimationState,
  Physics,
  PhysicsConstraintResetTimeline,
  PhysicsConstraintTimeline,
  Skeleton,
} from '@esotericsoftware/spine-pixi-v8';
import type { Animation, Spine, TrackEntry } from '@esotericsoftware/spine-pixi-v8';
import { drivenPhysics } from './animation-info';

const REPLAY_FPS = 60;
const MAX_REPLAY_SECONDS = 5;

// Only transfer solver history. The live constraints must keep their own bones,
// skeleton, configuration and clock.
const MOTION_FIELDS = [
  'ux',
  'uy',
  'cx',
  'cy',
  'tx',
  'ty',
  'xOffset',
  'xVelocity',
  'yOffset',
  'yVelocity',
  'rotateOffset',
  'rotateVelocity',
  'scaleOffset',
  'scaleVelocity',
  'remaining',
] as const;

function affectedConstraints(animation: Animation, skeleton: Skeleton) {
  const constraints = skeleton.data.physicsConstraints;
  const names = new Set(drivenPhysics(animation, constraints));
  for (const timeline of animation.timelines) {
    if (!(timeline instanceof PhysicsConstraintTimeline || timeline instanceof PhysicsConstraintResetTimeline))
      continue;
    if (timeline.constraintIndex < 0) {
      for (const constraint of constraints) names.add(constraint.name);
    } else {
      names.add(constraints[timeline.constraintIndex].name);
    }
  }
  return names;
}

export function seekPhysics(anim: Spine, entry: TrackEntry, time: number) {
  const { skeleton, state } = anim;
  if (!skeleton.physicsConstraints.length || !entry.animation) return;

  const replay = new Skeleton(skeleton.data);
  replay.setSkin(skeleton.skin);
  replay.setToSetupPose();
  const playback = new AnimationState(state.data);
  const otherConstraints = new Set<string>();
  const start = Math.max(0, time - MAX_REPLAY_SECONDS);
  for (const track of state.tracks) {
    if (!track?.animation) continue;
    const sample = playback.setAnimationWith(track.trackIndex, track.animation, false);
    if (track === entry) {
      sample.trackTime = start;
    } else {
      sample.trackTime = track.getAnimationTime();
      sample.timeScale = 0;
      for (const name of affectedConstraints(track.animation, skeleton)) otherConstraints.add(name);
    }
  }

  playback.apply(replay);
  replay.updateWorldTransform(Physics.reset);
  // Match Spine's float precision so accumulated frame steps cannot add a spurious final update.
  const frames = Math.fround((time - start) * REPLAY_FPS);
  for (let step = 0; step < frames; step++) {
    const delta = Math.min(1, frames - step) / REPLAY_FPS;
    playback.update(delta);
    replay.update(delta);
    playback.apply(replay);
    replay.updateWorldTransform(Physics.update);
  }

  const selectedConstraints = otherConstraints.size ? affectedConstraints(entry.animation, skeleton) : null;
  for (const [index, target] of skeleton.physicsConstraints.entries()) {
    const name = target.data.name;
    if (otherConstraints.has(name) && !selectedConstraints?.has(name)) continue;
    const source = replay.physicsConstraints[index];
    for (const field of MOTION_FIELDS) target[field] = source[field];
    target._reset = source._reset;
    target.lastTime = skeleton.time;
  }
}
