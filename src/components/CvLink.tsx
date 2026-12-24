"use client";

import { pushAnalyticsEvent } from "@/components/analytics/analytics";
import { withBasePath } from "@/lib/publicPath";

export function CvLink({ location }: { location: string }) {
  return (
    <a
      href={withBasePath("/cv.pdf")}
      download="Brooke-CV.pdf"
      onClick={() => pushAnalyticsEvent("cv_download", { location })}
      className="inline-block whitespace-nowrap rounded-full border-2 border-brand bg-white px-5 py-2 text-sm font-semibold uppercase text-brand transition hover:bg-brand hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
    >
      Download CV
    </a>
  );
}
