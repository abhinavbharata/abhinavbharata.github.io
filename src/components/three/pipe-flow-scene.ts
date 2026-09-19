import * as THREE from "three";

import {
  createRenderer,
  damp,
  detectQuality,
  disposeGraph,
  jetColor,
  setupOrbit,
} from "./scene-utils";

/**
 * CFD Agent companion scene: flow through a pipe with an internal obstruction,
 * stepping through Geometry → Mesh → Flow → Results.
 *
 * A representative visualization driven by an analytic velocity field — it is
 * not an OpenFOAM solve running in the browser.
 */

export type PipeViewState = "geometry" | "mesh" | "flow" | "results";

const L = 4.4; // pipe length
const R = 0.75; // pipe radius
const OX = 0.0; // obstruction x-position (orifice plate)
const BORE = 0.3; // orifice bore radius factor (× R)
const U0 = 1.0;

/** Aperture radius at x (streamtube contraction at the orifice). */
function aperture(x: number): number {
  const d = Math.abs(x - OX);
  return (
    R * THREE.MathUtils.lerp(BORE, 1, THREE.MathUtils.smoothstep(d, 0.05, 0.42))
  );
}

/**
 * Representative axial velocity: accelerating jet through the bore with a
 * slow recirculation zone just downstream of the plate near the wall.
 */
function velocity(x: number, r: number): { u: number; vr: number } {
  const a = aperture(x);
  const bump = 1 + 1.8 * Math.exp(-(((x - OX) / 0.3) ** 2));
  const core = 1.08 - 0.78 * (r / R) ** 2;
  let u: number;
  if (r <= a) {
    u = U0 * bump * Math.max(core, 0.15);
  } else {
    /* Dead / recirculating zone behind the plate. */
    const behind = x > OX && x < OX + 0.9;
    u = behind ? -0.18 * U0 * (0.4 + (r - a) / (R - a + 1e-4)) : 0.06 * U0;
  }
  /* Radial component from streamtube convergence. */
  const eps = 0.12;
  const a1 = aperture(x + eps);
  const drdx = Math.abs(r) < a && a > 1e-4 ? ((a1 - a) / eps) * (r / a) : 0;
  return { u, vr: u * Math.max(-1, Math.min(1, drdx)) };
}

export class PipeFlowScene {
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly orbit: ReturnType<typeof setupOrbit>;
  private readonly clock = new THREE.Clock();
  private readonly reducedMotion: boolean;
  private raf = 0;
  private running = false;
  private inView = true;
  private disposed = false;

  private readonly resizeObserver: ResizeObserver;
  private readonly intersectionObserver: IntersectionObserver;

  private state: PipeViewState = "geometry";
  private readonly fades = new Map<
    string,
    { mats: THREE.Material[]; target: number }
  >();

  private flowPoints?: THREE.Points;
  private px!: Float32Array; // particle x
  private pr!: Float32Array; // particle radius
  private pth!: Float32Array; // particle angle
  private flowSpeed = 0;

  constructor(
    canvas: HTMLCanvasElement,
    opts: { reducedMotion?: boolean; state?: PipeViewState } = {},
  ) {
    this.canvas = canvas;
    this.reducedMotion = Boolean(opts.reducedMotion);
    const quality = detectQuality();

    const w = Math.max(canvas.clientWidth, 1);
    const h = Math.max(canvas.clientHeight, 1);
    this.renderer = createRenderer(canvas, quality);
    this.renderer.setSize(w, h, false);

    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 60);
    this.camera.position.set(2.9, 2.3, 4.4);

    this.orbit = setupOrbit(canvas, this.camera, {
      target: new THREE.Vector3(0, 0.15, 0),
      autoRotate: true,
      reducedMotion: this.reducedMotion,
      minDistance: 3,
      maxDistance: 12,
      maxPolarAngle: Math.PI * 0.55,
    });

    this.buildLights();
    this.buildPipe();
    this.buildMesh();
    this.buildVectors();
    this.buildStreamlines();
    this.buildParticles(quality.particles);
    this.buildContourPlane();

