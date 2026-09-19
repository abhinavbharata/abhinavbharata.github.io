"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck, TerminalSquare } from "lucide-react";

import { cn } from "@/lib/cn";
import type { PipeViewState } from "@/components/three/pipe-flow-scene";

const PipeViewport = dynamic(() => import("./pipe-viewport"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center">
      <span className="font-mono text-[0.7rem] tracking-[0.14em] text-slate-500 uppercase">
        Initializing solver view…
      </span>
    </div>
  ),
});

type Step = {
  label: string;
  desc: string;
  state: PipeViewState;
};

/** Workflow facts sourced from the cfd-agent project page (v0.1.0). */
const STEPS: Step[] = [
  {
    label: "Natural Language",
    desc: "Plain-English engineering request",
    state: "geometry",
  },
  {
    label: "Physics Definition",
    desc: "AI interpretation → typed configuration",
    state: "geometry",
  },
  {
    label: "Geometry",
    desc: "STL analysis, unit detection, scaling",
    state: "geometry",
  },
  {
    label: "Mesh",
    desc: "blockMesh · snappyHexMesh · checkMesh",
    state: "mesh",
  },
  {
    label: "OpenFOAM",
    desc: "Deterministic simpleFoam case, k-ω SST",
    state: "flow",
  },
  {
    label: "Validation",
    desc: "Geometry–mesh invariant guard blocks silent failures",
    state: "results",
  },
  {
    label: "Results",
    desc: "Residual monitoring · AI-assisted interpretation",
    state: "results",
  },
];

const VIEW_BUTTONS: { id: PipeViewState; label: string }[] = [
  { id: "geometry", label: "Geometry" },
  { id: "mesh", label: "Mesh" },
  { id: "flow", label: "Flow" },
  { id: "results", label: "Results" },
];

const VIEW_NOTES: Record<PipeViewState, string> = {
  geometry: "Domain: pipe with internal obstruction · inlet → outlet",
  mesh: "Structured lattice, graded toward the obstruction",
  flow: "Velocity vectors, streamtubes, and tracer particles",
  results: "|u| contour on the mid-plane — representative field",
};

const GUARDS = [
  {
    icon: ShieldCheck,
    title: "Deterministic by design",
    desc: "LLMs interpret and explain; case generation, execution, and validation are deterministic Python.",
  },
  {
    icon: TerminalSquare,
    title: "Live solver monitoring",
    desc: "Residual streaming, convergence detection, and fatal-error monitoring during execution.",
  },
];

/** Static fallback when WebGL is unavailable. */
function PipeFallback() {
  return (
    <svg
      viewBox="0 0 400 240"
      className="h-full w-full"
      role="img"
      aria-label="Pipe flow schematic"
    >
      <rect width="400" height="240" fill="#0a0f14" />
      <line
        x1="40"
        y1="120"
        x2="360"
        y2="120"
        stroke="#2fa3b8"
        strokeWidth="1.5"
      />
      <path
        d="M 40 70 L 175 70 L 185 100 L 215 100 L 225 70 L 360 70"
        fill="none"
        stroke="#8a949e"
        strokeWidth="2"
      />
      <path
        d="M 40 170 L 175 170 L 185 140 L 215 140 L 225 170 L 360 170"
        fill="none"
        stroke="#8a949e"
        strokeWidth="2"
      />
      {[70, 100, 130].map((y, i) => (
        <path
          key={y}
          d={`M 60 ${y + 15} C 150 ${y + 15}, 170 ${y + 10 + i * 6}, 200 ${120 + (y - 105) * 0.25} S 280 ${y + 12}, 340 ${y + 13}`}
          fill="none"
          stroke="#57b6c6"
          strokeWidth="1.4"
          opacity={0.5 + i * 0.2}
        />
      ))}
      <text x="46" y="58" fill="#57b6c6" fontSize="11" fontFamily="monospace">
        INLET →
      </text>
      <text x="296" y="58" fill="#57b6c6" fontSize="11" fontFamily="monospace">
        → OUTLET
      </text>
      <text
        x="200"
        y="210"
        textAnchor="middle"
        fill="#64748b"
        fontSize="10"
        fontFamily="monospace"
      >
        OBSTRUCTION — VISUAL REPRESENTATION
      </text>
    </svg>
  );
}

