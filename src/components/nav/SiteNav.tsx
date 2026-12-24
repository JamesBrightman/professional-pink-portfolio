"use client";

import Link from "next/link";
import { pushAnalyticsEvent } from "@/components/analytics/analytics";
import { HomeIcon } from "@/components/icons/HomeIcon";

export type SitePage = "home" | "professional" | "personal" | "about";

type SiteNavProps = {
  activePage: SitePage;
  onHomeClick?: () => void;
};

const menuItems = ["professional", "personal", "about"] as const;

function trackNavClick(navLabel: string, navTarget: string) {
  pushAnalyticsEvent("nav_click", {
    nav_label: navLabel,
    nav_target: navTarget,
    nav_location: "header",
  });
}

export function SiteNav({ activePage, onHomeClick }: SiteNavProps) {
  return (
    <header className="mb-3 text-brand">
      <nav className="flex items-center justify-between gap-3 pb-2">
        <Link
          href="/"
          aria-label="Home"
          onClick={() => {
            trackNavClick("home", "/");
            onHomeClick?.();
          }}
        >
          <HomeIcon />
        </Link>

        <div className="flex items-center gap-3 sm:gap-8 sm:pr-4">
          {menuItems.map((item) => (
            <Link
              key={item}
              href={`/${item}`}
              aria-current={activePage === item ? "page" : undefined}
              onClick={() => trackNavClick(item, `/${item}`)}
              className={`whitespace-nowrap text-sm font-medium uppercase tracking-[0.01em] underline-offset-8 decoration-2 hover:underline sm:text-3xl ${
                activePage === item ? "italic underline" : ""
              }`}
            >
              {item}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
