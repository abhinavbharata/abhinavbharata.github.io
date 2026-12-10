import Link from "next/link";
import { Mail, MapPin } from "lucide-react";

import { footerNav } from "@/data/navigation";
import { profile } from "@/data/profile";
import { asset } from "@/lib/paths";
import { Container } from "@/components/ui/container";
import { SocialLinks } from "@/components/layout/social-links";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-border bg-panel/60 mt-auto border-t">
      <Container wide className="py-12">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Identity */}
          <div className="md:col-span-5">
            <p className="font-heading text-foreground text-base font-semibold">
              {profile.name}
            </p>
            <p className="text-muted mt-1 text-sm">{profile.primaryTitle}</p>
            <p className="text-faint mt-1 font-mono text-xs">
              {profile.extendedTitle}
            </p>

            <ul className="text-muted mt-5 space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Mail className="text-accent h-4 w-4" aria-hidden="true" />
                <a href={profile.emailHref} className="hover:text-foreground">
                  {profile.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="text-accent h-4 w-4" aria-hidden="true" />
                <span>{profile.location}</span>
              </li>
            </ul>

            <SocialLinks className="mt-5" size="sm" includeEmail={false} />
          </div>

          {/* Navigation */}
          <nav aria-label="Footer" className="md:col-span-4">
            <p className="eyebrow">Navigate</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {footerNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-muted hover:text-foreground transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Resume */}
          <div className="md:col-span-3">
            <p className="eyebrow">Resume</p>
            {profile.resumeAvailable ? (
              <a
                href={asset(profile.resumePath)}
                download
                className="border-border bg-surface text-foreground hover:border-border-strong mt-3 inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors"
              >
                Download PDF
              </a>
            ) : (
              <Link className="text-accent" href="/resume">
                Digital résumé
              </Link>
            )}
            <p className="text-faint mt-4 text-xs leading-relaxed">
              Certain project details are generalized or omitted to protect
              confidential client and employer information.
            </p>
          </div>
        </div>

        <div className="border-border text-faint mt-10 flex flex-col gap-2 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {profile.name}. All rights reserved.
          </p>
          <p className="font-mono">
            Designed around engineering clarity, performance, and precision.
          </p>
        </div>
      </Container>
    </footer>
  );
}
