import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";

import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Card } from "@/components/ui/card";
import { ContactForm } from "@/components/contact/contact-form";
import { SocialLinks } from "@/components/layout/social-links";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Abhinav Bharata about data-center infrastructure, mechanical and thermal engineering, CFD, Revit BIM, product design, testing and validation, OpenFOAM automation, and engineering-software collaboration.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let’s talk engineering."
        description="Open to conversations involving data-center infrastructure, mechanical and thermal engineering, CFD, Revit BIM, product design, testing and validation, OpenFOAM automation, and engineering-software collaboration."
      >
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Contact" }]}
        />
      </PageHeader>

      <Container wide className="py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Form */}
          <div className="lg:col-span-7">
            <Card className="p-6 sm:p-8">
              <ContactForm />
            </Card>
          </div>

          {/* Details */}
          <aside className="lg:col-span-5">
            <div className="space-y-6 lg:sticky lg:top-24">
              <Card className="p-6">
                <h2 className="font-heading text-foreground text-base font-semibold">
                  Direct contact
                </h2>
                <ul className="mt-4 space-y-3 text-sm">
                  <li>
                    <a
                      href={profile.emailHref}
                      className="group text-muted hover:text-foreground flex items-start gap-3"
                    >
                      <Mail
                        className="text-accent mt-0.5 h-4 w-4"
                        aria-hidden="true"
                      />
                      <span>
                        <span className="text-faint block text-xs">Email</span>
                        {profile.email}
                      </span>
                    </a>
                  </li>
                  <li>
                    <a
                      href={profile.phoneHref}
                      className="group text-muted hover:text-foreground flex items-start gap-3"
                    >
                      <Phone
                        className="text-accent mt-0.5 h-4 w-4"
                        aria-hidden="true"
                      />
                      <span>
                        <span className="text-faint block text-xs">Phone</span>
                        {profile.phone}
                      </span>
                    </a>
                  </li>
                  <li className="text-muted flex items-start gap-3">
                    <MapPin
                      className="text-accent mt-0.5 h-4 w-4"
                      aria-hidden="true"
                    />
                    <span>
                      <span className="text-faint block text-xs">Location</span>
                      {profile.location}
                    </span>
                  </li>
                </ul>
                <div className="border-border mt-5 border-t pt-4">
                  <p className="text-faint mb-2 text-xs">Elsewhere</p>
                  <SocialLinks size="sm" includeEmail={false} />
                </div>
              </Card>
            </div>
          </aside>
        </div>
      </Container>
    </>
  );
}
