"use client";

interface ErrorFallbackProps {
  actionLabel?: string;
  description: string;
  onRetry?: () => void;
  title: string;
}

export default function ErrorFallback({
  actionLabel = "Спробувати ще раз",
  description,
  onRetry,
  title,
}: ErrorFallbackProps) {
  return (
    <div
      style={{
        border: "1px solid #fecaca",
        borderRadius: 12,
        backgroundColor: "#fef2f2",
        color: "#7f1d1d",
        padding: 24,
        margin: "24px 0",
      }}
    >
      <h2 style={{ marginTop: 0 }}>{title}</h2>
      <p>{description}</p>

      {onRetry ? (
        <button onClick={onRetry}>{actionLabel}</button>
      ) : null}
    </div>
  );
}