    this.applyState(opts.state ?? "geometry", true);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        this.inView = entries.some((e) => e.isIntersecting);
        this.updateRunning();
      },
      { rootMargin: "60px" },
    );
    this.intersectionObserver.observe(canvas);
    document.addEventListener("visibilitychange", this.onVisibility);
    this.updateRunning();
  }

  private buildLights(): void {
    this.scene.add(new THREE.HemisphereLight(0xd8e2ea, 0x0a0e13, 1.05));
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(4, 7, 4);
    this.scene.add(key);
  }

  private registerFade(
    key: string,
    mat: THREE.Material,
    initial: number,
  ): void {
    const entry = this.fades.get(key) ?? { mats: [], target: initial };
    entry.mats.push(mat);
    (mat as THREE.Material & { opacity: number }).opacity = initial;
    this.fades.set(key, entry);
  }

  private buildPipe(): void {
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0xbfd3dd,
      roughness: 0.15,
      metalness: 0.1,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.registerFade("glass", glass, 0.16);

    const wall = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, L, 40, 1, true),
      glass,
    );
    wall.rotation.z = Math.PI / 2;
    this.scene.add(wall);

    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x8a949e,
      roughness: 0.4,
      metalness: 0.6,
      transparent: true,
    });
    this.registerFade("rings", ringMat, 1);
    for (const x of [-L / 2, L / 2]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(R, 0.035, 8, 40),
        ringMat,
      );
      ring.rotation.y = Math.PI / 2;
      ring.position.x = x;
      this.scene.add(ring);
    }

    /* Orifice plate — annulus with bore, extruded from a shape with a hole. */
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0xaab4be,
      roughness: 0.35,
      metalness: 0.55,
      transparent: true,
    });
    this.registerFade("plate", plateMat, 1);
    const shape = new THREE.Shape();
    shape.absarc(0, 0, R, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, R * BORE, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const plate = new THREE.Mesh(
      new THREE.ExtrudeGeometry(shape, {
        depth: 0.09,
        bevelEnabled: false,
        curveSegments: 40,
      }),
      plateMat,
    );
    plate.rotation.y = Math.PI / 2;
    plate.position.x = OX - 0.045;
    this.scene.add(plate);

    /* Inlet / outlet flow direction markers. */
    const arrowMat = new THREE.MeshStandardMaterial({
      color: 0x57b6c6,
      emissive: 0x2c6c78,
      roughness: 0.4,
      transparent: true,
    });
    this.registerFade("arrows", arrowMat, 1);
    const mkArrow = (x: number, flip: boolean) => {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.09, 0.22, 16),
        arrowMat,
      );
      cone.rotation.z = flip ? Math.PI / 2 : -Math.PI / 2;
      cone.position.set(x, R + 0.28, 0);
      return cone;
    };
    this.scene.add(mkArrow(-L / 2 + 0.3, false), mkArrow(L / 2 - 0.3, true));
  }

  /** Structured lattice with grading concentrated near the obstruction. */
  private buildMesh(): void {
    const pts: number[] = [];
    const colors: number[] = [];
    const c = new THREE.Color(0x3fb6c9);

    /* Non-uniform axial stations — denser near the plate. */
    const xs: number[] = [];
    for (let x = -L / 2; x <= L / 2;) {
      xs.push(x);
      const dist = Math.abs(x - OX);
      x += 0.075 + 0.2 * Math.min(dist / 1.2, 1);
    }
    xs.push(L / 2);

    const SEG = 28;
    /* Wall rings. */
    for (const x of xs) {
      for (let i = 0; i < SEG; i++) {
        const a0 = (i / SEG) * Math.PI * 2;
        const a1 = ((i + 1) / SEG) * Math.PI * 2;
        pts.push(
          x,
          Math.cos(a0) * R,
          Math.sin(a0) * R,
          x,
          Math.cos(a1) * R,
          Math.sin(a1) * R,
        );
        colors.push(c.r, c.g, c.b, c.r, c.g, c.b);
      }
      /* Radial spokes near the obstruction. */
      if (Math.abs(x - OX) < 0.75) {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          pts.push(x, 0, 0, x, Math.cos(a) * R, Math.sin(a) * R);
          colors.push(c.r * 0.8, c.g * 0.8, c.b * 0.8, c.r, c.g, c.b);
        }
      }
    }
    /* Longitudinal lines (8 wall + centerline). */
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      pts.push(
        -L / 2,
        Math.cos(a) * R,
        Math.sin(a) * R,
        L / 2,
        Math.cos(a) * R,
        Math.sin(a) * R,
      );
      colors.push(
        c.r * 0.75,
        c.g * 0.75,
        c.b * 0.75,
        c.r * 0.75,
        c.g * 0.75,
        c.b * 0.75,
      );
    }
    pts.push(-L / 2, 0, 0, L / 2, 0, 0);
    colors.push(1, 1, 1, 1, 1, 1);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.registerFade("meshLines", mat, 0);
    this.scene.add(new THREE.LineSegments(geo, mat));
  }

  /** Quiver-style velocity vectors on the mid-plane. */
  private buildVectors(): void {
    const pts: number[] = [];
    const colors: number[] = [];
    const tmp = new THREE.Color();
    for (let xi = -L / 2 + 0.35; xi <= L / 2 - 0.35; xi += 0.34) {
      for (let yi = -0.92; yi <= 0.92; yi += 0.23) {
        const r = Math.abs(yi);
        if (r > aperture(xi) * 1.02 && xi > OX - 0.1 && xi < OX + 1.0) continue;
        const { u, vr } = velocity(xi, r);
        const mag = Math.hypot(u, vr);
        const len = 0.1 + 0.12 * Math.min(mag / 2.8, 1);
        /* Vector in the horizontal mid-plane (x–z). */
        pts.push(
          xi,
          0.012,
          yi,
          xi + len * (u / (mag || 1)),
          0.012,
          yi + len * (vr / (mag || 1)),
        );
        jetColor(Math.min(mag / 2.8, 1), tmp);
        colors.push(tmp.r, tmp.g, tmp.b, tmp.r, tmp.g, tmp.b);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.registerFade("vectors", mat, 0);
    this.scene.add(new THREE.LineSegments(geo, mat));
  }

  /** Streamtubes contracting through the bore. */
  private buildStreamlines(): void {
    const mat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.registerFade("streamlines", mat, 0);
    const tmp = new THREE.Color();
    for (const r0 of [0.14, 0.32, 0.52]) {
      for (const th of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
        const pts: THREE.Vector3[] = [];
        const colors: number[] = [];
        for (let x = -L / 2 + 0.15; x <= L / 2 - 0.15; x += 0.08) {
          const scale = Math.min(aperture(x) / R, 1);
          const r = r0 * scale;
          pts.push(new THREE.Vector3(x, Math.sin(th) * r, Math.cos(th) * r));
          const { u } = velocity(x, r);
          jetColor(Math.min(Math.abs(u) / 2.8, 1), tmp);
          colors.push(tmp.r, tmp.g, tmp.b);
        }
        const curve = new THREE.CatmullRomCurve3(pts);
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 90, 0.011, 5),
          mat,
        );
        /* Per-vertex colors along the tube. */
        const vcolors = new Float32Array(
          tube.geometry.attributes.position.count * 3,
        );
        const count = tube.geometry.attributes.position.count;
        for (let i = 0; i < count; i++) {
          const t = i / (count - 1);
          const src = Math.min(
            Math.floor(t * (colors.length / 3)),
            colors.length / 3 - 1,
          );
          vcolors[i * 3] = colors[src * 3];
          vcolors[i * 3 + 1] = colors[src * 3 + 1];
          vcolors[i * 3 + 2] = colors[src * 3 + 2];
        }
        tube.geometry.setAttribute(
          "color",
          new THREE.BufferAttribute(vcolors, 3),
        );
        this.scene.add(tube);
      }
    }
  }

  private buildParticles(count: number): void {
    this.px = new Float32Array(count);
    this.pr = new Float32Array(count);
    this.pth = new Float32Array(count);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const tmp = new THREE.Color();
    for (let i = 0; i < count; i++) {
      this.px[i] = -L / 2 + Math.random() * L;
      this.pr[i] = Math.sqrt(Math.random()) * R * 0.95;
      this.pth[i] = Math.random() * Math.PI * 2;
      const { u } = velocity(this.px[i], this.pr[i]);
      jetColor(Math.min(Math.abs(u) / 2.8, 1), tmp);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
      positions[i * 3] = this.px[i];
      positions[i * 3 + 1] = Math.sin(this.pth[i]) * this.pr[i];
      positions[i * 3 + 2] = Math.cos(this.pth[i]) * this.pr[i];
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.registerFade("particles", mat, 0);
    this.flowPoints = new THREE.Points(geo, mat);
    this.scene.add(this.flowPoints);
  }

  /** Horizontal cut-plane with an analytic |u| contour (shader). */
  private buildContourPlane(): void {
    const uniforms = {
      uOpacity: { value: 0 },
      uLen: { value: L },
      uRad: { value: R },
      uOx: { value: OX },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        uniform float uLen;
        uniform float uRad;
        uniform float uOx;
        varying vec2 vUv;

        vec3 jet(float t) {
          t = clamp(t, 0.0, 1.0);
          return clamp(
            vec3(1.5 - 4.0 * abs(t - 0.78), 2.0 - 4.0 * abs(t - 0.5), 1.5 - 4.0 * abs(t - 0.22)),
            0.0, 1.0);
        }

        float aperture(float x) {
          float d = abs(x - uOx);
          float t = smoothstep(0.05, 0.42, d);
          return uRad * mix(0.3, 1.0, t);
        }

        void main() {
          float x = mix(-uLen / 2.0, uLen / 2.0, vUv.x);
          float z = mix(-uRad, uRad, vUv.y);
          float r = abs(z);
          if (r > uRad) discard;

          float a = aperture(x);
          float bump = 1.0 + 1.8 * exp(-pow((x - uOx) / 0.3, 2.0));
          float u;
          if (r <= a) {
            u = bump * max(1.08 - 0.78 * pow(r / uRad, 2.0), 0.15);
          } else {
            u = 0.06;
          }
          float t = clamp(u / 2.8, 0.0, 1.0);
          vec3 col = jet(t);
          float edge = 1.0 - smoothstep(uRad * 0.82, uRad, r);
          gl_FragColor = vec4(col, uOpacity * (0.55 + 0.45 * edge));
        }
      `,
    });
    this.contourUniforms = uniforms;
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(L, 2 * R), mat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = 0;
    this.scene.add(plane);
  }

  private contourUniforms!: { uOpacity: { value: number } };

  private applyState(state: PipeViewState, instant = false): void {
    this.state = state;
    const set = (key: string, target: number) => {
      const entry = this.fades.get(key);
      if (!entry) return;
      entry.target = target;
      if (instant) {
        for (const m of entry.mats)
          (m as THREE.Material & { opacity: number }).opacity = target;
      }
    };
    switch (state) {
      case "geometry":
        set("glass", 0.3);
        set("rings", 1);
        set("plate", 1);
        set("arrows", 1);
        set("meshLines", 0);
        set("vectors", 0);
        set("streamlines", 0);
        set("particles", 0);
        this.contourTarget = 0;
        break;
      case "mesh":
        set("glass", 0.14);
        set("rings", 0.7);
        set("plate", 0.9);
        set("arrows", 0.35);
        set("meshLines", 0.85);
        set("vectors", 0);
        set("streamlines", 0);
        set("particles", 0);
        this.contourTarget = 0;
        break;
      case "flow":
        set("glass", 0.16);
        set("rings", 0.45);
        set("plate", 0.5);
        set("arrows", 0.4);
        set("meshLines", 0.12);
        set("vectors", 0.85);
        set("streamlines", 0.65);
        set("particles", 0.95);
        this.contourTarget = 0;
        break;
      case "results":
        set("glass", 0.13);
        set("rings", 0.4);
        set("plate", 0.3);
        set("arrows", 0.25);
        set("meshLines", 0.08);
        set("vectors", 0.4);
        set("streamlines", 0.35);
        set("particles", 0.2);
        this.contourTarget = 0.9;
        break;
    }
    if (instant) this.contourUniforms.uOpacity.value = this.contourTarget;
  }

  private contourTarget = 0;

  setState(state: PipeViewState): void {
    this.applyState(state, this.reducedMotion);
  }

  orbitBy(delta: number): void {
    const target = this.orbit.controls.target;
    const offset = this.camera.position.clone().sub(target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), delta);
    this.camera.position.copy(target).add(offset);
    this.camera.lookAt(target);
  }

  zoomBy(steps: number): void {
    const controls = this.orbit.controls;
    const factor = steps > 0 ? 0.85 : 1.18;
    const dir = this.camera.position.clone().sub(controls.target);
    const len = THREE.MathUtils.clamp(
      dir.length() * factor,
      controls.minDistance,
      controls.maxDistance,
    );
    dir.setLength(len);
    this.camera.position.copy(controls.target).add(dir);
  }

  private tmpColor = new THREE.Color();

  private updateParticles(dt: number): void {
    if (!this.flowPoints) return;
    const mat = this.flowPoints.material as THREE.PointsMaterial;
    if (mat.opacity < 0.01) return;
    const pos = this.flowPoints.geometry.getAttribute(
      "position",
    ) as THREE.BufferAttribute;
    const col = this.flowPoints.geometry.getAttribute(
      "color",
    ) as THREE.BufferAttribute;
    const posArr = pos.array as Float32Array;
    const colArr = col.array as Float32Array;
    const n = this.px.length;
    for (let i = 0; i < n; i++) {
      const r = this.pr[i];
      const { u } = velocity(this.px[i], r);
      this.px[i] += u * dt * this.flowSpeed;
      if (this.px[i] > L / 2 - 0.1) {
        this.px[i] = -L / 2 + 0.1;
        this.pr[i] = Math.sqrt(Math.random()) * R * 0.95;
        this.pth[i] = Math.random() * Math.PI * 2;
      } else if (this.px[i] < -L / 2) {
        this.px[i] = -L / 2 + 0.05;
      }
      posArr[i * 3] = this.px[i];
      posArr[i * 3 + 1] = Math.sin(this.pth[i]) * this.pr[i];
      posArr[i * 3 + 2] = Math.cos(this.pth[i]) * this.pr[i];
      const mag = Math.abs(velocity(this.px[i], this.pr[i]).u);
      jetColor(Math.min(mag / 2.8, 1), this.tmpColor);
      colArr[i * 3] = this.tmpColor.r;
      colArr[i * 3 + 1] = this.tmpColor.g;
      colArr[i * 3 + 2] = this.tmpColor.b;
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
  }

  private tick = (): void => {
    if (this.disposed) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);

    for (const entry of this.fades.values()) {
      for (const m of entry.mats) {
        const mat = m as THREE.Material & { opacity: number };
        mat.opacity = this.reducedMotion
          ? entry.target
          : damp(mat.opacity, entry.target, 6, dt);
      }
    }
    this.contourUniforms.uOpacity.value = this.reducedMotion
      ? this.contourTarget
      : damp(this.contourUniforms.uOpacity.value, this.contourTarget, 6, dt);

    const speedTarget =
      this.state === "flow"
        ? this.reducedMotion
          ? 0.12
          : 1
        : this.state === "results"
          ? 0.35
          : 0;
    this.flowSpeed = damp(this.flowSpeed, speedTarget, 3, dt);
    this.updateParticles(dt);

    this.orbit.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.raf = requestAnimationFrame(this.tick);
  };

  private onVisibility = (): void => this.updateRunning();

  private updateRunning(): void {
    const shouldRun = this.inView && !document.hidden && !this.disposed;
    if (shouldRun && !this.running) {
      this.running = true;
      this.clock.getDelta();
      this.raf = requestAnimationFrame(this.tick);
    } else if (!shouldRun && this.running) {
      this.running = false;
      cancelAnimationFrame(this.raf);
    }
  }

  resize(): void {
    if (this.disposed) return;
    const w = Math.max(this.canvas.clientWidth, 1);
    const h = Math.max(this.canvas.clientHeight, 1);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  dispose(): void {
    this.disposed = true;
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.orbit.dispose();
    disposeGraph(this.scene);
    this.renderer.dispose();
  }
}
