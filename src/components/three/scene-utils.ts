import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

/**
 * Shared utilities for the portfolio's Three.js engineering visualizations.
 *
 * Both scenes are representative visuals, not solvers. They are built from
 * procedural low-poly geometry (no external assets), tuned for fast loads on
 * GitHub Pages, and degrade gracefully on low-power devices.
 */

export type QualityProfile = {
  /** Device pixel ratio cap applied to the renderer. */
  maxPixelRatio: number;
  /** Air/flow particle budget. */
  particles: number;
  /** Heat-plume particle budget. */
  plumeParticles: number;
  /** Enable MSAA. */
  antialias: boolean;
};

/** Detect a conservative quality profile for the current device. */
export function detectQuality(): QualityProfile {
  if (typeof window === "undefined") {
    return {
      maxPixelRatio: 1.5,
      particles: 300,
      plumeParticles: 60,
      antialias: true,
    };
  }
  const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const fewCores = (navigator.hardwareConcurrency ?? 4) <= 4;
  const lowPower = coarse && (small || fewCores);
  if (lowPower) {
    return {
      maxPixelRatio: 1.25,
      particles: 220,
      plumeParticles: 40,
      antialias: false,
    };
  }
  if (coarse || small) {
    return {
      maxPixelRatio: 1.5,
      particles: 380,
      plumeParticles: 70,
      antialias: true,
    };
  }
  return {
    maxPixelRatio: 2,
    particles: 700,
    plumeParticles: 110,
    antialias: true,
  };
}

/** Renderer with a transparent clear so the CSS viewport panel shows through. */
export function createRenderer(
  canvas: HTMLCanvasElement,
  quality: QualityProfile,
): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: quality.antialias,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, quality.maxPixelRatio),
  );
  return renderer;
}

/** Frame-rate independent exponential damping (Freya Holmér style). */
export function damp(
  current: number,
  target: number,
  lambda: number,
  dt: number,
): number {
  return THREE.MathUtils.damp(current, target, lambda, dt);
}

export interface OrbitSetup {
  controls: OrbitControls;
  dispose: () => void;
}

/**
 * Orbit controls configured for a page-embedded canvas:
 *
 * - Mouse drag rotates; wheel zoom is opt-in (after pointerdown) so page
 *   scrolling is never hijacked without intent. Escape releases zoom focus.
 * - Touch: vertical swipes scroll the page (`touch-action: pan-y`); horizontal
 *   one-finger drags orbit. Pinch dolly is handled by OrbitControls.
 * - Optional idle auto-rotation that pauses on interaction and resumes after
 *   `idleDelay` ms (skipped entirely when reduced motion is requested).
 */
