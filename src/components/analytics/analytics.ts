type AnalyticsParams = Record<string, string>;

declare global {
  interface Window {
    dataLayer?: AnalyticsParams[];
  }
}

export const gtmId = process.env.NEXT_PUBLIC_GTM_ID;

export function pushAnalyticsEvent(event: string, params: AnalyticsParams) {
  if (gtmId) {
    window.dataLayer ??= [];
    window.dataLayer.push({ event, ...params });
  }
}