/**
 * CFD Agent feature: the NL → OpenFOAM workflow on the left, an interactive
 * Geometry / Mesh / Flow / Results visualization on the right.
 */
export function CfdAgentSection() {
  const [activeStep, setActiveStep] = React.useState(0);
  const [view, setView] = React.useState<PipeViewState>("geometry");
  const [failed, setFailed] = React.useState(false);

  const selectStep = (i: number) => {
    setActiveStep(i);
    setView(STEPS[i].state);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      {/* Workflow */}
      <div className="lg:col-span-5">
        <ol className="relative space-y-1">
          <span
            aria-hidden="true"
            className="bg-border absolute top-3 bottom-3 left-[13px] w-px"
          />
          {STEPS.map((s, i) => {
            const active = i === activeStep;
            return (
              <li key={s.label} className="relative">
                <button
                  type="button"
                  onClick={() => selectStep(i)}
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "group focus-visible:outline-accent flex w-full items-start gap-3 rounded-lg px-2 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                    active ? "bg-surface" : "hover:bg-surface/60",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "relative z-10 mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border font-mono text-[0.7rem] transition-colors",
                      active
                        ? "border-accent bg-accent/15 text-accent"
                        : "border-border bg-panel text-faint group-hover:text-muted",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span
                      className={cn(
                        "block text-sm leading-tight font-medium",
                        active ? "text-foreground" : "text-foreground/80",
                      )}
                    >
                      {s.label}
                    </span>
                    <span className="text-muted mt-0.5 block text-xs leading-relaxed">
                      {s.desc}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {GUARDS.map((g) => (
            <div
              key={g.title}
              className="border-border bg-surface rounded-lg border p-4"
            >
              <g.icon className="text-accent h-4 w-4" aria-hidden="true" />
              <h4 className="text-foreground mt-2 text-sm font-semibold">
                {g.title}
              </h4>
              <p className="text-muted mt-1 text-xs leading-relaxed">
                {g.desc}
              </p>
            </div>
          ))}
        </div>

        <Link
          href="/projects/cfd-agent"
          className="text-accent hover:text-accent-hover mt-5 inline-flex items-center gap-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Explore cfd-agent case study
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Visualization */}
      <div className="lg:col-span-7">
        <div className="border-border relative overflow-hidden rounded-xl border bg-[#0a0f14] shadow-2xl">
          <div className="relative z-10 flex items-center justify-between gap-3 border-b border-white/10 bg-black/30 px-3 py-2 backdrop-blur-sm">
            <div role="group" aria-label="Solver view" className="flex gap-1">
              {VIEW_BUTTONS.map((b) => {
                const active = view === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setView(b.id)}
                    className={cn(
                      "rounded-md px-2.5 py-1 font-mono text-[0.68rem] uppercase tracking-[0.12em] transition-colors focus-visible:outline-2 focus-visible:outline-cyan-400",
                      active
                        ? "bg-cyan-400/15 text-cyan-300 shadow-[inset_0_0_0_1px_rgba(87,182,198,0.35)]"
                        : "text-slate-400 hover:text-slate-200",
                    )}
                  >
                    {b.label}
                  </button>
                );
              })}
            </div>
            <span className="hidden font-mono text-[0.62rem] uppercase tracking-[0.16em] text-slate-500 sm:block">
              Internal Flow · simpleFoam
            </span>
          </div>

          <div className="relative h-[300px] sm:h-[360px]">
            {failed ? (
              <PipeFallback />
            ) : (
              <PipeViewport state={view} onError={() => setFailed(true)} />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2 rounded-lg border border-white/[0.04]"
            />
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/10 bg-black/30 px-3 py-2 backdrop-blur-sm">
            {view === "results" && (
              <>
                <span className="font-mono text-[0.65rem] text-slate-400">
                  0 m/s
                </span>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-28 rounded-full"
                  style={{
                    background:
                      "linear-gradient(to right, #274b8f, #2fa7c0, #59c07a, #e3b23c, #cf4630)",
                  }}
                />
                <span className="font-mono text-[0.65rem] text-slate-400">
                  high
                </span>
              </>
            )}
            <span className="font-mono text-[0.65rem] text-slate-500">
              {VIEW_NOTES[view]}
            </span>
            <span className="ml-auto hidden font-mono text-[0.62rem] text-slate-600 md:block">
              Representative — not a live solver
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
