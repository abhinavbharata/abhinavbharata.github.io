import * as React from "react";

/**
 * Lightweight SVG engineering schematics for the home project gallery.
 * Stand-ins for project photography — one distinct diagram per project,
 * consistent with the site's technical visual language.
 */

const S = {
  ink: "#7d8894",
  dim: "#4b5560",
  cyan: "#57b6c6",
  blue: "#3d7ea6",
  copper: "#b06a3e",
  amber: "#d2a85c",
  red: "#cf5030",
  fill: "#141c24",
};

function Frame({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <svg
      viewBox="0 0 400 250"
      className="h-full w-full"
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid meet"
    >
      <g fontFamily="ui-monospace, monospace" fontSize="9" letterSpacing="1">
        {children}
      </g>
    </svg>
  );
}

function AcPowerModuleDiagram() {
  return (
    <Frame label="Heat-load test setup with power modules, sensors, and load stages">
      <rect
        x="60"
        y="50"
        width="200"
        height="150"
        rx="4"
        fill={S.fill}
        stroke={S.ink}
        strokeWidth="1.5"
      />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect
            x={80}
            y={70 + i * 42}
            width={90}
            height="30"
            rx="2"
            fill="none"
            stroke={S.ink}
          />
          <line
            x1={80}
            y1={85 + i * 42}
            x2={170}
            y2={85 + i * 42}
            stroke={S.dim}
            strokeDasharray="3 3"
          />
          <circle cx={95} cy={85 + i * 42} r="3" fill={S.cyan} />
          <circle cx={155} cy={85 + i * 42} r="3" fill={S.cyan} />
          <text x={185} y={89 + i * 42} fill={S.dim}>
            PM-{i + 1} · N+1
          </text>
        </g>
      ))}
      <text x="60" y="42" fill={S.ink}>
        480 V AC · 3Φ
      </text>
      {/* Airflow meter */}
      <g stroke={S.cyan} fill="none">
        <circle cx="300" cy="125" r="16" />
        <line x1="300" y1="109" x2="300" y2="141" />
        <path d="M300 141 l-4 -8 h8 z" fill={S.cyan} stroke="none" />
      </g>
      <text x="285" y="158" fill={S.cyan}>
        CFM
      </text>
      {/* Load stages */}
      <g>
        {[25, 50, 75, 100].map((v, i) => (
          <rect
            key={v}
            x={70 + i * 20}
            y={226 - v * 0.3}
            width="12"
            height={v * 0.3}
            fill={i === 3 ? S.copper : S.blue}
            opacity="0.85"
          />
        ))}
        <text x="70" y="245" fill={S.dim}>
          25→100% LOAD
        </text>
      </g>
    </Frame>
  );
}

function ModularDataCenterDiagram() {
  return (
    <Frame label="Modular data-center enclosure plan with equipment placement">
      <rect
        x="40"
        y="40"
        width="320"
        height="170"
        rx="4"
        fill={S.fill}
        stroke={S.ink}
        strokeWidth="1.5"
      />
      {/* Enclosure bays */}
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={58 + i * 60}
          y="58"
          width="48"
          height="70"
          rx="2"
          fill="none"
          stroke={S.dim}
        />
      ))}
      <text x="58" y="52" fill={S.dim}>
        RACK BAYS
      </text>
      {/* Power skid */}
      <rect
        x="58"
        y="150"
        width="120"
        height="44"
        rx="2"
        fill="none"
        stroke={S.copper}
      />
      <text x="70" y="176" fill={S.copper}>
        POWER SKID
      </text>
      {/* Power house */}
      <rect
        x="210"
        y="150"
        width="130"
        height="44"
        rx="2"
        fill="none"
        stroke={S.amber}
      />
      <text x="228" y="176" fill={S.amber}>
        POWER HOUSE
      </text>
      {/* Cooling integration */}
      <rect
        x="250"
        y="58"
        width="90"
        height="70"
        rx="2"
        fill="none"
        stroke={S.cyan}
      />
      <circle cx="295" cy="93" r="18" fill="none" stroke={S.cyan} />
      <path d="M295 75 v36 M277 93 h36" stroke={S.cyan} />
      <text x="262" y="143" fill={S.cyan}>
        COOLING
      </text>
      {/* Dimensions */}
      <g stroke={S.dim}>
        <line x1="40" y1="228" x2="360" y2="228" />
        <line x1="40" y1="222" x2="40" y2="234" />
        <line x1="360" y1="222" x2="360" y2="234" />
      </g>
      <text x="188" y="242" fill={S.dim}>
        SD · DD · CD
      </text>
    </Frame>
  );
}

