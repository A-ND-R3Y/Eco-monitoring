declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";

type EventParams = Record<string, string | number | boolean | null | undefined>;

export function getAnalyticsMeasurementId() {
  return GA_MEASUREMENT_ID;
}

export function isAnalyticsEnabled() {
  return (
    typeof window !== "undefined" &&
    typeof window.gtag === "function" &&
    Boolean(GA_MEASUREMENT_ID)
  );
}

export function trackPageView(url: string) {
  if (!isAnalyticsEnabled()) {
    return;
  }

  window.gtag("event", "page_view", {
    page_path: url,
    page_location: window.location.href,
    page_title: document.title,
  });
}

export function trackEvent(
  eventName: string,
  params: EventParams = {}
) {
  if (!isAnalyticsEnabled()) {
    return;
  }

  window.gtag("event", eventName, params);
}
