import type { Metadata } from "next";
import { Download, Mail, MapPin, Phone } from "lucide-react";

import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Section } from "@/components/projects/section";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PrintButton } from "@/components/ui/print-button";
import { SocialLinks } from "@/components/layout/social-links";
import { experience } from "@/data/experience";
import { education } from "@/data/education";
import { skillGroups } from "@/data/skills";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: "Résumé",
  description:
    "Digital résumé for Abhinav Bharata — a mechanical engineer: experience, education, skills, and Sarathi.",
  alternates: { canonical: "/resume" },
};

export default function ResumePage() {
  return (
    <>
      <PageHeader
        eyebrow="Résumé"
        title={`${profile.name} — ${profile.primaryTitle}`}
        description={profile.extendedTitle}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Résumé" }]}
          />
          <span className="ml-auto flex flex-wrap gap-2">
            {profile.resumeAvailable && (
              <Button href={profile.resumePath} size="sm">
                <Download className="h-4 w-4" />
                Download PDF
              </Button>
            )}
            <PrintButton />
          </span>
        </div>
      </PageHeader>

      <Container wide className="py-16">
        <div className="mx-auto max-w-4xl">
          {/* Contact / summary */}
          <Card className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <p className="font-heading text-foreground text-lg font-semibold">
                  {profile.name}
                </p>
                <p className="text-muted text-sm">{profile.primaryTitle}</p>
                <div className="text-muted mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
                  <a
                    href={profile.emailHref}
                    className="hover:text-foreground inline-flex items-center gap-1.5"
                  >
                    <Mail className="text-accent h-3.5 w-3.5" />
                    {profile.email}
                  </a>
                  <a
                    href={profile.phoneHref}
                    className="hover:text-foreground inline-flex items-center gap-1.5"
                  >
                    <Phone className="text-accent h-3.5 w-3.5" />
                    {profile.phone}
                  </a>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="text-accent h-3.5 w-3.5" />
                    {profile.location}
                  </span>
                </div>
              </div>
              <SocialLinks size="sm" includeEmail={false} />
            </div>
            <p className="text-muted mt-5 text-sm leading-relaxed">
              Mechanical engineer working across thermal systems, CFD,
              mechanical design, product development, and mission-critical
              infrastructure — from concept and simulation through BIM
              documentation, multidisciplinary coordination, testing,
              validation, and commissioning.
            </p>
          </Card>

          <Section
            className="mt-12"
            eyebrow="Experience"
            title="Professional experience"
          >
            <div className="space-y-6">
              {experience.map((role) => (
                <div
                  key={`${role.organization}-${role.startDate}`}
                  className="resume-role border-border border-l-2 pl-5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <p className="font-heading text-foreground text-sm font-semibold">
                      {role.title} ·{" "}
                      <span className="text-muted">{role.organization}</span>
                    </p>
                    <p className="text-faint font-mono text-xs">
                      {role.startDate} — {role.endDate} · {role.location}
                    </p>
                  </div>
                  <p className="text-muted mt-2">{role.overview}</p>
                  {role.achievements.length > 0 && (
                    <ul className="mt-2 space-y-1">
                      {role.achievements.map((a) => (
                        <li
                          key={a}
                          className="text-foreground/85 relative pl-4 text-sm leading-relaxed"
                        >
                          <span
                            aria-hidden="true"
                            className="bg-accent/70 absolute top-2.5 left-0 h-1 w-1 rounded-full"
                          />
                          {a}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {role.tools.slice(0, 6).map((t) => (
                      <Badge key={t} tone="neutral">
                        {t}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section className="mt-12" title="Selected project">
            <Button variant="ghost" href="/projects/cfd-agent">
              Sarathi — CAD/CFD Engineering Agent
            </Button>
            <p>
              Local FreeCAD workflows and authorized OpenFOAM execution on
              Linux.
            </p>
          </Section>
          {/* Education */}
          <Section className="mt-12" eyebrow="Education" title="Education">
            <div className="space-y-4">
              {education.map((e) => (
                <div key={e.degree}>
                  <p className="text-foreground text-sm font-semibold">
                    {e.degree}
                  </p>
                  <p className="text-muted text-sm">
                    {e.institution} ·{" "}
                    <span className="text-faint font-mono text-xs">
                      {e.startDate} — {e.endDate}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </Section>

          {/* Skills highlights */}
          <Section className="mt-12" eyebrow="Skills" title="Skills highlights">
            <div className="space-y-4">
              {skillGroups.map((g) => (
                <div key={g.id}>
                  <p className="text-faint font-mono text-[0.7rem] tracking-[0.14em] uppercase">
                    {g.title}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {g.skills.map((s) => (
                      <Badge key={s} tone="neutral">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Section>
        </div>
      </Container>
    </>
  );
}
