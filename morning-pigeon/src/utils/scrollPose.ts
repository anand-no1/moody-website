export interface Pose {
  /** Normalized screen X (0..1 left to right) */
  x: number;
  /** Normalized screen Y (0..1 top to bottom) */
  y: number;
  /** Apparent object height as fraction of viewport height */
  h: number;
  /** Roll tilt in degrees (rotation.z) */
  rollDeg: number;
  /** Pitch tilt in degrees (rotation.x) */
  pitchDeg: number;
}

export const DESKTOP_POSES: readonly Pose[] = [
  { x: 0.50, y: 0.48, h: 0.45, rollDeg: 7, pitchDeg: 14 },
  { x: 0.83, y: 0.56, h: 0.33, rollDeg: 10, pitchDeg: 9 },
  { x: 0.21, y: 0.52, h: 0.40, rollDeg: -6, pitchDeg: -6 },
  { x: 0.79, y: 0.52, h: 0.40, rollDeg: 14, pitchDeg: -10 },
];

export const SMALL_POSES: readonly Pose[] = [
  { x: 0.50, y: 0.44, h: 0.30, rollDeg: 6, pitchDeg: 12 },
  { x: 0.50, y: 0.82, h: 0.22, rollDeg: 10, pitchDeg: 8 },
  { x: 0.50, y: 0.82, h: 0.22, rollDeg: -5, pitchDeg: -4 },
  { x: 0.50, y: 0.82, h: 0.22, rollDeg: 14, pitchDeg: -10 },
];

export const TURNTABLE_SPEED = (Math.PI * 2) / 14; // gentle continuous showcase spin (~14s per full turn, pleasant for reading letter face)
export const HERO_IDLE_SPIN = (Math.PI * 2) / 7; // slightly livelier on hero

export function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

export function dampFactor(speed: number, dt: number): number {
  return 1 - Math.exp(-speed * Math.max(0, dt));
}

export function dampValue(current: number, target: number, speed: number, dt: number): number {
  return current + (target - current) * dampFactor(speed, dt);
}

export interface ComputedPoseResult {
  pose: Pose;
  poseIndex: number;
  pastLastOffset: number;
}

/**
 * Computes the interpolated target pose matching Kumo's scroll-transition mapping:
 * transitions happen smoothly across each section gap using easeInOutCubic(clamp((u - 0.04) / 0.68)).
 */
export function computeTargetPose(
  scrollY: number,
  sectionTops: readonly number[],
  innerHeight: number,
  isSmallScreen: boolean,
): ComputedPoseResult {
  const anchors = isSmallScreen ? SMALL_POSES : DESKTOP_POSES;
  const count = Math.min(anchors.length, sectionTops.length);
  if (count === 0) {
    return { pose: { ...anchors[0] }, poseIndex: 0, pastLastOffset: 0 };
  }

  let idx = 0;
  for (let i = 0; i < count - 1; i++) {
    if (scrollY >= sectionTops[i]) {
      idx = i;
    }
  }

  let pose: Pose;
  let dominantIndex = idx;

  if (idx < count - 1) {
    const startTop = sectionTops[idx];
    const span = Math.max(1, sectionTops[idx + 1] - startTop);
    const u = clamp((scrollY - startTop) / span, 0, 1);
    const k = easeInOutCubic(clamp((u - 0.04) / 0.68, 0, 1));
    const a = anchors[idx];
    const b = anchors[idx + 1];
    pose = {
      x: lerp(a.x, b.x, k),
      y: lerp(a.y, b.y, k),
      h: lerp(a.h, b.h, k),
      rollDeg: lerp(a.rollDeg, b.rollDeg, k),
      pitchDeg: lerp(a.pitchDeg, b.pitchDeg, k),
    };
    dominantIndex = k > 0.5 ? idx + 1 : idx;
  } else {
    pose = { ...anchors[count - 1] };
    dominantIndex = count - 1;
  }

  const lastTop = sectionTops[count - 1];
  const pastLastOffset =
    scrollY > lastTop ? (scrollY - lastTop) / Math.max(1, innerHeight) : 0;

  return { pose, poseIndex: dominantIndex, pastLastOffset };
}

export interface WorldPlacement {
  worldX: number;
  worldY: number;
  scale: number;
}

/**
 * Converts normalized viewport pose coordinates into 3D world placement
 * for a PerspectiveCamera sitting at z = cameraZ looking at the origin.
 */
export function worldPlacementFromPose(
  pose: Pose,
  fovDeg: number,
  cameraZ: number,
  aspect: number,
  baseModelHeight: number,
  riseOffsetVh = 0,
  pastLastOffset = 0,
): WorldPlacement {
  const vh = 2 * Math.tan((fovDeg * Math.PI) / 360) * cameraZ;
  const vw = vh * Math.max(0.2, aspect);
  const worldX = (pose.x - 0.5) * vw;
  const worldY = (0.5 - pose.y) * vh - riseOffsetVh * vh - pastLastOffset * vh * 0.12;
  const scale = (pose.h * vh) / Math.max(0.01, baseModelHeight);
  return { worldX, worldY, scale };
}

export interface TurntableState {
  angle: number;
  speed: number;
  nudgeRemaining: number;
  dragVelocity: number;
}

/**
 * Steps continuous turntable rotation, coast velocity from dragging,
 * and pending quarter-turn arrow nudges.
 */
export function stepTurntable(
  state: TurntableState,
  dtRaw: number,
  targetSpeed: number,
  isDragging: boolean,
  reducedMotion: boolean,
): TurntableState {
  const dt = Math.min(Math.max(0, dtRaw), 0.05);
  let { angle, speed, nudgeRemaining, dragVelocity } = state;

  if (reducedMotion) {
    // Still apply quarter-turn nudges smoothly even under reduced motion
    const stepNudge = nudgeRemaining * dampFactor(8, dt);
    angle += stepNudge;
    nudgeRemaining -= stepNudge;
    return { angle, speed: 0, nudgeRemaining, dragVelocity: 0 };
  }

  if (isDragging) {
    speed = 0;
    return { angle, speed, nudgeRemaining, dragVelocity };
  }

  // Ease turntable speed toward target
  speed += (targetSpeed - speed) * dampFactor(2.2, dt);
  angle += speed * dt;

  // Apply drag coasting decay
  if (Math.abs(dragVelocity) > 0.001) {
    angle += dragVelocity * dt;
    dragVelocity *= Math.exp(-3.4 * dt);
  } else {
    dragVelocity = 0;
  }

  // Apply quarter-turn arrow nudge
  if (Math.abs(nudgeRemaining) > 0.0005) {
    const applied = nudgeRemaining * dampFactor(6, dt);
    angle += applied;
    nudgeRemaining -= applied;
  } else {
    angle += nudgeRemaining;
    nudgeRemaining = 0;
  }

  return { angle, speed, nudgeRemaining, dragVelocity };
}
