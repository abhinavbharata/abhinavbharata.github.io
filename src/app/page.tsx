import { Hero } from "@/components/home/hero";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/projects/section";
import { ProjectCard } from "@/components/projects/project-card";
import { Button } from "@/components/ui/button";
import { experience } from "@/data/experience";
import { getFeaturedProjects, getProjectBySlug } from "@/data/projects";

export default function HomePage() {
  const current = experience[0];
  const sarathi = getProjectBySlug("cfd-agent")!;
  return (
    <>
      <Hero />
      <Container wide className="space-y-16 py-16">
        <Section eyebrow="Selected work" title="Engineering projects">
          <div className="grid gap-5 sm:grid-cols-2">
            {getFeaturedProjects().map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </Section>
        <Section
          eyebrow={current.organization}
          title="Mechanical design for data center infrastructure"
        >
          <p className="mb-5 max-w-2xl">
            {current.overview} {current.responsibilities[0]}
          </p>
          <Button href="/experience" variant="secondary">
            Professional experience
          </Button>
        </Section>
        <Section eyebrow="Personal project" title={sarathi.title}>
          <p className="mb-5 max-w-2xl">{sarathi.problem}</p>
          <Button href="/projects/cfd-agent" variant="secondary">
            Explore Sarathi
          </Button>
        </Section>
      </Container>
    </>
  );
}
