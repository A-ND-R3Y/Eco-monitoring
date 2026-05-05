"use client";

import { useEffect } from "react";

import ErrorFallback from "@/components/ErrorFallback";
import { reportClientError } from "@/lib/client-errors";
import { trackEvent } from "@/lib/analytics";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    trackEvent("route_error", {
      page_path:
        typeof window !== "undefined"
          ? window.location.pathname
          : "unknown",
    });

    reportClientError({
      errorDigest: error.digest,
      message: error.message,
      name: error.name,
      stack: error.stack,
      url:
        typeof window !== "undefined"
          ? window.location.href
          : "unknown",
    });
  }, [error]);

  return (
    <ErrorFallback
      title="Сталася помилка під час завантаження сторінки"
      description="Ми зберегли інформацію про збій. Спробуйте повторити дію або поверніться пізніше."
      onRetry={reset}
    />
  );
}
