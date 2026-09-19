"use client";

import * as React from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";

import { cn } from "@/lib/cn";

/**
 * Scroll-driven engineering visualization: CAD geometry → surfaces → mesh →
 * flow field → validated result. One silhouette carried through every stage
 * communicates the workflow without requiring the visitor to read prose.
 */

const STAGES = [
  {
    tag: "Design",
    title: "CAD geometry",
    caption:
      "Design intent captured as solid geometry — enclosure, fins, ducts.",
  },
  {
    tag: "Prep",
    title: "Surface model",
    caption: "Wetted boundaries and solid interfaces extracted for analysis.",
  },
  {
    tag: "Mesh",
    title: "Computational mesh",
    caption: "Graded cells resolve boundary layers and fin spacing.",
  },
  {
    tag: "Solve",
    title: "Flow field",
    caption: "Conservation equations iterated toward convergence.",
  },
  {
    tag: "Validate",
    title: "Result & decision",
    caption:
      "Fields and hotspots drive the engineering decision — checked against test data.",
  },
] as const;

/* ------------------------------------------------------------------ */
/* SVG stages — shared silhouette (finned enclosure, flow left→right)  */
/* ------------------------------------------------------------------ */

const FINS = Array.from({ length: 6 }, (_, i) => 150 + i * 26);

function StageGeometry() {
  return (
    <g stroke="#8a949e" fill="none" strokeWidth="1.4">
      <rect
        x="120"
        y="70"
        width="170"
        height="160"
        rx="6"
        strokeDasharray="6 5"
      />
      {FINS.map((x) => (
        <rect
          key={x}
          x={x}
          y="96"
          width="8"
          height="108"
          rx="2"
          strokeDasharray="4 4"
        />
      ))}
      <rect
        x="290"
        y="120"
        width="70"
        height="60"
        rx="4"
        strokeDasharray="6 5"
      />
      <rect
        x="40"
        y="110"
        width="80"
        height="80"
        rx="4"
        strokeDasharray="6 5"
      />
      {/* Dimension lines */}
      <line x1="120" y1="52" x2="290" y2="52" />
      <line x1="120" y1="46" x2="120" y2="58" />
      <line x1="290" y1="46" x2="290" y2="58" />
      <line x1="106" y1="70" x2="106" y2="230" />
      <line x1="100" y1="70" x2="112" y2="70" />
      <line x1="100" y1="230" x2="112" y2="230" />
      <text
        x="205"
        y="46"
        textAnchor="middle"
        fill="#8a949e"
        stroke="none"
        fontSize="10"
        fontFamily="monospace"
      >
        170
      </text>
      <text
        x="96"
        y="154"
        textAnchor="end"
        fill="#8a949e"
        stroke="none"
        fontSize="10"
        fontFamily="monospace"
      >
        160
      </text>
    </g>
  );
}

function StageSurface() {
  return (
    <g>
      <defs>
        <linearGradient id="wf-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a4653" />
          <stop offset="1" stopColor="#232c36" />
        </linearGradient>
        <linearGradient id="wf-fin" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5d6773" />
          <stop offset="1" stopColor="#454f5a" />
        </linearGradient>
      </defs>
      <rect
        x="40"
        y="110"
        width="80"
        height="80"
        rx="4"
        fill="#1a232c"
        stroke="#39424c"
      />
      <rect
        x="120"
        y="70"
        width="170"
        height="160"
        rx="6"
        fill="url(#wf-body)"
        stroke="#5d6773"
      />
      {FINS.map((x) => (
        <rect
          key={x}
          x={x}
          y="96"
          width="8"
          height="108"
          rx="2"
          fill="url(#wf-fin)"
          stroke="#6b7684"
          strokeWidth="0.8"
        />
      ))}
      <rect
        x="290"
        y="120"
        width="70"
        height="60"
        rx="4"
        fill="#1a232c"
        stroke="#39424c"
      />
      <rect x="120" y="120" width="0" height="60" fill="none" />
    </g>
  );
}

