"use client";

interface ClientErrorPayload {
  boundary?: string;
  componentStack?: string;
  errorDigest?: string;
  message: string;
  name?: string;
  stack?: string;
  url: string;
}

export function reportClientError(
  payload: ClientErrorPayload
) {
  const body = JSON.stringify(payload);

  if (typeof navigator !== "undefined" && "sendBeacon" in navigator) {
    const blob = new Blob([body], {
      type: "application/json",
    });

    navigator.sendBeacon("/api/errors", blob);
    return;
  }

  void fetch("/api/errors", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body,
    keepalive: true,
  });
}
