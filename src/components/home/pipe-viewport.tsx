"use client";

import * as React from "react";
import { useReducedMotion } from "framer-motion";
import { Minus, Plus, RotateCcw, RotateCw } from "lucide-react";

import type {
  PipeViewState,
  PipeFlowScene,
} from "@/components/three/pipe-flow-scene";

/** Client viewport for the CFD Agent pipe visualization (lazy-loaded). */
export default function PipeViewport({
  state,
  onError,
}: {
  state: PipeViewState;
  onError?: () => void;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const sceneRef = React.useRef<PipeFlowScene | null>(null);
  const reducedMotion = useReducedMotion() ?? false;
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    let scene: PipeFlowScene | null = null;
    let cancelled = false;

    const canvas = canvasRef.current;
    if (!canvas) return;
    import("@/components/three/pipe-flow-scene")
      .then(({ PipeFlowScene: Ctor }) => {
        if (cancelled) return;
        scene = new Ctor(canvas, { reducedMotion });
        sceneRef.current = scene;
        setReady(true);
      })
      .catch((err) => {
        console.warn("CFD viewport unavailable:", err);
        onError?.();
      });

    return () => {
      cancelled = true;
      scene?.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    sceneRef.current?.setState(state);
  }, [state, ready]);

  const ctlBtn =
    "inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-black/40 text-slate-300 backdrop-blur-sm transition-colors hover:border-cyan-400/40 hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-cyan-400";

  return (
    <div className="absolute inset-0">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="3D visualization of flow through a pipe with an internal obstruction, showing geometry, mesh, flow particles, and result contours."
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />
      <div className="absolute right-3 bottom-3 flex gap-1.5">
        <button
          type="button"
          className={ctlBtn}
          aria-label="Orbit left"
          onClick={() => sceneRef.current?.orbitBy(-0.35)}
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className={ctlBtn}
          aria-label="Orbit right"
          onClick={() => sceneRef.current?.orbitBy(0.35)}
        >
          <RotateCw className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className={ctlBtn}
          aria-label="Zoom in"
          onClick={() => sceneRef.current?.zoomBy(1)}
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className={ctlBtn}
          aria-label="Zoom out"
          onClick={() => sceneRef.current?.zoomBy(-1)}
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
      </div>
      {!ready && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="rounded-md border border-white/10 bg-black/50 px-3 py-1.5 font-mono text-[0.7rem] tracking-[0.14em] text-slate-400 uppercase backdrop-blur-sm">
            Loading viewport…
          </span>
        </div>
      )}
    </div>
  );
}
