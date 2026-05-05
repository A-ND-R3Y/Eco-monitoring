import pino, { type Logger } from "pino";

const LOG_LEVEL =
  process.env.LOG_LEVEL ??
  (process.env.NODE_ENV === "development" ? "debug" : "info");

export interface ClientInfo {
  ip: string | null;
  referer: string | null;
  userAgent: string | null;
}

export const logger = pino({
  level: LOG_LEVEL,
  messageKey: "message",
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    bindings(bindings) {
      return {
        pid: bindings.pid,
        hostname: bindings.hostname,
        service: "eco-monitoring-api",
        environment: process.env.NODE_ENV ?? "development",
      };
    },
    level(label) {
      return { level: label };
    },
  },
});

export function getRequestLogger(requestId: string): Logger {
  return logger.child({
    requestId,
    scope: "api",
  });
}

export function getClientInfo(request: Request): ClientInfo {
  return {
    ip:
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      request.headers.get("x-real-ip") ??
      null,
    referer: request.headers.get("referer"),
    userAgent: request.headers.get("user-agent"),
  };
}
