"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { pushAnalyticsEvent } from "@/components/analytics/analytics";

export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    pushAnalyticsEvent("page_view", {
      page_path: `${pathname}${window.location.search}`,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname]);

  return null;
}
