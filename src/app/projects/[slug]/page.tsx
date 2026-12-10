import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Container } from "@/components/ui/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { StatusBadge } from "@/components/ui/badge";
import { Section, ContentLayout } from "@/components/projects/section";
import { MetadataSidebar } from "@/components/projects/metadata-sidebar";
import { RelatedProjects } from "@/components/projects/related-projects";
import { CtaBand } from "@/components/ui/cta-band";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import {
  getProjectBySlug,
  getRelatedProjects,
  projects,
} from "@/data/projects";
import { siteConfig } from "@/data/site-config";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};
  return {
    title: project.seoTitle,
    description: project.seoDescription,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: project.seoTitle,
      description: project.seoDescription,
      url: `${siteConfig.url}/projects/${project.slug}`,
      type: "article",
      images: ["/portfolio-preview.png"],
    },
  };
}

function Bullets({
  items,
  tone = "accent",
}: {
  items: string[];
  tone?: "accent" | "success";
}) {
  if (!items.length) return null;
  const color = tone === "accent" ? "bg-accent/70" : "bg-success";
  return (
    <ul className="space-y-2">
      {items.map((x) => (
        <li
          key={x}
          className="text-foreground/85 relative pl-4 text-sm leading-relaxed"
        >
          <span
            aria-hidden="true"
            className={`absolute top-2.5 left-0 h-1 w-1 rounded-full ${color}`}
          />
          {x}
        </li>
      ))}
    </ul>
  );
}

export default async function ProjectCaseStudy({ params }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const related = getRelatedProjects(slug);
  const isCfdAgent = project.slug === "cfd-agent";

  const jsonLd = isCfdAgent
    ? {
        "@context": "https://schema.org",
        "@type": "SoftwareSourceCode",
        name: project.title,
        description: project.seoDescription,
        url: `${siteConfig.url}/projects/cfd-agent`,
        applicationCategory: "ScientificApplication",
        programmingLanguage: "Python",
        runtimePlatform: "OpenFOAM",
        author: { "@type": "Person", name: "Abhinav Bharata" },
        keywords: project.category.join(", "),
      }
    : {
        "@context": "https://schema.org",
        "@type": "TechArticle",
        headline: project.title,
        description: project.seoDescription,
        url: `${siteConfig.url}/projects/${project.slug}`,
        author: { "@type": "Person", name: "Abhinav Bharata" },
        keywords: project.category.join(", "),
      };

  return (
    <>
      <JsonLd data={jsonLd} />
      {/* Hero */}
      <header className="border-border relative overflow-hidden border-b">
        <div
          className="bg-blueprint pointer-events-none absolute inset-0 opacity-60"
          aria-hidden="true"
        />
        <Container wide className="relative py-12 sm:py-16">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Projects", href: "/projects" },
              { label: project.shortTitle ?? project.title },
            ]}
          />
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <StatusBadge status={project.status} />
            {project.category.slice(0, 4).map((c) => (
              <span
                key={c}
                className="border-border bg-panel text-muted rounded-full border px-2.5 py-0.5 font-mono text-[0.7rem]"
              >
                {c}
              </span>
            ))}
            {project.period && (
              <span className="text-faint font-mono text-[0.7rem]">
                {project.period}
              </span>
            )}
          </div>
          <h1 className="mt-4 max-w-4xl text-3xl leading-[1.12] font-semibold tracking-tight sm:text-4xl">
            {project.title}
          </h1>
          {project.tagline && (
            <p className="text-muted mt-4 max-w-2xl text-lg leading-relaxed">
              {project.tagline}
            </p>
          )}
        </Container>
      </header>

      <Container wide className="py-16">
        <ContentLayout sidebar={<MetadataSidebar project={project} />}>
          <div className="space-y-14">
            <Section title="Problem and requirements">
              <p>{project.problem}</p>
            </Section>
            <Section title="My contribution">
              <p>{project.role}</p>
            </Section>
            <Section
              title={isCfdAgent ? "Recorded demonstration" : "Verification"}
            >
              <Bullets items={project.validation ?? []} />
            </Section>
            <Section title="Results and limitations">
              <Bullets items={project.results} />
            </Section>
            <Section
              title={isCfdAgent ? "Implemented workflow" : "Design decisions"}
            >
              <Bullets items={project.methods} />
            </Section>
            {project.roadmap?.length ? (
              <Section title="Planned work">
                <Bullets items={project.roadmap} />
              </Section>
            ) : null}
          </div>
        </ContentLayout>

        {/* Related */}
        <div className="mt-16">
          <RelatedProjects projects={related} />
        </div>
      </Container>

      <CtaBand
        eyebrow="Work with me"
        title="Discuss a data-center, thermal, CFD, or automation project."
      >
        <Button href="/contact">Start a conversation</Button>
        <Button href="/projects" variant="secondary">
          All projects
        </Button>
      </CtaBand>
    </>
  );
}
