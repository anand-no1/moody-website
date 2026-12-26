import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildEnvelopeRig } from './envelopeModel';
import {
  HERO_IDLE_SPIN,
  TURNTABLE_SPEED,
  computeTargetPose,
  dampValue,
  easeOutCubic,
  stepTurntable,
  worldPlacementFromPose,
} from '../utils/scrollPose';

export interface LetterCanvasProps {
  sectionIds: string[];
  reducedMotion: boolean;
  /** Mutable refs read inside the render loop so React never tears down WebGL */
  scrollYRef: React.MutableRefObject<number>;
  dragStateRef: React.MutableRefObject<{ isDragging: boolean; velocity: number }>;
  turntableAngleRef: React.MutableRefObject<number>;
  nudgeQueueRef: React.MutableRefObject<number>;
  flapOpenTargetRef: React.MutableRefObject<number>;
  onThumbnailReady?: (dataUrl: string) => void;
}

const FOV_DEG = 35;
const CAMERA_Z = 10;

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
    return /swiftshader|llvmpipe|software|mesa offscreen/.test(renderer);
  } catch {
    return false;
  }
}

export function LetterCanvas({
  sectionIds,
  reducedMotion,
  scrollYRef,
  dragStateRef,
  turntableAngleRef,
  nudgeQueueRef,
  flapOpenTargetRef,
  onThumbnailReady,
}: LetterCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sectionIdsRef = useRef(sectionIds);
  const reducedMotionRef = useRef(reducedMotion);
  const thumbCallbackRef = useRef(onThumbnailReady);

  useEffect(() => {
    sectionIdsRef.current = sectionIds;
  }, [sectionIds]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    thumbCallbackRef.current = onThumbnailReady;
  }, [onThumbnailReady]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const gl = renderer.getContext();
    const isSoftwareGl = detectSoftwareGl(gl);

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('data-testid', 'letter-canvas');
    mount.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      FOV_DEG,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      50,
    );
    camera.position.set(0, 0, CAMERA_Z);

    // Studio PBR environment reflections via RoomEnvironment + PMREM
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Warm key + cool sky/ground fill + rose rim lighting for clear 3D readability
    const hemiLight = new THREE.HemisphereLight(0xfff5fa, 0xb86d8a, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff0dc, 1.9);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xcfe4ff, 1.15);
    rimLight.position.set(-5, 3, -5);
    scene.add(rimLight);

    // Build procedural composite 3D wax-sealed envelope
    const maxAniso = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const rig = buildEnvelopeRig(maxAniso, isSoftwareGl);

    const outerAnchor = new THREE.Group();
    const tiltPivot = new THREE.Group();
    const spinPivot = new THREE.Group();
    spinPivot.add(rig.group);
    tiltPivot.add(spinPivot);
    outerAnchor.add(tiltPivot);
    scene.add(outerAnchor);

    // Pre-compile shaders on hardware GPUs (skip on software WebGL)
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Generate off-screen PNG thumbnail of the 3D envelope for Hero card #1
    if (thumbCallbackRef.current) {
      try {
        const thumbSize = 180;
        const thumbRenderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: !isSoftwareGl,
          preserveDrawingBuffer: true,
        });
        thumbRenderer.setSize(thumbSize, thumbSize);
        thumbRenderer.setClearColor(0x000000, 0);
        thumbRenderer.outputColorSpace = THREE.SRGBColorSpace;
        thumbRenderer.toneMapping = THREE.ACESFilmicToneMapping;
        thumbRenderer.toneMappingExposure = 1.08;
        const thumbCam = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
        thumbCam.position.set(0.3, 0.25, 6.2);
        thumbCam.lookAt(0, 0, 0);
        const prevRotY = spinPivot.rotation.y;
        const prevRotX = tiltPivot.rotation.x;
        const prevRotZ = tiltPivot.rotation.z;
        spinPivot.rotation.y = 0.28;
        tiltPivot.rotation.x = 0.22;
        tiltPivot.rotation.z = 0.12;
        outerAnchor.position.set(0, 0, 0);
        outerAnchor.scale.setScalar(1);
        thumbRenderer.render(scene, thumbCam);
        const url = thumbRenderer.domElement.toDataURL('image/png');
        thumbCallbackRef.current(url);
        spinPivot.rotation.y = prevRotY;
        tiltPivot.rotation.x = prevRotX;
        tiltPivot.rotation.z = prevRotZ;
        thumbRenderer.dispose();
      } catch {
        // Non-fatal fallback
      }
    }

    // Animation state (pre-allocated, zero per-frame garbage)
    let curX = 0.5;
    let curY = 0.48;
    let curH = 0.48;
    let curRoll = 7;
    let curPitch = 14;
    let curFlapOpen = 0;
    let lastPoseIdx = -1;

    let turntable = {
      angle: turntableAngleRef.current,
      speed: 0,
      nudgeRemaining: 0,
      dragVelocity: 0,
    };

    const startTime = performance.now();
    let lastTime = startTime;
    let rafId = 0;
    let timeoutId = 0;
    let disposed = false;

    const sectionTops: number[] = [];

    const updateSectionTops = () => {
      sectionTops.length = 0;
      for (const id of sectionIdsRef.current) {
        const el = document.getElementById(id);
        if (el) {
          sectionTops.push(el.offsetTop);
        }
      }
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updateSectionTops();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };

    window.addEventListener('resize', onResize);
    canvas.addEventListener('webglcontextlost', onContextLost);
    updateSectionTops();

    // WebGL2 fence sync helper for non-blocking software WebGL pacing
    const gl2 = isSoftwareGl && 'fenceSync' in gl ? (gl as WebGL2RenderingContext) : null;
    const afterDraw = (fn: () => void) => {
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(fn);
        return;
      }
      const sync = gl2?.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        if (sync && gl2) {
          const status = gl2.clientWaitSync(sync, 0, 0);
          if (status === gl2.TIMEOUT_EXPIRED) {
            timeoutId = window.setTimeout(poll, 16);
            return;
          }
          gl2.deleteSync(sync);
        }
        timeoutId = window.setTimeout(fn, 80);
      };
      poll();
    };

    let topsTick = 0;

    const renderFrame = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Refresh section tops occasionally (in case dynamic sections expand)
      topsTick++;
      if (topsTick % 20 === 0 || sectionTops.length === 0) {
        updateSectionTops();
      }

      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      const isSmall = w < 820 || w / h < 0.8;
      const scrollY = scrollYRef.current;

      const { pose, poseIndex, pastLastOffset } = computeTargetPose(
        scrollY,
        sectionTops,
        h,
        isSmall,
      );

      if (poseIndex !== lastPoseIdx) {
        lastPoseIdx = poseIndex;
        document.body.dataset.pose = String(poseIndex);
      }

      const damping = reducedMotionRef.current ? 18 : 7.5;
      curX = dampValue(curX, pose.x, damping, dt);
      curY = dampValue(curY, pose.y, damping, dt);
      curH = dampValue(curH, pose.h, damping, dt);
      curRoll = dampValue(curRoll, pose.rollDeg, damping, dt);
      curPitch = dampValue(curPitch, pose.pitchDeg, damping, dt);

      // Opening rise choreography (0.15s -> 0.95s)
      const elapsedSec = (now - startTime) / 1000;
      const riseProgress = reducedMotionRef.current
        ? 1
        : easeOutCubic(Math.min(1, Math.max(0, (elapsedSec - 0.1) / 0.85)));
      const riseOffsetVh = (1 - riseProgress) * 0.82;

      // Sync external drag & arrow nudges into turntable state
      turntable.angle = turntableAngleRef.current;
      if (nudgeQueueRef.current !== 0) {
        turntable.nudgeRemaining += nudgeQueueRef.current;
        nudgeQueueRef.current = 0;
      }
      if (dragStateRef.current.isDragging) {
        turntable.dragVelocity = dragStateRef.current.velocity;
      }

      const targetSpin = poseIndex === 0 ? HERO_IDLE_SPIN : TURNTABLE_SPEED;
      turntable = stepTurntable(
        turntable,
        dt,
        targetSpin,
        dragStateRef.current.isDragging,
        reducedMotionRef.current,
      );
      turntableAngleRef.current = turntable.angle;

      // Gentle vertical breathing bob
      const bob = reducedMotionRef.current ? 0 : Math.sin(elapsedSec * 1.45) * 0.045;

      const placement = worldPlacementFromPose(
        { x: curX, y: curY, h: curH, rollDeg: curRoll, pitchDeg: curPitch },
        FOV_DEG,
        CAMERA_Z,
        w / h,
        rig.baseHeight,
        riseOffsetVh,
        pastLastOffset,
      );

      outerAnchor.position.set(placement.worldX, placement.worldY + bob, 0);
      outerAnchor.scale.setScalar(placement.scale);
      tiltPivot.rotation.set(
        (curPitch * Math.PI) / 180,
        0,
        (curRoll * Math.PI) / 180,
      );
      spinPivot.rotation.y = turntable.angle;

      // Animate hinged top flap & peeking letter sheet
      curFlapOpen = dampValue(curFlapOpen, flapOpenTargetRef.current, 6, dt);
      rig.flapPivot.rotation.x = curFlapOpen * Math.PI * 0.68;
      rig.letterSheet.position.y = 0.14 + curFlapOpen * 0.92;

      renderer.render(scene, camera);
      afterDraw(() => renderFrame(performance.now()));
    };

    // Kick off first render synchronously then schedule loop
    renderFrame(performance.now());

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      rig.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentNode === mount) {
        mount.removeChild(canvas);
      }
    };
  }, [dragStateRef, flapOpenTargetRef, nudgeQueueRef, scrollYRef, turntableAngleRef]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[6]"
    />
  );
}
