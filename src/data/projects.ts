import type { Project } from "@/types";

export const projects: Project[] = [
  {
    slug: "cfd-agent",
    title: "Sarathi — CAD/CFD Engineering Agent",
    shortTitle: "Sarathi — CAD/CFD Engineering Agent",
    category: [
      "CFD",
      "OpenFOAM",
      "Engineering AI",
      "Python",
      "Scientific Computing",
      "Simulation Automation",
      "Software Engineering",
    ],
    status: "Working Prototype",
    period: "Current",
    relatedProjects: [
      "data-center-compute-cfd",
      "hybrid-inverter-cooling",
      "portable-heat-pump",
    ],
    personalProject: true,
    roadmap: [
      "Improve diagnostic feedback when geometry fails acceptance checks.",
    ],
    tagline: "Local CAD preparation and authorized CFD execution",
    summary: "Local CAD preparation and authorized CFD execution",
    problem:
      "Turn mechanical requirements into editable geometry while keeping simulation setup an explicit engineering decision.",
    objectives: [],
    constraints: [],
    role: "I develop the local CAD workflow and the handoff to OpenFOAM.",
    responsibilities: [],
    technologies: ["FreeCAD", "Python", "OpenFOAM", "Multipass"],
    methods: [
      "FreeCAD handles geometry. CFD requires explicit authorization and runs on Linux, including through Multipass on my Mac.",
    ],
    validation: [
      "A recorded mounting-bracket job saved and exported geometry, then failed its geometry check. The model contained two solids where one connected bracket was required.",
    ],
    results: [
      "The trace demonstrates rejection of a disconnected assembly. It establishes a geometry check only.",
    ],
    metrics: [],
    images: [],
    industry: "Personal",
    featured: false,
    seoTitle: "Sarathi — CAD/CFD Engineering Agent",
    seoDescription:
      "Turn mechanical requirements into editable geometry while keeping simulation setup an explicit engineering decision.",
  },
  {
    slug: "ac-power-module-testing",
    title: "AC Power Module Heat-Load Testing and Thermal Validation",
    shortTitle: "AC Power Module Testing",
    category: ["Testing and Validation", "Data Centers", "Thermal Engineering"],
    status: "Completed",
    period: "Current assignment",
    relatedProjects: ["modular-data-center-design", "data-center-compute-cfd"],
    tagline: "Staged enclosure testing",
    summary: "Staged enclosure testing",
    problem:
      "Assess a power module’s cooling response as electrical heat load increases and redundant cooling capacity is exercised.",
    objectives: [],
    constraints: [],
    role: "I supported instrumentation, walk-throughs and staged heat-load testing.",
    responsibilities: [],
    technologies: ["Heat-load testing", "Temperature monitoring"],
    methods: [
      "Load steps allow the team to observe enclosure temperatures before advancing to the next operating condition.",
    ],
    validation: [
      "The team monitored enclosure temperature during staged loading and redundancy testing.",
    ],
    results: [
      "The acceptance band, sensor locations and exact N+1 sequence require the approved test record.",
    ],
    metrics: [],
    images: [],
    industry: "Professional",
    featured: true,
    seoTitle: "AC Power Module Heat-Load Testing and Thermal Validation",
    seoDescription:
      "Assess a power module’s cooling response as electrical heat load increases and redundant cooling capacity is exercised.",
  },
  {
    slug: "modular-data-center-design",
    title: "Modular Data Center Enclosures and Power Infrastructure",
    shortTitle: "Modular Data Center",
    category: ["Data Centers", "BIM", "Thermal Engineering"],
    status: "Ongoing",
    period: "Current assignment",
    relatedProjects: ["liquid-cooling-bim", "ac-power-module-testing"],
    tagline: "From component drawings to coordinated enclosures",
    summary: "From component drawings to coordinated enclosures",
    problem:
      "Fit mechanical containment around equipment, piping and building services.",
    objectives: [],
    constraints: [],
    role: "I designed containment panels, coolant-pipe drip trays and mounting brackets and prepared drawings.",
    responsibilities: [],
    technologies: ["Inventor", "Revit", "Vault"],
    methods: [
      "Panel geometry and mounting clearances had to accommodate penetrations and access for installation.",
    ],
    validation: [
      "I supported factory walk-throughs and reviewed enclosure sealing issues.",
    ],
    results: [
      "The deliverables included manufacturing drawings and coordinated mechanical layouts. Client drawings are confidential.",
    ],
    metrics: [],
    images: [],
    industry: "Professional",
    featured: true,
    seoTitle: "Modular Data Center Enclosures and Power Infrastructure",
    seoDescription:
      "Fit mechanical containment around equipment, piping and building services.",
  },
  {
    slug: "liquid-cooling-bim",
    title: "Liquid-Cooling BIM Development",
    shortTitle: "Liquid-Cooling BIM",
    category: ["BIM", "Data Centers", "Thermal Engineering"],
    status: "Ongoing",
    period: "Current assignment",
    relatedProjects: ["modular-data-center-design", "ac-power-module-testing"],
    tagline: "Liquid-cooling components in BIM",
    summary: "Liquid-cooling components in BIM",
    problem:
      "Represent the physical cooling components at a level of detail suitable for coordination.",
    objectives: [],
    constraints: [],
    role: "I adapted Inventor components and developed Revit content for piping and drip trays.",
    responsibilities: [],
    technologies: ["Revit", "Inventor"],
    methods: [
      "Simplified geometry preserved connection and clearance information needed by the coordination team.",
    ],
    validation: ["Model reviews checked routing against the enclosure layout."],
    results: [
      "The output was BIM-ready component content for coordinated layouts. Hydraulic performance was outside the scope of this work.",
    ],
    metrics: [],
    images: [],
    industry: "Professional",
    featured: false,
    seoTitle: "Liquid-Cooling BIM Development",
    seoDescription:
      "Represent the physical cooling components at a level of detail suitable for coordination.",
  },
  {
    slug: "portable-heat-pump",
    title: "Portable Heat Pump System",
    shortTitle: "Portable Heat Pump",
    category: ["Thermal Engineering", "CFD", "Product Development"],
    status: "Completed",
    period: "Graduate work",
    relatedProjects: ["hybrid-inverter-cooling", "data-center-compute-cfd"],
    tagline: "Heat-exchanger sizing and packaging",
    summary: "Heat-exchanger sizing and packaging",
    problem:
      "Package a heat pump around a compact counter-flow plate heat exchanger.",
    objectives: [],
    constraints: [],
    role: "I compared heat-exchanger geometry and evaluated capacity within the packaging constraints.",
    responsibilities: [],
    technologies: ["ANSYS Fluent", "Effectiveness–NTU analysis"],
    methods: [
      "Changes to the flow geometry affect heat transfer and the space available for the assembly.",
    ],
    validation: [
      "I compared conjugate heat-transfer predictions with effectiveness–NTU calculations.",
    ],
    results: [
      "These are analytical and CFD checks. Experimental capacity and operating-point measurements are outstanding.",
    ],
    metrics: [],
    images: [],
    industry: "Academic",
    featured: false,
    seoTitle: "Portable Heat Pump System",
    seoDescription:
      "Package a heat pump around a compact counter-flow plate heat exchanger.",
  },
  {
    slug: "hybrid-inverter-cooling",
    title: "Hybrid Inverter and Air-Conditioning System",
    shortTitle: "Hybrid Inverter Cooling",
    category: ["Thermal Engineering", "CFD", "Product Development"],
    status: "Completed",
    period: "2024–2026",
    relatedProjects: [
      "portable-heat-pump",
      "data-center-compute-cfd",
      "cfd-agent",
    ],
    tagline: "Enclosure and airflow design for a hybrid energy system",
    summary: "Enclosure and airflow design for a hybrid energy system",
    problem:
      "Package the battery, inverter electronics and cooling hardware in a manufacturable enclosure.",
    objectives: [],
    constraints: [],
    role: "I designed sheet-metal housings, battery supports and fan covers and prepared manufacturing drawings.",
    responsibilities: [],
    technologies: ["SolidWorks", "ANSYS Fluent", "Prototype testing"],
    methods: [
      "Separate battery and electronics airflow paths limited interaction between the two thermal loads while allowing access for assembly.",
    ],
    validation: [
      "I coordinated fabrication with suppliers and supported prototype assembly and thermal testing.",
    ],
    results: [
      "The work reached prototype testing. A quantitative comparison requires matched load conditions and the prototype test log.",
    ],
    metrics: [],
    images: [],
    industry: "Professional",
    featured: true,
    seoTitle: "Hybrid Inverter and Air-Conditioning System",
    seoDescription:
      "Package the battery, inverter electronics and cooling hardware in a manufacturable enclosure.",
  },
  {
    slug: "data-center-compute-cfd",
    title: "Data Center Compute Thermal Analysis",
    shortTitle: "Compute Thermal CFD",
    category: ["CFD", "Data Centers", "Thermal Engineering"],
    status: "Completed",
    period: "Graduate work",
    relatedProjects: [
      "cfd-agent",
      "modular-data-center-design",
      "portable-heat-pump",
    ],
    tagline: "Airflow distribution across compute modules",
    summary: "Airflow distribution across compute modules",
    problem:
      "Evaluate local hot spots and temperature variation across a high-density compute assembly.",
    objectives: [],
    constraints: [],
    role: "I modeled conjugate heat transfer and compared airflow layouts.",
    responsibilities: [],
    technologies: ["ANSYS Fluent", "Conjugate heat transfer"],
    methods: [
      "Peak temperature describes the hottest sampled point. Uniformity also depends on how temperatures vary across equivalent module surfaces.",
    ],
    validation: [
      "I compared simulated temperature fields across layout iterations.",
    ],
    results: [
      "The mesh study, residual history and exact spread statistic are unavailable, so the comparison remains qualitative.",
    ],
    metrics: [],
    images: [],
    industry: "Academic",
    featured: true,
    seoTitle: "Data Center Compute Thermal Analysis",
    seoDescription:
      "Evaluate local hot spots and temperature variation across a high-density compute assembly.",
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getFeaturedProjects(): Project[] {
  return projects.filter((p) => p.featured);
}

export function getRelatedProjects(slug: string): Project[] {
  const project = getProjectBySlug(slug);
  if (!project?.relatedProjects?.length) return [];
  return project.relatedProjects
    .map((s) => getProjectBySlug(s))
    .filter((p): p is Project => Boolean(p));
}

/** Distinct, ordered category list for the projects filter bar. */
export function getProjectCategories(): string[] {
  const order = [
    "All",
    "Data Centers",
    "Thermal Engineering",
    "CFD",
    "BIM",
    "Product Development",
    "Testing and Validation",
    "Engineering AI",
    "Research",
    "Software Engineering",
  ];
  const present = new Set(projects.flatMap((p) => p.category));
  return order.filter((c, i) => i === 0 || present.has(c));
}
