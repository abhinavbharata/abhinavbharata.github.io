import type { Metadata, Viewport } from "next";
import { Inter, Manrope, IBM_Plex_Mono } from "next/font/google";

import "./globals.css";
import { siteConfig } from "@/data/site-config";
import { profile } from "@/data/profile";
import { themeInitScript } from "@/lib/theme-script";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { JsonLd } from "@/components/ui/json-ld";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | Mechanical Engineer · Data Center · Thermal · CFD`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  keywords: [
    "data center mechanical engineer",
    "thermal engineer",
    "CFD engineer",
    "Revit BIM engineer",
    "data center cooling engineer",
    "mission-critical infrastructure engineer",
    "OpenFOAM automation",
    "engineering AI",
    "mechanical product design",
    "power-module thermal validation",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    images: ["/portfolio-preview.png"],
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} | Mechanical Engineer · Data Center · Thermal · CFD`,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    images: ["/portfolio-preview.png"],
    title: `${siteConfig.name} | Mechanical Engineer · Data Center · Thermal · CFD`,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0e13" },
    { media: "(prefers-color-scheme: light)", color: "#f6f7f9" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.primaryTitle,
    description: siteConfig.description,
    url: siteConfig.url,
    email: profile.email,
    telephone: profile.phone,
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location,
      addressCountry: "US",
    },
    alumniOf: [
      {
        "@type": "CollegeOrUniversity",
        name: "University of Maryland, Baltimore County",
      },
    ],
    knowsAbout: [
      "Data center infrastructure",
      "Thermal engineering",
      "CFD",
      "OpenFOAM",
      "Revit BIM",
      "Liquid cooling",
      "Engineering automation",
    ],
    sameAs: [profile.linkedinUrl, profile.githubUrl].filter(
      Boolean,
    ) as string[],
  };

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${inter.variable} ${manrope.variable} ${plexMono.variable} h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript() }} />
      </head>
      <body className="bg-background text-foreground min-h-full font-sans antialiased">
        <JsonLd data={personJsonLd} />
        <a
          href="#main"
          className="focus:bg-accent focus:text-accent-contrast sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
        >
          Skip to content
        </a>
        <ThemeProvider>
          <div className="flex min-h-full flex-col">
            <SiteHeader />
            <main id="main" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