function LiquidCoolingDiagram() {
  return (
    <Frame label="Liquid-cooling pipe routing with supply and return headers">
      {/* Supply header */}
      <line x1="50" y1="70" x2="350" y2="70" stroke={S.blue} strokeWidth="4" />
      <text x="50" y="58" fill={S.blue}>
        SUPPLY
      </text>
      {/* Return header */}
      <line
        x1="50"
        y1="180"
        x2="350"
        y2="180"
        stroke={S.copper}
        strokeWidth="4"
      />
      <text x="50" y="200" fill={S.copper}>
        RETURN
      </text>
      {/* Drops + cooling members */}
      {[90, 170, 250, 330].map((x, i) => (
        <g key={x}>
          <line
            x1={x}
            y1="70"
            x2={x}
            y2="120"
            stroke={S.blue}
            strokeWidth="2"
          />
          <rect
            x={x - 12}
            y="120"
            width="24"
            height="22"
            rx="3"
            fill={S.fill}
            stroke={S.cyan}
          />
          <line
            x1={x}
            y1="142"
            x2={x}
            y2="180"
            stroke={S.copper}
            strokeWidth="2"
          />
          {/* Drip tray */}
          <path
            d={`M${x - 18} 152 h36 l-4 6 h-28 z`}
            fill="none"
            stroke={S.dim}
          />
          {i < 3 && (
            <text x={x + 6} y="112" fill={S.dim} fontSize="8">
              CDM-{i + 1}
            </text>
          )}
        </g>
      ))}
      {/* Valve symbols */}
      <g>
        <path
          d="M70 62 l8 8 l8 -8"
          fill="none"
          stroke={S.ink}
          transform="translate(-8,0)"
        />
      </g>
      <text x="300" y="228" fill={S.dim}>
        REVIT FAMILIES · PARAMETRIC
      </text>
    </Frame>
  );
}

function HeatExchangerDiagram() {
  return (
    <Frame label="Counter-flow plate heat exchanger with interleaved plates">
      {/* Plates */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          x={110 + i * 30}
          y="50"
          width="10"
          height="150"
          rx="2"
          fill={i % 2 === 0 ? S.blue : S.copper}
          opacity="0.75"
        />
      ))}
      {/* Hot stream (left→right, top ports) */}
      <path
        d="M40 75 H100 M300 75 H360"
        stroke={S.copper}
        strokeWidth="2.5"
        fill="none"
      />
      <path d="M360 75 l-9 -5 v10 z" fill={S.copper} />
      <text x="40" y="66" fill={S.copper}>
        HOT IN
      </text>
      {/* Cold stream counterflow (right→left, bottom ports) */}
      <path
        d="M360 175 H300 M100 175 H40"
        stroke={S.blue}
        strokeWidth="2.5"
        fill="none"
      />
      <path d="M40 175 l9 -5 v10 z" fill={S.blue} />
      <text x="300" y="196" fill={S.blue}>
        COLD IN
      </text>
      {/* Effectiveness annotation */}
      <text x="150" y="228" fill={S.dim}>
        COUNTER-FLOW · ε-NTU · CHT
      </text>
      <path d="M320 60 l0 130" stroke={S.dim} strokeDasharray="4 4" />
      <text x="326" y="125" fill={S.dim}>
        +28%
      </text>
    </Frame>
  );
}

