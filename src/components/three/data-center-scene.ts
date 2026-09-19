import * as THREE from "three";

import {
  createRenderer,
  damp,
  detectQuality,
  disposeGraph,
  setupOrbit,
  thermalColor,
  type QualityProfile,
} from "./scene-utils";

/**
 * Hero 3D scene: a simplified, technically recognizable data-center thermal
 * system — rack rows with cold-aisle containment, a coolant distribution unit
 * (CDU), a liquid-cooling loop, airflow, and thermal/assembly/BIM views.
 *
 * This is a visual representation, not a live simulation. Geometry is
 * procedural and low-poly; no external assets are loaded.
 */

export type DataCenterMode = "thermal" | "cfd" | "mechanical" | "bim";

/* ------------------------------------------------------------------ */
/* Layout constants (meters, representative)                           */
/* ------------------------------------------------------------------ */

const RACK_W = 1.15;
const RACK_H = 2.0;
const RACK_D = 0.95;
const RACK_GAP = 0.28;
const RACKS_PER_ROW = 4;
const ROW_A_Z = -1.62; // front faces +z (cold aisle)
const ROW_B_Z = 1.62; // front faces -z (cold aisle)
const SLABS_PER_RACK = 9;
const CDU_X = 4.4;

/* Material palette — neutral engineering tones with cyan accents. */
const COL = {
  frame: 0x8a949e,
  slab: 0x5d6773,
  cdu: 0x9aa3ac,
  cduDark: 0x39424c,
  floor: 0x0f151c,
  supply: 0x3d7ea6,
  returnPipe: 0xb06a3e,
  tray: 0x55606c,
  fastener: 0x49535e,
  accent: 0x57b6c6,
};

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

interface FadeEntry {
  mats: THREE.Material[];
  target: number;
}

export class DataCenterScene {
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.PerspectiveCamera;
  private readonly quality: QualityProfile;
  private readonly reducedMotion: boolean;

  private readonly orbit: ReturnType<typeof setupOrbit>;
  private readonly clock = new THREE.Clock();
  private raf = 0;
  private running = false;
  private inView = true;
  private disposed = false;

  private readonly resizeObserver: ResizeObserver;
  private readonly intersectionObserver: IntersectionObserver;

  /* Animatable state (damped toward per-mode targets every frame). */
  private mode: DataCenterMode = "thermal";
  private readonly fades = new Map<string, FadeEntry>();
  private explode = 0;
  private explodeTarget = 0;
  private particleSpeed = 1;
  private particleSpeedTarget = 1;
  private plumeSpeed = 1;
  private plumeSpeedTarget = 1;

  /* Scene groups with per-mode behavior. */
  private readonly slabMeshes: THREE.Mesh[] = [];
  private readonly slabTemps: number[] = [];
  private readonly slabNeutral = new THREE.Color(COL.slab);
  private rowA!: THREE.Group;
  private rowB!: THREE.Group;
  private piping!: THREE.Group;
  private tray!: THREE.Group;
  private fanBlades: THREE.Object3D[] = [];
  private fasteners!: THREE.InstancedMesh;
  private fastenerMat!: THREE.MeshStandardMaterial;
  private edgeLines: THREE.LineSegments[] = [];
  private grid!: THREE.GridHelper;
  private gridTarget = 0.4;
  private aisleStrips!: THREE.Mesh;
  private pipeMats: THREE.MeshStandardMaterial[] = [];
  private pipeEmissiveTarget = 0.35;

  /* Particles. */
  private flowPoints?: THREE.Points;
  private flowLanes: {
    pts: THREE.Vector3[];
    segLen: number[];
    total: number;
    speeds: number[];
  }[] = [];
  private flowPhase: Float32Array = new Float32Array(0);
  private flowSpeedJitter: Float32Array = new Float32Array(0);
  private plumePoints?: THREE.Points;
  private plumeBase: Float32Array = new Float32Array(0);
  private plumePhase: Float32Array = new Float32Array(0);

  constructor(
    canvas: HTMLCanvasElement,
    opts: { reducedMotion?: boolean; mode?: DataCenterMode } = {},
  ) {
    this.canvas = canvas;
    this.reducedMotion = Boolean(opts.reducedMotion);
    this.quality = detectQuality();

    const w = Math.max(canvas.clientWidth, 1);
    const h = Math.max(canvas.clientHeight, 1);
    this.renderer = createRenderer(canvas, this.quality);
    this.renderer.setSize(w, h, false);

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 120);
    this.camera.position.set(10.2, 7.4, 11.2);

