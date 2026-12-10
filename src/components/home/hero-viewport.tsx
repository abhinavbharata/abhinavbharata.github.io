"use client";

import * as React from "react";
import { useReducedMotion } from "framer-motion";
import { Minus, Plus, RotateCcw, RotateCw } from "lucide-react";

import type { DataCenterMode } from "@/components/three/data-center-scene";

/**
 * Client viewport for the hero's data-center scene. This module (and the
 * Three.js bundle it pulls in) is loaded lazily via next/dynamic with
 * `ssr: false` from <HeroScene />, so it never blocks first paint.
 */
export default function HeroViewport({
  mode,
  onError,
}: {
  mode: DataCenterMode;
  onError?: () => void;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const sceneRef = React.useRef<{
    setMode: (m: DataCenterMode) => void;
    orbitBy: (d: number) => void;
    zoomBy: (s: number) => void;
  } | null>(null);
  const reducedMotion = useReducedMotion() ?? false;
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    let scene: Awaited<ReturnType<typeof create>> | null = null;
    let cancelled = false;

    async function create(canvas: HTMLCanvasElement) {
      const { DataCenterScene } =
        await import("@/components/three/data-center-scene");
      return new DataCenterScene(canvas, { reducedMotion });
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      if (!canvas.getContext("webgl2", { antialias: true, alpha: true })) {
        onError?.();
        return;
      }
    } catch {
      onError?.();
      return;
    }
    create(canvas)
      .then((s) => {
        if (cancelled) {
          s.dispose();
          return;
        }
        scene = s;
        sceneRef.current = s;
        setReady(true);
      })
      .catch((err) => {
        console.warn("3D viewport unavailable:", err);
        onError?.();
      });

    return () => {
      cancelled = true;
      scene?.dispose();
      sceneRef.current = null;
    };
    // Scene is created once; reduced motion is baked in for the session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    sceneRef.current?.setMode(mode);
  }, [mode, ready]);

  const ctlBtn =
    "inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-black/40 text-slate-300 backdrop-blur-sm transition-colors hover:border-cyan-400/40 hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-cyan-400";

  return (
    <div className="absolute inset-0">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Interactive 3D model of a data-center thermal system: server racks, coolant distribution unit, liquid-cooling loop, and airflow. Drag to orbit."
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />
      {/* Viewport controls — pointer-accessible orbit/zoom for touch + keyboard */}
      <div className="absolute right-3 bottom-3 flex gap-1.5">
        <button
          type="button"
          className={ctlBtn}
          aria-label="Orbit left"
          onClick={() => sceneRef.current?.orbitBy(-0.35)}
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={ctlBtn}
          aria-label="Orbit right"
          onClick={() => sceneRef.current?.orbitBy(0.35)}
        >
          <RotateCw className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={ctlBtn}
          aria-label="Zoom in"
          onClick={() => sceneRef.current?.zoomBy(1)}
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={ctlBtn}
          aria-label="Zoom out"
          onClick={() => sceneRef.current?.zoomBy(-1)}
        >
          <Minus className="h-4 w-4" />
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
