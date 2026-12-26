import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DESKTOP_POSES,
  SMALL_POSES,
  computeTargetPose,
  dampValue,
  easeInOutCubic,
  stepTurntable,
  worldPlacementFromPose,
} from './scrollPose.ts';

test('easeInOutCubic hits endpoints and midpoint smoothly', () => {
  assert.equal(easeInOutCubic(-0.2), 0);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
  assert.equal(easeInOutCubic(1.5), 1);
});

test('computeTargetPose matches desktop anchors at section starts', () => {
  const tops = [0, 900, 1800, 2700];
  const hero = computeTargetPose(0, tops, 900, false);
  assert.equal(hero.poseIndex, 0);
  assert.equal(hero.pose.x, DESKTOP_POSES[0].x);
  assert.equal(hero.pose.h, DESKTOP_POSES[0].h);

  const s2 = computeTargetPose(900, tops, 900, false);
  assert.equal(s2.poseIndex, 1);
  assert.equal(s2.pose.x, DESKTOP_POSES[1].x);

  const s4Past = computeTargetPose(3150, tops, 900, false);
  assert.equal(s4Past.poseIndex, 3);
  assert.ok(Math.abs(s4Past.pastLastOffset - 0.5) < 1e-6);
});

test('computeTargetPose switches cleanly to small screen poses', () => {
  const tops = [0, 844, 1688, 2532];
  const s3 = computeTargetPose(1688, tops, 844, true);
  assert.equal(s3.poseIndex, 2);
  assert.equal(s3.pose.y, SMALL_POSES[2].y);
});

test('dampValue approaches target exponentially without overshooting', () => {
  const next = dampValue(0, 10, 7.5, 0.1);
  assert.ok(next > 0 && next < 10);
  const later = dampValue(next, 10, 7.5, 1.0);
  assert.ok(later > next && later <= 10);
});

test('worldPlacementFromPose maps center pose to origin', () => {
  const placement = worldPlacementFromPose(
    { x: 0.5, y: 0.5, h: 0.5, rollDeg: 0, pitchDeg: 0 },
    35,
    10,
    16 / 9,
    2.5,
  );
  assert.ok(Math.abs(placement.worldX) < 1e-6);
  assert.ok(Math.abs(placement.worldY) < 1e-6);
  assert.ok(placement.scale > 0);
});

test('stepTurntable advances angle, caps dt, and applies nudges', () => {
  const start = { angle: 0, speed: 0, nudgeRemaining: Math.PI / 2, dragVelocity: 0 };
  const stepped = stepTurntable(start, 0.25, 0.5, false, false);
  assert.ok(stepped.angle > 0);
  assert.ok(stepped.nudgeRemaining < Math.PI / 2);

  const reduced = stepTurntable(
    { angle: 0, speed: 1, nudgeRemaining: Math.PI / 2, dragVelocity: 2 },
    0.05,
    1,
    false,
    true,
  );
  assert.equal(reduced.speed, 0);
  assert.equal(reduced.dragVelocity, 0);
  assert.ok(reduced.angle > 0);
});
