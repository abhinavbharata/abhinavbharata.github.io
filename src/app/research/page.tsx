import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { projects } from "@/data/projects";
import { ProjectCard } from "@/components/projects/project-card";
export const metadata = {
  title: "Technical studies",
  description:
    "Academic work in heat transfer and computational fluid dynamics.",
  alternates: { canonical: "/research" },
};
export default function Page() {
  return (
    <>
      <PageHeader title={metadata.title} description={metadata.description} />
      <Container className="space-y-8 py-12">
        <div className="grid gap-5 sm:grid-cols-2">
          {projects
            .filter((p) => p.industry === "Academic")
            .map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
        </div>
      </Container>
    </>
  );
}
