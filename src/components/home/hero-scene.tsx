"use client";

import * as React from "react";
import dynamic from "next/dynamic";

import { cn } from "@/lib/cn";
import type { DataCenterMode } from "@/components/three/data-center-scene";

/** Lazy, client-only viewport — keeps Three.js out of the initial bundle. */
const HeroViewport = dynamic(() => import("./hero-viewport"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center">
      <span className="font-mono text-[0.7rem] tracking-[0.14em] text-slate-500 uppercase">
        Initializing engineering viewport…
      </span>
    </div>
  ),
});

const MODES: { id: DataCenterMode; label: string; hint: string }[] = [
  {
    id: "thermal",
    label: "Thermal",
    hint: "Heat zones across compute modules",
  },
  { id: "cfd", label: "CFD", hint: "Aisle airflow and rack circulation" },
  { id: "mechanical", label: "Mechanical", hint: "Exploded assembly view" },
  { id: "bim", label: "BIM", hint: "Spatial layout and pipe routing" },
];

const LEGENDS: Record<
  DataCenterMode,
  { left: string; right: string; note: string; gradient?: boolean }
> = {
  thermal: {
    left: "24 °C",
    right: "85 °C+",
    note: "Representative server temperature field",
    gradient: true,
  },
  cfd: {
    left: "0.5 m/s",
    right: "5 m/s",
    note: "Representative aisle velocity range",
    gradient: true,
  },
  mechanical: {
    left: "",
    right: "",
    note: "Rack frames · compute modules · CDU · fans · HX coil · coolant piping",
  },
  bim: {
    left: "",
    right: "",
    note: "Rack rows A/B · CDU-01 · supply/return · cable tray",
  },
};

/** Static blueprint fallback when WebGL is unavailable. */
function FallbackSchematic() {
  return (
    <svg
      viewBox="0 0 400 300"
      className="h-full w-full"
      aria-label="Schematic plan of the data-center thermal system"
      role="img"
    >
      <defs>
        <pattern
          id="fbgrid"
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 20 0 L 0 0 0 20"
            fill="none"
            stroke="#1e2a36"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="400" height="300" fill="url(#fbgrid)" />
      {[-1, 1].map((side) =>
        [0, 1, 2, 3].map((i) => (
          <g
            key={`${side}-${i}`}
            transform={`translate(${110 + i * 45}, ${side < 0 ? 90 : 160})`}
          >
            <rect
              width="34"
              height="52"
              fill="none"
              stroke="#57b6c6"
              strokeWidth="1.2"
            />
            {[0, 1, 2, 3, 4].map((s) => (
              <line
                key={s}
                x1="4"
                x2="30"
                y1={6 + s * 9}
                y2={6 + s * 9}
                stroke="#3d7ea6"
                strokeWidth="2.5"
                opacity={0.35 + s * 0.13}
              />
            ))}
          </g>
        )),
      )}
      <rect
        x="300"
        y="95"
        width="52"
        height="110"
        fill="none"
        stroke="#8a949e"
        strokeWidth="1.4"
      />
      <text
        x="326"
        y="155"
        textAnchor="middle"
        fill="#8a949e"
        fontSize="10"
        fontFamily="monospace"
      >
        CDU
      </text>
      <line
        x1="300"
        y1="112"
        x2="290"
        y2="112"
        stroke="#3d7ea6"
        strokeWidth="3"
      />
      <line
        x1="300"
        y1="190"
        x2="290"
        y2="190"
        stroke="#b06a3e"
        strokeWidth="3"
      />
      <text
        x="200"
        y="135"
        textAnchor="middle"
        fill="#57b6c6"
        fontSize="10"
        fontFamily="monospace"
        letterSpacing="2"
      >
        COLD AISLE
      </text>
    </svg>
  );
}

/**
 * Engineering viewport panel: mode switcher, 3D canvas, per-mode legend, and
 * viewport controls. All content remains fully accessible around the canvas.
 */
export function HeroScene() {
  const [mode, setMode] = React.useState<DataCenterMode>("thermal");
  const [failed, setFailed] = React.useState(false);
  const [interactive, setInteractive] = React.useState(false);
  const showModel = interactive && !failed;
  const legend = LEGENDS[mode];

  return (
    <div
      className="border-border relative overflow-hidden rounded-xl border bg-[#0a0f14] shadow-2xl"
      aria-label="Illustrative engineering viewport"
    >
      {/* Header: mode switcher */}
      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/10 bg-black/30 px-3 py-2 backdrop-blur-sm">
        <div
          className="flex flex-wrap gap-1"
          role="group"
          aria-label="Visualization mode"
        >
          {showModel &&
            MODES.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  title={m.hint}
                  onClick={() => setMode(m.id)}
                  className={cn(
                    "rounded-md px-2.5 py-1 font-mono text-[0.68rem] tracking-[0.12em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-cyan-400",
                    active
                      ? "bg-cyan-400/15 text-cyan-300 shadow-[inset_0_0_0_1px_rgba(87,182,198,0.35)]"
                      : "text-slate-400 hover:text-slate-200",
                  )}
                >
                  {m.label}
                </button>
              );
            })}
        </div>
        <span className="hidden font-mono text-[0.62rem] tracking-[0.16em] text-slate-500 uppercase sm:block">
          Illustrative data center model
        </span>
      </div>

      {/* Viewport */}
      <div className="relative h-[340px] sm:h-[420px] lg:h-[500px]">
        {!showModel ? (
          <FallbackSchematic />
        ) : (
          <HeroViewport mode={mode} onError={() => setFailed(true)} />
        )}
        {!interactive && (
          <button
            type="button"
            onClick={() => setInteractive(true)}
            className="absolute bottom-4 left-4 rounded bg-slate-800 px-3 py-2 text-sm text-white"
          >
            Explore 3D model
          </button>
        )}
        {/* Corner ticks — engineering drawing frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-lg border border-white/[0.04]"
        />
      </div>

      {/* Footer: legend */}
      <div className="relative z-10 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/10 bg-black/30 px-3 py-2 backdrop-blur-sm">
        {showModel && legend.gradient ? (
          <>
            <span className="font-mono text-[0.65rem] text-slate-400">
              {legend.left}
            </span>
            <span
              aria-hidden="true"
              className="h-1.5 w-28 rounded-full"
              style={{
                background:
                  "linear-gradient(to right, #2b6fa8, #39b2c4, #e0a63f, #d24a2e)",
              }}
            />
            <span className="font-mono text-[0.65rem] text-slate-400">
              {legend.right}
            </span>
          </>
        ) : null}
        <span className="font-mono text-[0.65rem] text-slate-500">
          {showModel ? legend.note : "Static schematic"}
        </span>
        <span className="ml-auto hidden font-mono text-[0.62rem] text-slate-600 lg:block">
          {showModel && "Drag to orbit · click for wheel zoom · Esc releases"}
        </span>
      </div>
    </div>
  );
}
