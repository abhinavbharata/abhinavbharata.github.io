import * as React from "react";
import { ArrowRight, Download, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { HeroScene } from "@/components/home/hero-scene";
import { siteConfig } from "@/data/site-config";
import { profile } from "@/data/profile";

const focusAreas = [
  "Data Centers",
  "Thermal Systems",
  "CFD",
  "Revit BIM",
  "Validation",
];

/**
 * Home hero. Text renders server-side for instant, indexable content; the
 * interactive 3D data-center viewport lazy-loads beside it.
 */
export function Hero() {
  return (
    <section className="border-border relative overflow-hidden border-b">
      <div
        className="bg-blueprint pointer-events-none absolute inset-0 opacity-70"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 -top-24 h-72 bg-[radial-gradient(60%_100%_at_50%_0%,var(--accent-soft),transparent)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-[78rem] px-5 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6 xl:col-span-5">
            <p className="eyebrow mb-5 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span
                className="bg-accent inline-block h-px w-6"
                aria-hidden="true"
              />
              Mechanical Engineer · Thermal Systems · CFD
            </p>
            <h1 className="font-heading text-foreground text-[2.6rem] leading-[1.02] font-bold tracking-tight sm:text-6xl">
              Abhinav
              <br />
              Bharata
            </h1>
            <p className="font-heading text-foreground/85 mt-5 text-lg leading-snug font-medium sm:text-xl">
              Mechanical engineering through design &amp; simulation.
            </p>
            <p className="text-muted mt-4 max-w-xl text-base leading-relaxed">
              {siteConfig.positioning.supporting}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button href="/projects">
                View Engineering Projects
                <ArrowRight className="h-4 w-4" />
              </Button>
              {profile.resumeAvailable && (
                <Button href={profile.resumePath} variant="secondary">
                  <Download className="h-4 w-4" />
                  Download Resume
                </Button>
              )}
              <Button href="/contact" variant="ghost">
                <Mail className="h-4 w-4" />
                Contact Me
              </Button>
            </div>
            <ul
              className="mt-7 flex flex-wrap gap-1.5"
              aria-label="Focus areas"
            >
              {focusAreas.map((f) => (
                <li
                  key={f}
                  className="border-border bg-panel text-muted rounded border px-2 py-0.5 font-mono text-[0.7rem]"
                >
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Interactive 3D engineering system */}
          <div className="lg:col-span-6 xl:col-span-7">
            <HeroScene />
          </div>
        </div>
      </div>
    </section>
  );
}