function HybridInverterDiagram() {
  return (
    <Frame label="Hybrid inverter and air-conditioning enclosure with cooling airflow">
      <rect
        x="50"
        y="45"
        width="300"
        height="160"
        rx="5"
        fill={S.fill}
        stroke={S.ink}
        strokeWidth="1.5"
      />
      {/* Inverter + fins */}
      <rect
        x="75"
        y="70"
        width="110"
        height="110"
        rx="3"
        fill="none"
        stroke={S.cyan}
      />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line
          key={i}
          x1={90 + i * 14}
          y1="82"
          x2={90 + i * 14}
          y2="168"
          stroke={S.dim}
          strokeWidth="3"
        />
      ))}
      <text x="88" y="63" fill={S.cyan}>
        INVERTER · FINS
      </text>
      {/* AC section */}
      <rect
        x="215"
        y="70"
        width="105"
        height="110"
        rx="3"
        fill="none"
        stroke={S.copper}
      />
      <circle cx="267" cy="110" r="20" fill="none" stroke={S.copper} />
      <path d="M267 90 v40 M247 110 h40" stroke={S.copper} />
      <text x="238" y="163" fill={S.copper}>
        AC UNIT
      </text>
      {/* Airflow path */}
      <path
        d="M60 150 H70 Q 210 60 340 145"
        stroke={S.cyan}
        strokeDasharray="5 4"
        fill="none"
        strokeWidth="1.5"
      />
      <path d="M340 145 l-9 -6 l3 9 l-9 3 z" fill={S.cyan} />
      {/* Fan */}
      <circle cx="267" cy="195" r="12" fill="none" stroke={S.ink} />
      <text x="60" y="228" fill={S.dim}>
        3/6 kW · DFMA · −22% PARTS
      </text>
    </Frame>
  );
}

function ComputeCfdDiagram() {
  return (
    <Frame label="Compute assembly CFD domain with thermal contours and hotspots">
      <rect
        x="50"
        y="45"
        width="300"
        height="160"
        rx="4"
        fill={S.fill}
        stroke={S.ink}
        strokeWidth="1.5"
      />
      {/* Contour bands */}
      {[
        { w: 250, h: 120, c: "#2b6fa8", o: 0.25 },
        { w: 190, h: 96, c: "#39b2c4", o: 0.25 },
        { w: 140, h: 72, c: "#e0a63f", o: 0.3 },
        { w: 80, h: 46, c: "#d24a2e", o: 0.35 },
      ].map((b) => (
        <rect
          key={b.w}
          x={200 - b.w / 2}
          y={125 - b.h / 2}
          width={b.w}
          height={b.h}
          rx="12"
          fill={b.c}
          opacity={b.o}
        />
      ))}
      {/* Server slabs */}
      {[0, 1, 2, 3, 4].map((i) => (
        <rect
          key={i}
          x="80"
          y={65 + i * 28}
          width="70"
          height="10"
          rx="2"
          fill="#39424c"
          stroke={S.dim}
        />
      ))}
      {/* Hotspots */}
      <circle
        cx="235"
        cy="105"
        r="8"
        fill="none"
        stroke={S.red}
        strokeWidth="1.5"
      />
      <circle cx="235" cy="105" r="2.5" fill={S.red} />
      <circle
        cx="262"
        cy="140"
        r="8"
        fill="none"
        stroke={S.red}
        strokeWidth="1.5"
      />
      <circle cx="262" cy="140" r="2.5" fill={S.red} />
      <text x="205" y="92" fill={S.red} fontSize="8">
        &gt;85 °C
      </text>
      {/* Inlet velocity range */}
      <g stroke={S.cyan}>
        <line x1="30" y1="80" x2="44" y2="80" />
        <line x1="30" y1="110" x2="38" y2="110" />
        <line x1="30" y1="140" x2="48" y2="140" />
      </g>
      <text
        x="20"
        y="170"
        fill={S.cyan}
        fontSize="8"
        transform="rotate(-90 20 170)"
      >
        0.5–5 m/s
      </text>
      <text x="180" y="228" fill={S.dim}>
        K-ε · CHT · −12 °C PEAK
      </text>
    </Frame>
  );
}

const DIAGRAMS: Record<string, () => React.ReactElement> = {
  "ac-power-module-testing": AcPowerModuleDiagram,
  "modular-data-center-design": ModularDataCenterDiagram,
  "liquid-cooling-bim": LiquidCoolingDiagram,
  "portable-heat-pump": HeatExchangerDiagram,
  "hybrid-inverter-cooling": HybridInverterDiagram,
  "data-center-compute-cfd": ComputeCfdDiagram,
};

/** Resolve the schematic for a project slug (falls back to the first known). */
export function ProjectDiagram({ slug }: { slug: string }) {
  const Comp = DIAGRAMS[slug] ?? ComputeCfdDiagram;
  return <Comp />;
}
