"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";

import type { Project } from "@/types";
import { cn } from "@/lib/cn";
import { StatusBadge } from "@/components/ui/badge";
import { ProjectDiagram } from "@/components/home/project-diagrams";

/**
 * Interactive engineering project gallery. Desktop: hover reveals the
 * technical brief and enlarges the schematic. Mobile/touch: tap toggles the
 * brief. Every card links to the full case study.
 */
export function ProjectShowcase({ projects }: { projects: Project[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((p) => (
        <ShowcaseCard key={p.slug} project={p} />
      ))}
    </div>
  );
}

function ShowcaseCard({ project }: { project: Project }) {
  const [expanded, setExpanded] = React.useState(false);
  const tools = project.technologies.slice(0, 4);

  return (
    <article
      data-expanded={expanded}
      className="group border-border bg-surface hover:border-border-strong focus-within:border-border-strong relative flex h-full flex-col overflow-hidden rounded-lg border transition-colors duration-200"
    >
      {/* Schematic */}
      <div
        className="border-border relative overflow-hidden border-b bg-[#0c1218] p-4"
        aria-hidden="true"
      >
        <div className="bg-blueprint-fine absolute inset-0 opacity-60" />
        <div className="relative aspect-[16/10] transition-transform duration-300 ease-out group-hover:scale-[1.045] group-data-[expanded=true]:scale-[1.045]">
          <ProjectDiagram slug={project.slug} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {project.category.slice(0, 2).map((c) => (
              <span
                key={c}
                className="border-border bg-panel text-muted group-hover:border-accent/40 group-hover:text-accent rounded border px-1.5 py-0.5 font-mono text-[0.62rem] tracking-[0.1em] uppercase transition-colors"
              >
                {c}
              </span>
            ))}
          </div>
          <StatusBadge status={project.status} />
        </div>

        <h3 className="font-heading text-foreground mt-3 text-lg font-semibold tracking-tight">
          <Link
            href={`/projects/${project.slug}`}
            className="hover:text-accent rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {project.shortTitle ?? project.title}
          </Link>
        </h3>

        {/* Reveal on hover (pointer) / tap (touch) */}
        <div
          className={cn(
            "grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 ease-out",
            "group-focus-within:grid-rows-[1fr] group-hover:grid-rows-[1fr] group-data-[expanded=true]:grid-rows-[1fr]",
          )}
        >
          <div className="overflow-hidden">
            <p className="text-muted pt-2 text-sm leading-relaxed">
              {project.tagline}
            </p>
            {project.role && (
              <p className="text-faint mt-2 text-xs leading-relaxed">
                <span className="font-mono tracking-wide uppercase">
                  Role —{" "}
                </span>
                {project.role}
              </p>
            )}
            {tools.length > 0 && (
              <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Tools">
                {tools.map((t) => (
                  <li
                    key={t}
                    className="bg-panel text-muted rounded px-1.5 py-0.5 font-mono text-[0.65rem]"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="border-border mt-auto flex items-center justify-between gap-2 border-t pt-4 text-sm">
          <Link
            href={`/projects/${project.slug}`}
            className="text-accent hover:text-accent-hover inline-flex items-center gap-1.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            View case study
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
          <div className="flex items-center gap-2">
            {project.period && (
              <span className="text-faint font-mono text-[0.7rem]">
                {project.period}
              </span>
            )}
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              aria-label={
                expanded
                  ? `Hide details: ${project.shortTitle}`
                  : `Show details: ${project.shortTitle}`
              }
              className="border-border text-muted hover:text-foreground inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 md:hidden"
            >
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform",
                  expanded && "rotate-180",
                )}
              />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