function StageMesh() {
  const triangles: string[] = [];
  /* Structured triangles over the body region. */
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 10; col++) {
      const x0 = 120 + col * 17;
      const y0 = 70 + row * 20;
      triangles.push(`M${x0} ${y0}L${x0 + 17} ${y0 + 20}L${x0} ${y0 + 20}Z`);
      triangles.push(`M${x0} ${y0}L${x0 + 17} ${y0}L${x0 + 17} ${y0 + 20}Z`);
    }
  }
  return (
    <g>
      <clipPath id="wf-clip">
        <rect x="120" y="70" width="170" height="160" rx="6" />
      </clipPath>
      <rect
        x="40"
        y="110"
        width="80"
        height="80"
        rx="4"
        fill="#131b23"
        stroke="#2fa3b8"
        strokeWidth="1"
      />
      <rect
        x="120"
        y="70"
        width="170"
        height="160"
        rx="6"
        fill="#131b23"
        stroke="#2fa3b8"
        strokeWidth="1.2"
      />
      <g
        clipPath="url(#wf-clip)"
        stroke="#2fa3b8"
        strokeWidth="0.6"
        opacity="0.75"
        fill="none"
      >
        {triangles.map((d, i) => (
          <path key={i} d={d} />
        ))}
        {FINS.map((x) => (
          <rect
            key={x}
            x={x}
            y="96"
            width="8"
            height="108"
            fill="#0e141b"
            stroke="#57b6c6"
            strokeWidth="1"
          />
        ))}
      </g>
      <rect
        x="290"
        y="120"
        width="70"
        height="60"
        rx="4"
        fill="#131b23"
        stroke="#2fa3b8"
        strokeWidth="1"
      />
    </g>
  );
}

function StageFlow() {
  const lanes = [0, 1, 2, 3, 4];
  return (
    <g fill="none">
      <rect
        x="120"
        y="70"
        width="170"
        height="160"
        rx="6"
        fill="#0f151c"
        stroke="#39424c"
      />
      {FINS.map((x) => (
        <rect
          key={x}
          x={x}
          y="96"
          width="8"
          height="108"
          rx="2"
          fill="#39424c"
          stroke="#55606c"
          strokeWidth="0.8"
        />
      ))}
      {lanes.map((l) => {
        const y = 100 + l * 22;
        let d = `M42 ${y}`;
        FINS.forEach((x, i) => {
          const bump = (i % 2 === 0 ? -1 : 1) * (5 + (l % 3) * 3);
          d += ` L${x - 7} ${y} Q ${x + 4} ${y + bump} ${x + 15} ${y}`;
        });
        d += ` L360 ${y}`;
        return (
          <path
            key={l}
            d={d}
            stroke={l % 2 === 0 ? "#57b6c6" : "#9fdbe6"}
            strokeWidth="1.6"
            opacity={0.35 + (l % 3) * 0.2}
          />
        );
      })}
      {/* Velocity arrows */}
      <g stroke="#e8f4f6" strokeWidth="1.4" opacity="0.8">
        <line x1="52" y1="150" x2="86" y2="150" />
        <path d="M86 150 l-7 -4 v8 z" fill="#e8f4f6" stroke="none" />
        <line x1="300" y1="135" x2="334" y2="135" />
        <path d="M334 135 l-7 -4 v8 z" fill="#e8f4f6" stroke="none" />
      </g>
    </g>
  );
}

function StageResult() {
  return (
    <g>
      <rect
        x="120"
        y="70"
        width="170"
        height="160"
        rx="6"
        fill="#0f151c"
        stroke="#39424c"
      />
      {/* Contour bands around the fin pack */}
      {[
        { r: 30, color: "#d24a2e", o: 0.9 },
        { r: 52, color: "#e0a63f", o: 0.65 },
        { r: 74, color: "#39b2c4", o: 0.5 },
        { r: 96, color: "#2b6fa8", o: 0.4 },
      ].map((band) => (
        <rect
          key={band.r}
          x={150 - band.r / 2}
          y={150 - band.r / 2}
          width={110 + band.r}
          height={band.r + 18}
          rx="10"
          fill={band.color}
          opacity={band.o * 0.35}
          stroke="none"
        />
      ))}
      {FINS.map((x) => (
        <rect
          key={x}
          x={x}
          y="96"
          width="8"
          height="108"
          rx="2"
          fill="#39424c"
          stroke="#55606c"
          strokeWidth="0.8"
        />
      ))}
      {/* Hotspot marker */}
      <circle
        cx="228"
        cy="118"
        r="9"
        fill="none"
        stroke="#d24a2e"
        strokeWidth="1.6"
      />
      <circle cx="228" cy="118" r="2.5" fill="#d24a2e" />
      <line
        x1="228"
        y1="109"
        x2="228"
        y2="88"
        stroke="#d24a2e"
        strokeWidth="1.2"
      />
      <text x="236" y="84" fill="#d98a6a" fontSize="10" fontFamily="monospace">
        HOTSPOT
      </text>
      <rect
        x="40"
        y="110"
        width="80"
        height="80"
        rx="4"
        fill="none"
        stroke="#39424c"
        strokeDasharray="3 4"
      />
      <rect
        x="290"
        y="120"
        width="70"
        height="60"
        rx="4"
        fill="none"
        stroke="#39424c"
        strokeDasharray="3 4"
      />
    </g>
  );
}

const STAGE_ART = [
  StageGeometry,
  StageSurface,
  StageMesh,
  StageFlow,
  StageResult,
];

/* ------------------------------------------------------------------ */

