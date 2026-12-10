"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Download, Menu, X } from "lucide-react";

import { mainNav } from "@/data/navigation";
import { profile } from "@/data/profile";
import { cn } from "@/lib/cn";
import { asset } from "@/lib/paths";
import { Container } from "@/components/ui/container";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { SocialLinks } from "@/components/layout/social-links";

function useScrollCompact(threshold = 24) {
  const [compact, setCompact] = React.useState(false);
  React.useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return compact;
}

function useActiveItem(pathname: string) {
  return React.useMemo(() => {
    // Longest matching href wins so /projects/cfd-agent outranks /projects.
    let best: string | null = null;
    for (const item of mainNav) {
      if (item.href === "/") {
        if (pathname === "/") best = "/";
        continue;
      }
      if (pathname === item.href || pathname.startsWith(item.href + "/")) {
        if (best === null || item.href.length > best.length) {
          best = item.href;
        }
      }
    }
    return best;
  }, [pathname]);
}

export function SiteHeader() {
  const pathname = usePathname();
  const compact = useScrollCompact();
  const activeHref = useActiveItem(pathname);
  const [open, setOpen] = React.useState(false);

  // Close the mobile menu when the route changes. We adjust state during render
  // (the documented "store previous value" pattern) rather than in an effect,
  // which avoids cascading renders.
  const [prevPathname, setPrevPathname] = React.useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (open) setOpen(false);
  }

  // Lock background scroll + close on Escape while the mobile menu is open.
  React.useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const trigger = document.activeElement as HTMLElement | null;
    const controls = document.querySelectorAll<HTMLElement>(
      "#mobile-menu button, #mobile-menu a",
    );
    controls[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      const first = controls[0],
        last = controls[controls.length - 1];
      if (e.key === "Tab" && e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (
        e.key === "Tab" &&
        !e.shiftKey &&
        document.activeElement === last
      ) {
        e.preventDefault();
        first?.focus();
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      trigger?.focus();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={cn(
        "border-border/80 bg-background/85 sticky top-0 z-50 w-full border-b backdrop-blur-md transition-all duration-200",
        compact ? "py-2" : "py-3",
      )}
    >
      <Container wide>
        <div className="flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            href="/"
            className="group flex items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
            aria-label="Abhinav Bharata — home"
          >
            <span
              aria-hidden="true"
              className="border-border bg-surface text-accent grid h-9 w-9 place-items-center rounded-md border font-mono text-xs font-semibold tracking-tight"
            >
              AB
            </span>
            <span className="hidden flex-col leading-tight sm:flex">
              <span className="font-heading text-foreground text-sm font-semibold">
                Abhinav Bharata
              </span>
              <span className="text-muted font-mono text-[0.65rem] tracking-[0.14em] uppercase">
                Mechanical Engineer
              </span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-0.5 lg:flex"
          >
            {mainNav.map((item) => {
              const active = activeHref === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative rounded-md px-3 py-2 text-sm transition-colors",
                    active
                      ? "text-foreground"
                      : "text-muted hover:text-foreground",
                  )}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="bg-accent absolute inset-x-3 -bottom-px h-px"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1.5">
            <div className="hidden md:block">
              <SocialLinks size="sm" includeEmail={false} />
            </div>
            <ThemeToggle />
            {profile.resumeAvailable && (
              <a
                href={asset(profile.resumePath)}
                download
                className="bg-accent text-accent-contrast hover:bg-accent-hover hidden items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:inline-flex"
              >
                <Download className="h-4 w-4" />
                Resume
              </a>
            )}
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="border-border bg-surface text-muted hover:text-foreground inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors lg:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </Container>

      {/* Mobile menu */}
      <div
        inert={!open}
        id="mobile-menu"
        className={cn(
          "lg:hidden",
          open ? "block" : "hidden",
        )}
      >
        {/* Overlay */}
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className={cn(
            "bg-background/70 fixed inset-0 top-0 z-40 backdrop-blur-sm transition-opacity duration-200",
            open ? "opacity-100" : "opacity-0",
          )}
        />
        {/* Panel */}
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className={cn(
            "border-border bg-panel fixed inset-y-0 right-0 z-50 flex w-[88%] max-w-sm flex-col border-l shadow-2xl transition-transform duration-300 ease-out",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="border-border flex items-center justify-between border-b px-5 py-4">
            <span className="font-heading text-sm font-semibold">
              Navigation
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="border-border bg-surface text-muted hover:text-foreground inline-flex h-9 w-9 items-center justify-center rounded-md border"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav
            aria-label="Mobile"
            className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4"
          >
            {mainNav.map((item) => {
              const active = activeHref === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-md px-3 py-2.5 text-[0.95rem] transition-colors",
                    active
                      ? "bg-surface text-foreground"
                      : "text-muted hover:bg-surface hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="border-border mt-auto space-y-3 border-t px-5 py-4">
            <SocialLinks includeEmail={false} />
            {profile.resumeAvailable && (
              <a
                href={asset(profile.resumePath)}
                download
                className="bg-accent text-accent-contrast hover:bg-accent-hover inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium"
              >
                <Download className="h-4 w-4" />
                Download Resume
              </a>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
