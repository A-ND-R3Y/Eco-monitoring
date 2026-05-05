"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

import ErrorFallback from "@/components/ErrorFallback";
import { reportClientError } from "@/lib/client-errors";
import { trackEvent } from "@/lib/analytics";

interface AppErrorBoundaryProps {
  children: ReactNode;
  fallbackDescription?: string;
  fallbackTitle?: string;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

export default class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  public state: AppErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    trackEvent("ui_error_boundary_triggered", {
      error_name: error.name,
      page_path:
        typeof window !== "undefined"
          ? window.location.pathname
          : "unknown",
    });

    reportClientError({
      boundary: "AppErrorBoundary",
      componentStack:
        errorInfo.componentStack ?? undefined,
      message: error.message,
      name: error.name,
      stack: error.stack,
      url:
        typeof window !== "undefined"
          ? window.location.href
          : "unknown",
    });
  }

  private handleRetry = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          title={
            this.props.fallbackTitle ??
            "Не вдалося відобразити цю частину сторінки"
          }
          description={
            this.props.fallbackDescription ??
            "Ми вже зафіксували помилку. Оновіть сторінку або повторіть спробу трохи пізніше."
          }
          onRetry={this.handleRetry}
        />
      );
    }

    return this.props.children;
  }
}
