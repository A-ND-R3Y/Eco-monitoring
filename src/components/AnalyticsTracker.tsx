"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useReportWebVitals } from "next/web-vitals";

import { trackEvent, trackPageView } from "@/lib/analytics";

const SESSION_KEY = "analytics_session_started_at";

function getCurrentUrl(pathname: string, searchParams: URLSearchParams) {
  const query = searchParams.toString();

  return query ? `${pathname}?${query}` : pathname;
}

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const trackedLoadForPath = useRef<string | null>(null);

  useReportWebVitals((metric) => {
    trackEvent("web_vital", {
      metric_name: metric.name,
      metric_value: Math.round(metric.value),
      metric_rating: metric.rating,
      metric_delta: Math.round(metric.delta),
      page_path: pathname,
    });
  });

  useEffect(() => {
    const currentUrl = getCurrentUrl(pathname, searchParams);
    trackPageView(currentUrl);

    trackEvent("app_section_view", {
      section_name: pathname === "/" ? "home" : pathname.replace(/\//g, "_"),
      page_path: pathname,
    });
  }, [pathname, searchParams]);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY)) {
      return;
    }

    sessionStorage.setItem(SESSION_KEY, String(Date.now()));
    trackEvent("session_started", {
      page_path: pathname,
    });
  }, [pathname]);

  useEffect(() => {
    const currentPath = pathname;

    if (trackedLoadForPath.current === currentPath) {
      return;
    }

    trackedLoadForPath.current = currentPath;

    const reportLoadTime = () => {
      const navigationEntry = performance.getEntriesByType(
        "navigation"
      )[0] as PerformanceNavigationTiming | undefined;

      if (!navigationEntry) {
        return;
      }

      const loadTimeMs =
        navigationEntry.loadEventEnd > 0
          ? navigationEntry.loadEventEnd
          : navigationEntry.domComplete;

      trackEvent("page_load_time", {
        page_path: currentPath,
        load_time_ms: Math.round(loadTimeMs),
      });
    };

    if (document.readyState === "complete") {
      reportLoadTime();
      return;
    }

    window.addEventListener("load", reportLoadTime, { once: true });

    return () => {
      window.removeEventListener("load", reportLoadTime);
    };
  }, [pathname]);

  useEffect(() => {
    const reportSessionDuration = () => {
      const sessionStartedAt = sessionStorage.getItem(SESSION_KEY);

      if (!sessionStartedAt) {
        return;
      }

      const durationSeconds = Math.round(
        (Date.now() - Number(sessionStartedAt)) / 1000
      );

      trackEvent("session_duration", {
        duration_seconds: durationSeconds,
        page_path: pathname,
      });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        reportSessionDuration();
      }
    };

    window.addEventListener("pagehide", reportSessionDuration);
    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      window.removeEventListener("pagehide", reportSessionDuration);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [pathname]);

  return null;
}
