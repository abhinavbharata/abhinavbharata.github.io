import { ArrowUpRight, Download, Mail, MapPin } from "lucide-react";

import { Hero } from "@/components/home/hero";
import { CfdAgentSection } from "@/components/home/cfd-agent-section";
import { ProjectShowcase } from "@/components/home/project-showcase";
import { ScrollWorkflow } from "@/components/home/scroll-workflow";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Card } from "@/components/ui/card";
import { MetricTile, MetricsGrid } from "@/components/ui/metric";
import { CtaBand } from "@/components/ui/cta-band";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import {
  capabilityCards,
  engineeringMetrics,
  headlineMetrics,
  philosophy,
} from "@/data/home";
import { getFeaturedProjects } from "@/data/projects";
import { experience } from "@/data/experience";
import { profile } from "@/data/profile";
import { siteConfig } from "@/data/site-config";

/** Problem → decision pipeline shown beneath the scroll workflow (§16). */
const STORY_STEPS = [
  "Engineering Problem",
  "Mechanical Design",
  "Thermal Analysis",
  "CFD / Simulation",
  "Validation",
  "Engineering Decision",
];

export default function HomePage() {
  const featured = getFeaturedProjects();
  const currentRole = experience[0];

  return (
    <>
      {/* 01 — HERO · interactive 3D engineering system */}
      <Hero />

      {/* 02 — ENGINEERING PROFILE */}
      <Container wide className="py-16 sm:py-20">
        <SectionHeading
          eyebrow="Engineering profile"
          title="Four disciplines, one engineering practice"
          description="Mechanical systems, thermal engineering, CFD, and engineering automation — applied together to data-center and product problems."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {capabilityCards.map((c, i) => (
            <Reveal key={c.id} delay={i * 0.05}>
              <Card className="h-full p-6">
                <div className="flex items-center justify-between">
                  <span
                    className="border-border bg-panel text-accent grid h-9 w-9 place-items-center rounded-md border font-mono text-sm"
                    aria-hidden="true"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-faint font-mono text-[0.65rem] tracking-[0.14em] uppercase">
                    {c.id}
                  </span>
                </div>
                <h3 className="font-heading text-foreground mt-4 text-base font-semibold">
                  {c.title}
                </h3>
                <ul className="mt-3 space-y-1.5">
                  {c.points.map((p) => (
                    <li
                      key={p}
                      className="text-muted relative pl-3.5 text-sm leading-relaxed"
                    >
                      <span
                        aria-hidden="true"
                        className="bg-accent/70 absolute top-2 left-0 h-1 w-1 rounded-full"
                      />
                      {p}
                    </li>
                  ))}
                </ul>
              </Card>
            </Reveal>
          ))}
        </div>
      </Container>

      {/* 03 — ENGINEERING IMPACT */}
      <div className="border-border bg-panel/40 border-y">
        <Container wide className="py-16 sm:py-20">
          <SectionHeading
            eyebrow="Engineering impact"
            title="Measurable outcomes, with context"
            description="Each figure is tied to a specific project or program — not presented as a universal claim."
          />
          <div className="mt-8 grid gap-3 sm:gap-4 md:grid-cols-3">
            {headlineMetrics.map((m, i) => (
              <Reveal key={m.label} delay={i * 0.06}>
                <MetricTile
                  {...m}
                  className="border-accent/25 bg-surface h-full"
                />
              </Reveal>
            ))}
          </div>
          <div className="mt-4">
            <MetricsGrid metrics={engineeringMetrics} />
          </div>
        </Container>
      </div>

      {/* 04 — FEATURED PROJECTS */}
      <Container wide className="py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Featured work"
            title="Selected engineering projects"
            className="mb-0"
          />
          <Button href="/projects" variant="ghost" size="sm">
            All projects
            <ArrowUpRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="mt-8">
          <ProjectShowcase projects={featured} />
        </div>
      </Container>

      {/* 05 — CFD AGENT */}
      <div className="border-border bg-panel/40 border-y">
        <Container wide className="py-16 sm:py-20">
          <SectionHeading
            eyebrow="Engineering automation · AI"
            title="cfd-agent — natural language to OpenFOAM simulation"
            description="An AI-assisted CLI that turns a plain-English CFD problem into a structured, runnable OpenFOAM case — with deterministic generation, execution, and validation."
          />
          <div className="mt-10">
            <CfdAgentSection />
          </div>
        </Container>
      </div>

      {/* 06 — ENGINEERING WORKFLOW */}
      <ScrollWorkflow />
      <Container wide className="pb-16 sm:pb-20">
        {/* Story pipeline */}
        <ol
          className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
          aria-label="Engineering workflow"
        >
          {STORY_STEPS.map((step, i) => (
            <li
              key={step}
              className="border-border bg-surface relative rounded-lg border px-3 py-3"
            >
              <span className="text-accent font-mono text-[0.65rem]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="text-foreground/90 mt-1 text-sm leading-tight font-medium">
                {step}
              </p>
              {i < STORY_STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="text-faint absolute top-1/2 -right-[9px] z-10 hidden -translate-y-1/2 lg:block"
                >
                  →
                </span>
              )}
            </li>
          ))}
        </ol>

        {/* Principles */}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {philosophy.map((p, i) => (
            <Reveal key={p.text} delay={i * 0.05}>
              <Card className="h-full p-6">
                <span className="font-heading text-accent text-2xl font-semibold">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="text-foreground/90 mt-3 text-sm leading-relaxed">
                  {p.text}
                </p>
              </Card>
            </Reveal>
          ))}
        </div>
      </Container>

      {/* 07 — EXPERIENCE */}
      {currentRole && (
        <div className="border-border bg-panel/40 border-y">
          <Container wide className="py-16 sm:py-20">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <SectionHeading
                  eyebrow="Experience"
                  title={currentRole.title}
                />
                <p className="text-muted mt-4 text-sm leading-relaxed">
                  <span className="text-foreground/90 font-medium">
                    {currentRole.organization}.
                  </span>{" "}
                  {currentRole.organizationNote}
                </p>
                <p className="text-faint mt-3 font-mono text-xs">
                  {currentRole.startDate} — {currentRole.endDate}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button href="/experience" variant="secondary" size="sm">
                    Full experience
                  </Button>
                  <Button href="/contact" variant="ghost" size="sm">
                    Discuss a role
                  </Button>
                </div>
              </div>
              <div className="lg:col-span-7">
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {[
                    "Produce mechanical BIM construction documents across SD, DD, and CD phases.",
                    "Support modular data-center enclosures, power skids, and power houses.",
                    "Develop liquid-cooling layouts and BIM-ready mechanical content.",
                    "Support heat-load testing of power modules and UPS systems.",
                    "Participate in FAT, SAT, and commissioning validation.",
                    "Coordinate across mechanical, electrical, structural, and fire-protection disciplines.",
                  ].map((point) => (
                    <li
                      key={point}
                      className="border-border bg-surface text-foreground/85 rounded-md border px-3.5 py-2.5 text-sm leading-relaxed"
                    >
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Container>
        </div>
      )}

      {/* 08 — ABOUT */}
      <Container wide className="py-16 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow="About"
              title={siteConfig.positioning.central}
            />
            <p className="text-muted mt-4 max-w-2xl text-base leading-relaxed">
              {siteConfig.positioning.supporting}
            </p>
            <div className="mt-6">
              <Button href="/about" variant="secondary" size="sm">
                Full profile
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="lg:col-span-5">
            <Card className="p-6">
              <p className="font-heading text-foreground text-base font-semibold">
                {profile.name}
              </p>
              <p className="text-muted mt-1 text-sm">{profile.primaryTitle}</p>
              <p className="text-muted mt-4 flex items-center gap-2 text-sm">
                <MapPin className="text-accent h-4 w-4" aria-hidden="true" />
                {profile.location}
              </p>
              <ul className="border-border mt-4 space-y-1.5 border-t pt-4">
                {capabilityCards.map((c) => (
                  <li
                    key={c.id}
                    className="text-muted flex items-center gap-2 text-sm"
                  >
                    <span
                      className="bg-accent/70 h-1 w-1 rounded-full"
                      aria-hidden="true"
                    />
                    {c.title}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </Container>

      {/* 09 — RESUME / CONTACT */}
      <CtaBand
        eyebrow="Let’s build"
        title="Let’s design reliable, efficient, and scalable engineering systems."
      >
        <Button href="/contact">
          <Mail className="h-4 w-4" />
          Discuss an Opportunity
        </Button>
        {profile.resumeAvailable && (
          <Button href={profile.resumePath} variant="secondary">
            <Download className="h-4 w-4" />
            View Resume
          </Button>
        )}
      </CtaBand>
    </>
  );
}