    this.orbit = setupOrbit(canvas, this.camera, {
      target: new THREE.Vector3(0.6, 1.15, 0),
      autoRotate: true,
      reducedMotion: this.reducedMotion,
      minDistance: 7,
      maxDistance: 26,
      maxPolarAngle: Math.PI * 0.495,
    });

    this.buildLights();
    this.buildFloor();
    this.buildRackRows();
    this.buildCdu();
    this.buildPiping();
    this.buildTray();
    this.buildFasteners();
    this.buildEdges();
    this.buildFlowParticles();
    this.buildPlumeParticles();

    this.applyModeTargets(opts.mode ?? "thermal", true);

    /* Observers: pause when offscreen/hidden, resize with the panel. */
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        this.inView = entries.some((e) => e.isIntersecting);
        this.updateRunning();
      },
      { rootMargin: "80px" },
    );
    this.intersectionObserver.observe(canvas);
    document.addEventListener("visibilitychange", this.onVisibility);
    this.updateRunning();
  }

  /* ---------------------------------------------------------------- */
  /* Construction                                                     */
  /* ---------------------------------------------------------------- */

  private buildLights(): void {
    this.scene.add(new THREE.HemisphereLight(0xcfd8e0, 0x0a0e13, 1.0));
    const key = new THREE.DirectionalLight(0xffffff, 1.25);
    key.position.set(8, 13, 6);
    this.scene.add(key);
    const fill = new THREE.DirectionalLight(0x7fb3c9, 0.4);
    fill.position.set(-7, 5, -9);
    this.scene.add(fill);
  }

  private buildFloor(): void {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 17),
      new THREE.MeshStandardMaterial({
        color: COL.floor,
        roughness: 0.95,
        metalness: 0.05,
        side: THREE.DoubleSide,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);

    this.grid = new THREE.GridHelper(26, 26, 0x2a3644, 0x1c2530);
    (this.grid.material as THREE.Material).transparent = true;
    (this.grid.material as THREE.Material).opacity = 0.55;
    this.grid.position.y = 0.005;
    this.scene.add(this.grid);

    /* Cold-aisle accent strips (subtle cyan inlay). */
    const stripMat = new THREE.MeshBasicMaterial({
      color: COL.accent,
      transparent: true,
      opacity: 0.16,
    });
    this.aisleStrips = new THREE.Mesh(
      new THREE.PlaneGeometry(6.4, 0.06),
      stripMat,
    );
    this.aisleStrips.rotation.x = -Math.PI / 2;
    this.aisleStrips.position.set(0, 0.008, 0);
    const stripA = this.aisleStrips.clone();
    stripA.position.z = -0.95;
    const stripB = this.aisleStrips.clone();
    stripB.position.z = 0.95;
    const strips = new THREE.Group();
    strips.add(this.aisleStrips, stripA, stripB);
    this.scene.add(strips);
    this.registerFade("aisle", stripMat, 0.16);
  }

  private buildRackRows(): void {
    this.rowA = this.buildRow(ROW_A_Z, false);
    this.rowB = this.buildRow(ROW_B_Z, true);
    this.scene.add(this.rowA, this.rowB);
  }

  private buildRow(z: number, flip: boolean): THREE.Group {
    const row = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({
      color: COL.frame,
      roughness: 0.55,
      metalness: 0.35,
      transparent: true,
    });
    this.registerFade("rackFrames", frameMat, 1);

    const postGeo = new THREE.BoxGeometry(0.06, RACK_H, 0.06);
    const spanX = RACKS_PER_ROW * RACK_W + (RACKS_PER_ROW - 1) * RACK_GAP;
    const halfW = spanX / 2;

    for (const px of [-halfW, -halfW + RACK_W, halfW - RACK_W, halfW]) {
      for (const pz of [-RACK_D / 2, RACK_D / 2]) {
        const post = new THREE.Mesh(postGeo, frameMat);
        post.position.set(px, RACK_H / 2, pz);
        row.add(post);
      }
    }
    /* Top and base rails. */
    const railGeoX = new THREE.BoxGeometry(RACK_W, 0.05, RACK_D);
    const railGeoZ = new THREE.BoxGeometry(spanX, 0.05, 0.07);
    for (const py of [0.03, RACK_H - 0.03]) {
      for (let i = 0; i < RACKS_PER_ROW; i++) {
        const rackX = -halfW + RACK_W / 2 + i * (RACK_W + RACK_GAP);
        const rail = new THREE.Mesh(railGeoX, frameMat);
        rail.position.set(rackX, py, 0);
        row.add(rail);
      }
      for (const pz of [-RACK_D / 2, RACK_D / 2]) {
        const rail = new THREE.Mesh(railGeoZ, frameMat);
        rail.position.set(0, py, pz);
        row.add(rail);
      }
    }

    /* Compute server slabs with a deterministic temperature field. */
    for (let i = 0; i < RACKS_PER_ROW; i++) {
      const rackX = -halfW + RACK_W / 2 + i * (RACK_W + RACK_GAP);
      for (let s = 0; s < SLABS_PER_RACK; s++) {
        const y = 0.18 + (s + 0.5) * ((RACK_H - 0.3) / SLABS_PER_RACK);
        const mat = new THREE.MeshStandardMaterial({
          color: COL.slab,
          roughness: 0.6,
          metalness: 0.25,
          transparent: true,
          emissive: 0x000000,
        });
        const slab = new THREE.Mesh(
          new THREE.BoxGeometry(RACK_W - 0.12, 0.11, RACK_D - 0.14),
          mat,
        );
        slab.position.set(rackX, y, 0);
        row.add(slab);
        this.slabMeshes.push(slab);
        /* Pseudo-thermal field: hotter near mid-row and top of rack. */
        const midBias =
          1 - Math.abs(i - (RACKS_PER_ROW - 1) / 2) / (RACKS_PER_ROW / 2);
        const topBias = s / (SLABS_PER_RACK - 1);
        const hotSide = flip ? 0.55 : 0.45; // mirror rows slightly
        const t = THREE.MathUtils.clamp(
          0.18 +
            0.5 * midBias +
            0.32 * topBias * hotSide +
            0.06 * Math.sin(i * 2.7 + s * 1.3),
          0,
          1,
        );
        this.slabTemps.push(t);
        slab.userData.temp = t;
        slab.userData.baseY = y;
      }
    }
    return row;
  }

  private buildCdu(): void {
    const cdu = new THREE.Group();
    cdu.position.set(CDU_X, 0, 0);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: COL.cdu,
      roughness: 0.5,
      metalness: 0.4,
      transparent: true,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: COL.cduDark,
      roughness: 0.6,
      metalness: 0.3,
      transparent: true,
    });
    this.registerFade("cduBody", bodyMat, 1);
    this.registerFade("cduBody", darkMat, 1);

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.0, 2.3), bodyMat);
    body.position.set(0, 1.0, 0);
    cdu.add(body);

    /* Side panel — slides out in MECHANICAL. */
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 1.8, 2.1),
      darkMat,
    );
    panel.position.set(0.78, 1.0, 0);
    cdu.add(panel);
    panel.userData.explodeOffset = new THREE.Vector3(1.15, 0, 0);

    /* Fan module — lifts in MECHANICAL. Two axial fans on the aisle face. */
    const fanGroup = new THREE.Group();
    fanGroup.position.set(-0.76, 1.25, 0);
    const ringMat = new THREE.MeshStandardMaterial({
      color: COL.cduDark,
      roughness: 0.5,
      metalness: 0.45,
      transparent: true,
    });
    this.registerFade("cduBody", ringMat, 1);
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xb7c2cc,
      roughness: 0.4,
      metalness: 0.5,
      transparent: true,
    });
    this.registerFade("cduBody", bladeMat, 1);
    const bladeGeo = new THREE.BoxGeometry(0.02, 0.34, 0.1);
    for (const fz of [-0.55, 0.55]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.34, 0.035, 8, 28),
        ringMat,
      );
      ring.rotation.y = Math.PI / 2;
      ring.position.set(0, 0, fz);
      fanGroup.add(ring);
      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.07, 0.06, 12),
        ringMat,
      );
      hub.rotation.z = Math.PI / 2;
      hub.position.set(0, 0, fz);
      fanGroup.add(hub);
      const blades = new THREE.Group();
      blades.position.set(0, 0, fz);
      for (let b = 0; b < 5; b++) {
        const blade = new THREE.Mesh(bladeGeo, bladeMat);
        blade.position.y = 0.19;
        const holder = new THREE.Group();
        holder.rotation.x = (b / 5) * Math.PI * 2;
        holder.add(blade);
        blades.add(holder);
      }
      fanGroup.add(blades);
      this.fanBlades.push(blades);
    }
    cdu.add(fanGroup);
    fanGroup.userData.explodeOffset = new THREE.Vector3(0, 1.0, 0);

    /* Heat-exchanger coil — pulls out in MECHANICAL. */
    const coil = new THREE.Group();
    const coilMat = new THREE.MeshStandardMaterial({
      color: 0xb98a5a,
      roughness: 0.35,
      metalness: 0.8,
      transparent: true,
    });
    this.registerFade("cduCoil", coilMat, 1);
    const coilCurve = new THREE.CatmullRomCurve3(
      Array.from({ length: 24 }, (_, i) => {
        const t = i / 23;
        return new THREE.Vector3(
          Math.sin(t * Math.PI * 7) * 0.5,
          0.25 + t * 1.3,
          Math.cos(t * Math.PI * 7) * 0.55,
        );
      }),
    );
    const coilTube = new THREE.Mesh(
      new THREE.TubeGeometry(coilCurve, 96, 0.035, 6),
      coilMat,
    );
    coil.add(coilTube);
    coil.position.set(0.1, 0.3, 0);
    cdu.add(coil);
    coil.userData.explodeOffset = new THREE.Vector3(0, 0, 1.35);

    this.scene.add(cdu);
  }

  private buildPiping(): void {
    this.piping = new THREE.Group();
    const spanX = RACKS_PER_ROW * RACK_W + (RACKS_PER_ROW - 1) * RACK_GAP;
    const halfW = spanX / 2;

    const supplyMat = new THREE.MeshStandardMaterial({
      color: COL.supply,
      roughness: 0.35,
      metalness: 0.6,
      transparent: true,
      emissive: new THREE.Color(COL.supply),
      emissiveIntensity: 0.35,
    });
    const retMat = new THREE.MeshStandardMaterial({
      color: COL.returnPipe,
      roughness: 0.35,
      metalness: 0.6,
      transparent: true,
      emissive: new THREE.Color(COL.returnPipe),
      emissiveIntensity: 0.35,
    });
    this.registerFade("pipes", supplyMat, 1);
    this.registerFade("pipes", retMat, 1);
    this.pipeMats.push(supplyMat, retMat);

    /* Header runs above each row, from the CDU across the racks. */
    const runLen = CDU_X - 0.75 + halfW;
    const runGeo = new THREE.CylinderGeometry(0.075, 0.075, runLen, 10);
    const runXCenter = (CDU_X - 0.75 + -halfW) / 2;
    for (const [z, mat] of [
      [ROW_A_Z, supplyMat],
      [ROW_B_Z, retMat],
    ] as const) {
      const run = new THREE.Mesh(runGeo, mat);
      run.rotation.z = Math.PI / 2;
      run.position.set(runXCenter, RACK_H + 0.42, z);
      this.piping.add(run);
    }

    /* Vertical drops into each rack. */
    const dropGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.5, 8);
    for (let i = 0; i < RACKS_PER_ROW; i++) {
      const rackX =
        -halfW + RACK_W / 2 + i * (RACK_W + RACK_GAP) + RACK_W / 2 - 0.12;
      for (const [z, mat] of [
        [ROW_A_Z, supplyMat],
        [ROW_B_Z, retMat],
      ] as const) {
        const drop = new THREE.Mesh(dropGeo, mat);
        drop.position.set(
          rackX,
          RACK_H + 0.17,
          z + (z < 0 ? RACK_D / 2 + 0.1 : -RACK_D / 2 - 0.1),
        );
        this.piping.add(drop);
      }
    }

    /* CDU manifold stubs. */
    const stubGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.5, 10);
    for (const [z, mat] of [
      [ROW_A_Z, supplyMat],
      [ROW_B_Z, retMat],
    ] as const) {
      const stub = new THREE.Mesh(stubGeo, mat);
      stub.rotation.x = Math.PI / 2;
      stub.position.set(CDU_X - 0.8, RACK_H + 0.42, z + (z < 0 ? -0.35 : 0.35));
      this.piping.add(stub);
    }

    this.scene.add(this.piping);
  }

  private buildTray(): void {
    this.tray = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: COL.tray,
      roughness: 0.6,
      metalness: 0.4,
      transparent: true,
    });
    this.registerFade("tray", mat, 1);

    const spanX = RACKS_PER_ROW * RACK_W + (RACKS_PER_ROW - 1) * RACK_GAP;
    const railGeo = new THREE.BoxGeometry(spanX + 1.2, 0.05, 0.05);
    for (const z of [ROW_A_Z - 0.5, ROW_B_Z + 0.5]) {
      const rail = new THREE.Mesh(railGeo, mat);
      rail.position.set(0, RACK_H + 0.85, z);
      this.tray.add(rail);
    }
    /* Rungs via instanced mesh — one draw call. */
    const rungGeo = new THREE.BoxGeometry(0.05, 0.04, 1.0);
    const rungCount = 22;
    const rungs = new THREE.InstancedMesh(rungGeo, mat, rungCount);
    const m = new THREE.Matrix4();
    for (let i = 0; i < rungCount; i++) {
      const x =
        -(spanX + 1.2) / 2 + 0.1 + (i / (rungCount - 1)) * (spanX + 1.0);
      m.setPosition(x, RACK_H + 0.85, 0);
      rungs.setMatrixAt(i, m);
    }
    this.tray.add(rungs);
    this.scene.add(this.tray);
  }

  private buildFasteners(): void {
    const spanX = RACKS_PER_ROW * RACK_W + (RACKS_PER_ROW - 1) * RACK_GAP;
    const halfW = spanX / 2;
    const positions: THREE.Vector3[] = [];
    for (const px of [-halfW, -halfW + RACK_W, halfW - RACK_W, halfW]) {
      for (const pz of [
        ROW_A_Z - RACK_D / 2,
        ROW_A_Z + RACK_D / 2,
        ROW_B_Z - RACK_D / 2,
        ROW_B_Z + RACK_D / 2,
      ]) {
        positions.push(
          new THREE.Vector3(px, 0.05, pz),
          new THREE.Vector3(px, RACK_H - 0.05, pz),
        );
      }
    }

    this.fastenerMat = new THREE.MeshStandardMaterial({
      color: COL.fastener,
      roughness: 0.4,
      metalness: 0.7,
      transparent: true,
      emissive: new THREE.Color(0x000000),
    });
    this.fasteners = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.03, 6),
      this.fastenerMat,
      positions.length,
    );
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(0, Math.PI / 6, 0),
    );
    const s = new THREE.Vector3(1, 1, 1);
    positions.forEach((p, i) => {
      m.compose(p, q, s);
      this.fasteners.setMatrixAt(i, m);
    });
    this.scene.add(this.fasteners);
    this.registerFade("fasteners", this.fastenerMat, 0.85);
  }

  private buildEdges(): void {
    /* BIM-style edge overlays on the major equipment bounds. */
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x9fc6d2,
      transparent: true,
      opacity: 0,
    });
    this.registerFade("edges", edgeMat, 0);
    const spanX = RACKS_PER_ROW * RACK_W + (RACKS_PER_ROW - 1) * RACK_GAP;

    const rackBounds = [
      new THREE.BoxGeometry(spanX, RACK_H, RACK_D),
      new THREE.BoxGeometry(1.5, 2.0, 2.3),
      new THREE.BoxGeometry(spanX + 1.2, 0.14, 1.0),
    ];
    const placements = [
      new THREE.Vector3(0, RACK_H / 2, ROW_A_Z),
      new THREE.Vector3(0, RACK_H / 2, ROW_B_Z),
      new THREE.Vector3(CDU_X, 1.0, 0),
      new THREE.Vector3(0, RACK_H + 0.85, ROW_A_Z - 0.5),
      new THREE.Vector3(0, RACK_H + 0.85, ROW_B_Z + 0.5),
    ];
    const geos = [
      rackBounds[0],
      rackBounds[0],
      rackBounds[1],
      rackBounds[2],
      rackBounds[2],
    ];
    geos.forEach((g, i) => {
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(g), edgeMat);
      edges.position.copy(placements[i]);
      this.scene.add(edges);
      this.edgeLines.push(edges);
    });
  }

  /* ------------------------- flow particles ------------------------ */

  private buildFlowParticles(): void {
    const count = this.quality.particles;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const cold = new THREE.Color(0x39b2c4);
    const warm = new THREE.Color(0xe8f4f6);

    /* Representative recirculation lanes: cold aisle → through rack → hot
       aisle → over the top → back to the cold aisle. Two symmetric loops. */
    const mkLane = (
      side: 1 | -1,
    ): { pts: THREE.Vector3[]; speeds: number[] } => {
      const z = ROW_A_Z * side;
      return {
        pts: [
          new THREE.Vector3(-3.2, 0.9, 0),
          new THREE.Vector3(0, 0.85, side * 0.5),
          new THREE.Vector3(3.0, 0.85, side * 0.4),
          new THREE.Vector3(3.2, 0.9, z + side * 0.55),
          new THREE.Vector3(3.2, 1.0, z + side * -0.6),
          new THREE.Vector3(3.0, 1.9, z + side * -1.0),
          new THREE.Vector3(0, 2.75, z + side * -0.9),
          new THREE.Vector3(-3.4, 2.75, z + side * -0.7),
          new THREE.Vector3(-3.6, 2.6, 0),
          new THREE.Vector3(-3.55, 0.95, 0),
        ],
        speeds: [1.0, 1.0, 0.85, 0.55, 0.75, 1.0, 1.15, 1.1, 0.9, 0.95],
      };
    };

    for (const side of [1, -1] as const) {
      const { pts, speeds } = mkLane(side);
      const segLen: number[] = [];
      let total = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = pts[i].distanceTo(pts[i + 1]);
        segLen.push(l);
        total += l;
      }
      this.flowLanes.push({ pts, segLen, total, speeds });
    }

    this.flowPhase = new Float32Array(count);
    this.flowSpeedJitter = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      this.flowPhase[i] = Math.random();
      this.flowSpeedJitter[i] = 0.75 + Math.random() * 0.5;
      const lane = this.flowLanes[i % 2];
      const t = this.flowPhase[i] * lane.total;
      this.sampleLane(lane, t, i, positions, colors, cold, warm);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    this.flowPoints = new THREE.Points(geo, mat);
    this.scene.add(this.flowPoints);
    this.registerFade("flow", mat, 0);

    this.updateFlowPositions(0); /* seed correct positions/colors */
  }

  private sampleLane(
    lane: {
      pts: THREE.Vector3[];
      segLen: number[];
      total: number;
      speeds: number[];
    },
    dist: number,
    i: number,
    positions: Float32Array,
    colors: Float32Array,
    cold: THREE.Color,
    warm: THREE.Color,
  ): void {
    let d = ((dist % lane.total) + lane.total) % lane.total;
    let seg = 0;
    while (seg < lane.segLen.length - 1 && d > lane.segLen[seg]) {
      d -= lane.segLen[seg];
      seg++;
    }
    const t = d / (lane.segLen[seg] || 1);
    const a = lane.pts[seg];
    const b = lane.pts[seg + 1];
    const x = a.x + (b.x - a.x) * t + Math.sin(i * 12.9898) * 0.22;
    const y = a.y + (b.y - a.y) * t + Math.sin(i * 78.233) * 0.1;
    const z = a.z + (b.z - a.z) * t + Math.cos(i * 43.758) * 0.16;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    /* Color by local segment speed: slow = deep cyan, fast = near-white. */
    const speed = lane.speeds[seg];
    this.laneScratch
      .copy(cold)
      .lerp(warm, THREE.MathUtils.clamp((speed - 0.5) / 0.7, 0, 1));
    colors[i * 3] = this.laneScratch.r;
    colors[i * 3 + 1] = this.laneScratch.g;
    colors[i * 3 + 2] = this.laneScratch.b;
  }

  private updateFlowPositions(dt: number): void {
    if (!this.flowPoints) return;
    const geo = this.flowPoints.geometry;
    const positions = geo.getAttribute("position") as THREE.BufferAttribute;
    const colors = geo.getAttribute("color") as THREE.BufferAttribute;
    const posArr = positions.array as Float32Array;
    const colArr = colors.array as Float32Array;
    const cold = new THREE.Color(0x39b2c4);
    const warm = new THREE.Color(0xe8f4f6);
    const count = this.flowPhase.length;

    for (let i = 0; i < count; i++) {
      const lane = this.flowLanes[i % 2];
      if (dt > 0) {
        /* Advance phase proportional to local speed for a velocity feel. */
        const d = this.flowPhase[i] * lane.total;
        let x = ((d % lane.total) + lane.total) % lane.total;
        let seg = 0;
        while (seg < lane.segLen.length - 1 && x > lane.segLen[seg]) {
          x -= lane.segLen[seg];
          seg++;
        }
        const speed = lane.speeds[seg] * this.flowSpeedJitter[i];
        const advance = (speed * dt * 1.1) / lane.total;
        this.flowPhase[i] = (this.flowPhase[i] + advance) % 1;
      }
      this.sampleLane(
        lane,
        this.flowPhase[i] * lane.total,
        i,
        posArr,
        colArr,
        cold,
        warm,
      );
    }
    positions.needsUpdate = true;
    colors.needsUpdate = true;
  }

  /* ------------------------- heat plume ----------------------------- */

  private buildPlumeParticles(): void {
    const count = this.quality.plumeParticles;
    this.plumeBase = new Float32Array(count * 3);
    this.plumePhase = new Float32Array(count);
    const positions = new Float32Array(count * 3);

    const spanX = RACKS_PER_ROW * RACK_W + (RACKS_PER_ROW - 1) * RACK_GAP;
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      this.plumeBase[i * 3] = (Math.random() - 0.5) * spanX;
      this.plumeBase[i * 3 + 1] = RACK_H + 0.05;
      this.plumeBase[i * 3 + 2] =
        (ROW_A_Z - 0.75) * side + (Math.random() - 0.5) * 0.3;
      this.plumePhase[i] = Math.random();
      positions[i * 3] = this.plumeBase[i * 3];
      positions[i * 3 + 1] = this.plumeBase[i * 3 + 1];
      positions[i * 3 + 2] = this.plumeBase[i * 3 + 2];
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.14,
      color: 0xd98a4a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.plumePoints = new THREE.Points(geo, mat);
    this.scene.add(this.plumePoints);
    this.registerFade("plume", mat, 0);
  }

  private updatePlume(dt: number): void {
    const plumeMat = this.plumePoints?.material as
      THREE.PointsMaterial | undefined;
    if (!this.plumePoints || !plumeMat || plumeMat.opacity < 0.01) return;
    const geo = this.plumePoints.geometry;
    const positions = geo.getAttribute("position") as THREE.BufferAttribute;
    const arr = positions.array as Float32Array;
    const count = this.plumePhase.length;
    for (let i = 0; i < count; i++) {
      this.plumePhase[i] =
        (this.plumePhase[i] + dt * 0.14 * this.plumeSpeed) % 1;
      const t = this.plumePhase[i];
      arr[i * 3] = this.plumeBase[i * 3] + Math.sin(t * 6 + i) * 0.08;
      arr[i * 3 + 1] = this.plumeBase[i * 3 + 1] + t * 1.15;
      arr[i * 3 + 2] = this.plumeBase[i * 3 + 2] + Math.cos(t * 5 + i) * 0.07;
    }
    positions.needsUpdate = true;
  }

  /* ---------------------------------------------------------------- */
  /* Mode handling                                                    */
  /* ---------------------------------------------------------------- */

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

  private readonly slabColorTmp = new THREE.Color();
  private readonly slabTarget = new THREE.Color();
  private readonly black = new THREE.Color(0x000000);
  private readonly laneScratch = new THREE.Color();

  private applyModeTargets(mode: DataCenterMode, instant = false): void {
    this.mode = mode;
    const set = (key: string, target: number) => {
      const entry = this.fades.get(key);
      if (!entry) return;
      entry.target = target;
      if (instant) {
        for (const m of entry.mats)
          (m as THREE.Material & { opacity: number }).opacity = target;
      }
    };

    switch (mode) {
      case "thermal":
        set("rackFrames", 0.92);
        set("cduBody", 0.92);
        set("cduCoil", 0.35);
        set("pipes", 0.85);
        set("tray", 0.25);
        set("fasteners", 0.4);
        set("edges", 0);
        set("flow", 0);
        set("plume", 0.8);
        set("aisle", 0.14);
        this.gridTarget = 0.4;
        this.pipeEmissiveTarget = 0.35;
        this.explodeTarget = 0;
        this.particleSpeedTarget = 0;
        this.plumeSpeedTarget = this.reducedMotion ? 0.15 : 1;
        break;
      case "cfd":
        set("rackFrames", 0.09);
        set("cduBody", 0.1);
        set("cduCoil", 0);
        set("pipes", 0.12);
        set("tray", 0);
        set("fasteners", 0.05);
        set("edges", 0.06);
        set("flow", 0.95);
        set("plume", 0);
        set("aisle", 0.1);
        this.gridTarget = 0.28;
        this.pipeEmissiveTarget = 0.35;
        this.explodeTarget = 0;
        this.particleSpeedTarget = this.reducedMotion ? 0.12 : 1;
        this.plumeSpeedTarget = 0;
        break;
      case "mechanical":
        set("rackFrames", 1);
        set("cduBody", 1);
        set("cduCoil", 1);
        set("pipes", 1);
        set("tray", 0.85);
        set("fasteners", 1);
        set("edges", 0.15);
        set("flow", 0);
        set("plume", 0);
        set("aisle", 0.08);
        this.gridTarget = 0.3;
        this.pipeEmissiveTarget = 0.35;
        this.explodeTarget = 1;
        this.particleSpeedTarget = 0;
        this.plumeSpeedTarget = 0;
        break;
      case "bim":
        set("rackFrames", 1);
        set("cduBody", 1);
        set("cduCoil", 0.6);
        set("pipes", 1);
        set("tray", 1);
        set("fasteners", 0.55);
        set("edges", 0.95);
        set("flow", 0);
        set("plume", 0);
        set("aisle", 0.3);
        this.gridTarget = 0.85;
        this.pipeEmissiveTarget = 0.45;
        this.explodeTarget = 0;
        this.particleSpeedTarget = 0;
        this.plumeSpeedTarget = 0;
        break;
    }
    if (instant) {
      this.explode = this.explodeTarget;
      this.particleSpeed = this.particleSpeedTarget;
      this.plumeSpeed = this.plumeSpeedTarget;
      const gm = this.grid.material as THREE.Material & { opacity: number };
      gm.opacity = this.gridTarget;
      for (const pm of this.pipeMats)
        pm.emissiveIntensity = this.pipeEmissiveTarget;
    }
  }

  setMode(mode: DataCenterMode): void {
    this.applyModeTargets(mode, this.reducedMotion);
  }

  /* ---------------------------------------------------------------- */
  /* Public viewport controls (accessible UI buttons)                 */
  /* ---------------------------------------------------------------- */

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

  /* ---------------------------------------------------------------- */
  /* Frame loop                                                       */
  /* ---------------------------------------------------------------- */

  private readonly explodeTmp = new THREE.Vector3();

  private tick = (): void => {
    if (this.disposed) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    /* Damp fades. */
    for (const entry of this.fades.values()) {
      for (const m of entry.mats) {
        const mat = m as THREE.Material & { opacity: number };
        mat.opacity = this.reducedMotion
          ? entry.target
          : damp(mat.opacity, entry.target, 6, dt);
      }
    }
    const gridMat = this.grid.material as THREE.Material & { opacity: number };
    gridMat.opacity = damp(gridMat.opacity, this.gridTarget, 5, dt);

    this.explode = this.reducedMotion
      ? this.explodeTarget
      : damp(this.explode, this.explodeTarget, 4, dt);
    this.particleSpeed = damp(
      this.particleSpeed,
      this.particleSpeedTarget,
      3,
      dt,
    );
    this.plumeSpeed = damp(this.plumeSpeed, this.plumeSpeedTarget, 3, dt);

    /* Exploded assembly offsets. */
    this.rowA.position.z = -0.55 * this.explode;
    this.rowB.position.z = 0.55 * this.explode;
    this.piping.position.y = 1.35 * this.explode;
    this.tray.position.y = 0.55 * this.explode;
    this.scene.traverse((obj) => {
      const offset = (obj.userData as { explodeOffset?: THREE.Vector3 })
        .explodeOffset;
      if (offset) {
        this.explodeTmp.copy(offset).multiplyScalar(this.explode);
        if (obj.userData.basePosApplied !== true) {
          obj.userData.basePos = obj.position.clone();
          obj.userData.basePosApplied = true;
        }
        obj.position
          .copy(obj.userData.basePos as THREE.Vector3)
          .add(this.explodeTmp);
      }
    });
    /* Server slabs fan out slightly in MECHANICAL. */
    const slabSpread = this.explode * 0.075;
    for (let i = 0; i < this.slabMeshes.length; i++) {
      const slab = this.slabMeshes[i];
      const baseY = slab.userData.baseY as number;
      const idx = i % SLABS_PER_RACK;
      const mid = (SLABS_PER_RACK - 1) / 2;
      slab.position.y = baseY + (idx - mid) * slabSpread;
    }

    /* Slab coloring: thermal ramp vs neutral. */
    const thermalActive = this.mode === "thermal";
    const pulse = this.reducedMotion ? 0 : 0.5 + 0.5 * Math.sin(t * 1.4);
    for (let i = 0; i < this.slabMeshes.length; i++) {
      const mat = this.slabMeshes[i].material as THREE.MeshStandardMaterial;
      if (thermalActive) {
        thermalColor(this.slabTemps[i], this.slabTarget);
        this.slabTarget.multiplyScalar(0.9);
        this.slabColorTmp.copy(this.slabTarget);
        mat.color.lerp(this.slabColorTmp, this.reducedMotion ? 1 : 0.12);
        mat.emissive.copy(mat.color).multiplyScalar(0.4 + 0.18 * pulse);
      } else {
        mat.color.lerp(this.slabNeutral, this.reducedMotion ? 1 : 0.12);
        mat.emissive.lerp(this.black, this.reducedMotion ? 1 : 0.12);
      }
    }

    /* BIM pipe coding: brighter emissive in BIM mode. */
    for (const pm of this.pipeMats) {
      pm.emissiveIntensity = this.reducedMotion
        ? this.pipeEmissiveTarget
        : damp(pm.emissiveIntensity, this.pipeEmissiveTarget, 5, dt);
    }

    /* Fans idle-spin unless reduced motion. */
    if (!this.reducedMotion) {
      for (const blades of this.fanBlades) blades.rotation.x += dt * 3.2;
    }

    /* Particles. */
    if (this.particleSpeed > 0.001 || this.mode === "cfd")
      this.updateFlowPositions(dt * this.particleSpeed);
    this.updatePlume(dt);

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
