"use client";

import ErrorFallback from "@/components/ErrorFallback";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="uk">
      <body>
        <div style={{ padding: 32 }}>
          <ErrorFallback
            title="Критична помилка застосунку"
            description="Інтерфейс тимчасово недоступний. Спробуйте перезавантажити сторінку."
            onRetry={reset}
          />
        </div>
      </body>
    </html>
  );
}
