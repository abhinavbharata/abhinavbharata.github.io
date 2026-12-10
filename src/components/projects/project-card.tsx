import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { Project } from "@/types";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { Badge, StatusBadge } from "@/components/ui/badge";

/** Category → icon-less label. Primary category surfaced first. */
function PrimaryCategories({ project }: { project: Project }) {
  const cats = project.category.slice(0, 3);
  return (
    <div className="flex flex-wrap gap-1.5">
      {project.personalProject && <Badge tone="accent">Personal Project</Badge>}
      {cats.map((c) => (
        <Badge key={c} tone="neutral">
          {c}
        </Badge>
      ))}
    </div>
  );
}

/**
 * Project summary card for galleries and featured grids. Links to the case
 * study. Keeps the most scannable facts (status, role, tools, outcome) above
 * the fold for recruiters.
 */
export function ProjectCard({
  project,
  className,
}: {
  project: Project;
  className?: string;
}) {
  const isCfdAgent = project.slug === "cfd-agent";

  return (
    <Card interactive className={cn("group flex h-full flex-col", className)}>
      <Link
        href={`/projects/${project.slug}`}
        className="flex h-full flex-col p-0 focus-visible:outline-2 focus-visible:outline-offset-2"
        aria-label={`View case study: ${project.title}`}
      >
        <div className="flex flex-1 flex-col p-5 pt-4">
          <div className="flex items-center justify-between gap-3">
            <PrimaryCategories project={project} />
            <StatusBadge status={project.status} />
          </div>

          <h3 className="font-heading text-foreground mt-3 text-lg font-semibold tracking-tight">
            {project.shortTitle ?? project.title}
          </h3>
          {project.tagline && (
            <p className="text-muted mt-1.5 text-sm leading-relaxed">
              {project.tagline}
            </p>
          )}

          <dl className="mt-4 space-y-2 text-xs">
            {project.role && (
              <div className="flex gap-2">
                <dt className="text-faint w-16 shrink-0 font-mono tracking-wide uppercase">
                  Role
                </dt>
                <dd className="text-muted">{project.role}</dd>
              </div>
            )}
            {project.technologies.length > 0 && (
              <div className="flex gap-2">
                <dt className="text-faint w-16 shrink-0 font-mono tracking-wide uppercase">
                  Tools
                </dt>
                <dd className="text-muted">
                  {project.technologies.slice(0, 5).join(" · ")}
                  {project.technologies.length > 5 && " · …"}
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-4 flex flex-1 items-end">
            <p className="text-muted line-clamp-2 text-sm leading-relaxed">
              {project.results[0] ?? project.summary}
            </p>
          </div>

          <div className="border-border mt-5 flex items-center justify-between border-t pt-4">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 text-sm font-medium",
                isCfdAgent ? "text-accent-2" : "text-accent",
              )}
            >
              View case study
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
            {project.period && (
              <span className="text-faint font-mono text-[0.7rem]">
                {project.period}
              </span>
            )}
          </div>
        </div>
      </Link>
    </Card>
  );
}
