import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/projects/section";
export const metadata = {
  title: "Privacy",
  description: "How this portfolio handles visits and contact details.",
  alternates: { canonical: "/privacy" },
};
export default function Page() {
  return (
    <>
      <PageHeader title={metadata.title} description={metadata.description} />
      <Container className="space-y-8 py-12">
        <Section title="Hosting">
          <p>
            GitHub Pages serves this static website. The portfolio adds no
            analytics or tracking cookies.
          </p>
        </Section>
        <Section title="Email">
          <p>
            Your browser prepares a draft locally. Your email application
            handles delivery when you choose Send.
          </p>
        </Section>
        <Section title="Appearance">
          <p>
            Your browser stores your selected theme locally so it can restore it
            on your next visit.
          </p>
        </Section>
      </Container>
    </>
  );
}
