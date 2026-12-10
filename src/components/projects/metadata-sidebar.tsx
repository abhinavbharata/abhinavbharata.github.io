import * as React from "react";

import type { Project } from "@/types";

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  if (!children || (Array.isArray(children) && children.length === 0))
    return null;
  return (
    <div className="border-border border-t py-3 first:border-t-0 first:pt-0">
      <dt className="text-faint font-mono text-[0.7rem] tracking-[0.14em] uppercase">
        {label}
      </dt>
      <dd className="text-foreground/90 mt-1.5 text-sm">{children}</dd>
    </div>
  );
}

/**
 * Technical metadata sidebar for case studies. Renders only fields that are
 * present on the project, so optional data degrades gracefully.
 */
export function MetadataSidebar({ project }: { project: Project }) {
  return (
    <aside className="border-border bg-surface rounded-lg border p-5">
      <p className="eyebrow">Project Metadata</p>
      <dl className="mt-3">
        <Row label="Context">{project.industry}</Row>
        <Row label="Duration">
          {project.period ??
            [project.startDate, project.endDate].filter(Boolean).join(" – ")}
        </Row>
        <Row label="Status">{project.status}</Row>
        <Row label="Tools and methods">
          {project.technologies.length > 0 && (
            <ul className="flex flex-wrap gap-1.5">
              {project.technologies.map((t) => (
                <li
                  key={t}
                  className="border-border bg-panel text-muted rounded border px-1.5 py-0.5 font-mono text-[0.7rem]"
                >
                  {t}
                </li>
              ))}
            </ul>
          )}
        </Row>
        <Row label="Disciplines">
          {project.disciplines && (
            <span className="text-muted">
              {project.disciplines.join(" · ")}
            </span>
          )}
        </Row>
        <Row label="Deliverables">
          {project.deliverables && (
            <ul className="text-muted list-disc space-y-1 pl-4">
              {project.deliverables.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          )}
        </Row>
        <Row label="Validation">{project.validationMethod}</Row>
        <Row label="Key metrics">
          {project.metrics.length > 0 && (
            <ul className="space-y-2">
              {project.metrics.map((m) => (
                <li key={m.label} className="flex flex-col">
                  <span className="font-heading text-foreground text-base font-semibold">
                    {m.value}
                  </span>
                  <span className="text-muted text-xs">{m.label}</span>
                </li>
              ))}
            </ul>
          )}
        </Row>
      </dl>
    </aside>
  );
}
