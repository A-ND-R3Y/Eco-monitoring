"use client";

import { useEffect } from "react";

import { reportClientError } from "@/lib/client-errors";
import { trackEvent } from "@/lib/analytics";

export default function ClientErrorReporter() {
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      trackEvent("client_runtime_error", {
        page_path: window.location.pathname,
      });

      reportClientError({
        message: event.message,
        name: event.error?.name,
        stack: event.error?.stack,
        url: window.location.href,
      });
    };

    const handleUnhandledRejection = (
      event: PromiseRejectionEvent
    ) => {
      const reason =
        event.reason instanceof Error
          ? event.reason
          : new Error(String(event.reason));

      trackEvent("client_unhandled_rejection", {
        page_path: window.location.pathname,
      });

      reportClientError({
        message: reason.message,
        name: reason.name,
        stack: reason.stack,
        url: window.location.href,
      });
    };

    window.addEventListener("error", handleError);
    window.addEventListener(
      "unhandledrejection",
      handleUnhandledRejection
    );

    return () => {
      window.removeEventListener("error", handleError);
      window.removeEventListener(
        "unhandledrejection",
        handleUnhandledRejection
      );
    };
  }, []);

  return null;
}
