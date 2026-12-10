import { profile } from "./profile";
import { env } from "@/lib/env";

/**
 * Global site configuration. Used for SEO metadata, structured data,
 * sitemaps, and canonical URLs.
 */
export const siteConfig = {
  name: profile.name,
  shortName: "AB",
  formalName: "Abhinav Bharata",
  primaryTitle: profile.primaryTitle,
  extendedTitle: profile.extendedTitle,
  /** Production origin. Defaults to the GitHub Pages origin. */
  url: env.siteUrl,
  description:
    "Portfolio of Abhinav Bharata, a mechanical engineer specializing in data-center infrastructure, thermal systems, CFD, Revit BIM, liquid cooling, and power-module validation.",
  locale: "en_US",
  twitterHandle: "",
  positioning: {
    central:
      "Mechanical engineer working on data-center thermal systems and infrastructure design.",
    supporting:
      "I develop mechanical components and cooling solutions for data center infrastructure and energy systems, combining CAD, engineering calculations, simulation, prototyping, and testing.",
    innovation:
      "I am currently developing cfd-agent, an AI-powered OpenFOAM assistant that transforms natural-language engineering requirements into structured, runnable CFD simulations.",
  },
} as const;
