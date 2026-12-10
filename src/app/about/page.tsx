import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { experience } from "@/data/experience";
import { education } from "@/data/education";
import { Section } from "@/components/projects/section";
import { Button } from "@/components/ui/button";
export const metadata = {
  title: "About Abhinav Bharata",
  description:
    "I develop mechanical components and cooling solutions for data center infrastructure and energy systems, combining CAD, engineering calculations, simulation, prototyping, and testing.",
  alternates: { canonical: "/about" },
};
export default function Page() {
  return (
    <>
      <PageHeader title={metadata.title} description={metadata.description} />
      <Container className="space-y-8 py-12">
        <Section title="Current work">
          <h3>{experience[0].organization}</h3>
          <p>{experience[0].overview}</p>
        </Section>
        <Section title="Education">
          {education.map((e) => (
            <div className="mb-4" key={e.degree}>
              <h3>{e.degree}</h3>
              <p>
                {e.institution} · {e.startDate} – {e.endDate}
              </p>
            </div>
          ))}
        </Section>
        <Button href="/resume">Digital résumé</Button>
      </Container>
    </>
  );
}