export function setupOrbit(
  canvas: HTMLCanvasElement,
  camera: THREE.PerspectiveCamera,
  opts: {
    target: THREE.Vector3;
    autoRotate?: boolean;
    reducedMotion?: boolean;
    minDistance?: number;
    maxDistance?: number;
    maxPolarAngle?: number;
    idleDelay?: number;
  },
): OrbitSetup {
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(opts.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.enableZoom = false; // opt-in below
  controls.rotateSpeed = 0.55;
  controls.zoomSpeed = 0.7;
  controls.minDistance = opts.minDistance ?? 6;
  controls.maxDistance = opts.maxDistance ?? 40;
  controls.maxPolarAngle = opts.maxPolarAngle ?? Math.PI * 0.52;
  controls.autoRotateSpeed = 0.45; // very slow idle rotation
  controls.autoRotate = Boolean(opts.autoRotate) && !opts.reducedMotion;

  // Let vertical touch gestures scroll the page instead of orbiting.
  canvas.style.touchAction = "pan-y";

  // --- Wheel zoom is opt-in: activate on pointerdown, release on Escape ---
  let zoomArmed = false;
  const armZoom = () => {
    if (!zoomArmed) {
      zoomArmed = true;
      controls.enableZoom = true;
    }
  };
  const disarmZoom = () => {
    zoomArmed = false;
    controls.enableZoom = false;
  };
  const onPointerDown = () => armZoom();
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") disarmZoom();
  };
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("keydown", onKeyDown);
  canvas.tabIndex = -1; // keydown target when focused by interaction

  // --- Idle auto-rotate management ---
  const idleDelay = opts.idleDelay ?? 5000;
  let idleTimer: ReturnType<typeof setTimeout> | null = null;
  const wantsAutoRotate = Boolean(opts.autoRotate) && !opts.reducedMotion;
  const scheduleIdle = () => {
    if (!wantsAutoRotate) return;
    if (idleTimer) clearTimeout(idleTimer);
    controls.autoRotate = false;
    idleTimer = setTimeout(() => {
      controls.autoRotate = true;
    }, idleDelay);
  };
  const onStart = () => {
    if (idleTimer) clearTimeout(idleTimer);
    controls.autoRotate = false;
  };
  const onEnd = () => scheduleIdle();
  if (wantsAutoRotate) scheduleIdle();
  controls.addEventListener("start", onStart);
  controls.addEventListener("end", onEnd);

  return {
    controls,
    dispose: () => {
      if (idleTimer) clearTimeout(idleTimer);
      controls.removeEventListener("start", onStart);
      controls.removeEventListener("end", onEnd);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("keydown", onKeyDown);
      controls.dispose();
    },
  };
}

/** Dispose every geometry/material/texture in a scene graph. */
export function disposeGraph(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = (
      mesh as unknown as { material?: THREE.Material | THREE.Material[] }
    ).material;
    if (mat) {
      const list = Array.isArray(mat) ? mat : [mat];
      for (const m of list) m.dispose();
    }
  });
}

/**
 * Engineering thermal colormap (cool blue → cyan → amber → red) and a jet-like
 * CFD colormap. `t` in [0, 1].
 */
const THERMAL_STOPS: [number, THREE.Color][] = [
  [0.0, new THREE.Color("#2b6fa8")],
  [0.35, new THREE.Color("#39b2c4")],
  [0.65, new THREE.Color("#e0a63f")],
  [1.0, new THREE.Color("#d24a2e")],
];

const JET_STOPS: [number, THREE.Color][] = [
  [0.0, new THREE.Color("#274b8f")],
  [0.3, new THREE.Color("#2fa7c0")],
  [0.55, new THREE.Color("#59c07a")],
  [0.78, new THREE.Color("#e3b23c")],
  [1.0, new THREE.Color("#cf4630")],
];

function sampleRamp(
  stops: [number, THREE.Color][],
  t: number,
  out: THREE.Color,
): THREE.Color {
  const x = THREE.MathUtils.clamp(t, 0, 1);
  for (let i = 1; i < stops.length; i++) {
    if (x <= stops[i][0] || i === stops.length - 1) {
      const [t0, c0] = stops[i - 1];
      const [t1, c1] = stops[i];
      return out.copy(c0).lerp(c1, (x - t0) / (t1 - t0 || 1));
    }
  }
  return out.copy(stops[0][1]);
}

export function thermalColor(t: number, out = new THREE.Color()): THREE.Color {
  return sampleRamp(THERMAL_STOPS, t, out);
}

export function jetColor(t: number, out = new THREE.Color()): THREE.Color {
  return sampleRamp(JET_STOPS, t, out);
}

/** CSS `linear-gradient` strings matching the colormaps, for HTML legends. */
export function thermalGradientCss(): string {
  return `linear-gradient(to right, ${THERMAL_STOPS.map(([t, c]) => `#${c.getHexString()} ${Math.round(t * 100)}%`).join(", ")})`;
}

export function jetGradientCss(): string {
  return `linear-gradient(to right, ${JET_STOPS.map(([t, c]) => `#${c.getHexString()} ${Math.round(t * 100)}%`).join(", ")})`;
}