function useStageStyle(
  progress: MotionValue<number>,
  i: number,
  reduce: boolean,
) {
  const f = (offset: number) =>
    Math.max(0, Math.min(1, (i + offset) / STAGES.length));
  const opacity = useTransform(
    progress,
    [f(-0.45), f(-0.05), f(0.55), f(0.95)],
    [0, 1, 1, 0],
    { clamp: true },
  );
  const animatedScale = useTransform(
    progress,
    [f(-0.45), f(-0.05), f(0.55), f(0.95)],
    [0.985, 1, 1, 0.985],
    { clamp: true },
  );
  const staticScale = useTransform(progress, [0, 1], [1, 1]);
  return { opacity, scale: reduce ? staticScale : animatedScale };
}

function StageLayer({
  progress,
  i,
  reduce,
}: {
  progress: MotionValue<number>;
  i: number;
  reduce: boolean;
}) {
  const style = useStageStyle(progress, i, reduce);
  const Art = STAGE_ART[i];
  return (
    <motion.div style={style} className="absolute inset-0">
      <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
        <Art />
      </svg>
    </motion.div>
  );
}

export function ScrollWorkflow() {
  const sectionRef = React.useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const [active, setActive] = React.useState(0);
  React.useEffect(() => {
    const unsub = scrollYProgress.on("change", (p) => {
      setActive(
        Math.min(
          STAGES.length - 1,
          Math.max(0, Math.floor(p * STAGES.length - 0.05)),
        ),
      );
    });
    return unsub;
  }, [scrollYProgress]);

  const railScale = useTransform(scrollYProgress, [0, 1], [0.04, 1]);

  return (
    <div
      ref={sectionRef}
      className="relative"
      style={{ height: `${STAGES.length * 70}vh` }}
    >
      <div className="sticky top-0 flex min-h-[520px] items-center overflow-hidden py-16 sm:py-20">
        <div
          className="bg-blueprint pointer-events-none absolute inset-0 opacity-40"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid w-full max-w-[78rem] items-center gap-8 px-5 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          {/* Stage list */}
          <div className="lg:col-span-5">
            <p className="eyebrow mb-3 flex items-center gap-2">
              <span
                className="bg-accent inline-block h-px w-6"
                aria-hidden="true"
              />
              Geometry → Mesh → Solution
            </p>
            <ol className="relative mt-4 space-y-3">
              <span
                aria-hidden="true"
                className="bg-border absolute top-3 bottom-3 left-[7px] w-px"
              />
              {STAGES.map((s, i) => {
                const isActive = i === active;
                return (
                  <li key={s.title} className="relative pl-8">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-1.5 left-0 h-4 w-4 rounded-full border-2 transition-colors",
                        isActive
                          ? "border-accent bg-accent/30"
                          : "border-border-strong bg-panel",
                      )}
                    />
                    <p
                      className={cn(
                        "font-mono text-[0.65rem] tracking-[0.14em] uppercase transition-colors",
                        isActive ? "text-accent" : "text-faint",
                      )}
                    >
                      {String(i + 1).padStart(2, "0")} · {s.tag}
                    </p>
                    <h3
                      className={cn(
                        "font-heading mt-0.5 text-lg font-semibold tracking-tight transition-colors",
                        isActive ? "text-foreground" : "text-foreground/45",
                      )}
                    >
                      {s.title}
                    </h3>
                    <p
                      className={cn(
                        "mt-1 max-w-md text-sm leading-relaxed transition-colors",
                        isActive ? "text-muted" : "text-faint",
                      )}
                    >
                      {s.caption}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Sticky visual */}
          <div className="lg:col-span-7">
            <div className="border-border relative overflow-hidden rounded-xl border bg-[#0a0f14] shadow-2xl">
              <div className="relative h-[260px] sm:h-[320px] lg:h-[380px]">
                {STAGES.map((_, i) => (
                  <StageLayer
                    key={i}
                    progress={scrollYProgress}
                    i={i}
                    reduce={reduce}
                  />
                ))}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 rounded-lg border border-white/[0.04]"
                />
              </div>
              {/* Progress rail */}
              <div className="relative z-10 flex items-center gap-3 border-t border-white/10 bg-black/30 px-3 py-2 backdrop-blur-sm">
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full origin-left rounded-full bg-cyan-400/80"
                    style={{ scaleX: railScale }}
                  />
                </div>
                <span className="font-mono text-[0.62rem] tracking-[0.14em] text-slate-500 uppercase">
                  {String(active + 1).padStart(2, "0")} /{" "}
                  {String(STAGES.length).padStart(2, "0")}
                </span>
              </div>
            </div>
            <p className="text-faint mt-2 text-right font-mono text-[0.62rem]">
              Representative workflow visualization
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
