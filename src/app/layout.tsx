import "./globals.css";
import "leaflet/dist/leaflet.css";
import { Suspense } from "react";

import AnalyticsTracker from "@/components/AnalyticsTracker";
import AppErrorBoundary from "@/components/AppErrorBoundary";
import ClientErrorReporter from "@/components/ClientErrorReporter";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "Eco Monitoring System",
  description: "Environmental monitoring platform",
};

export const revalidate = 300;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uk">
      <body>
        <GoogleAnalytics />
        <ClientErrorReporter />
        <Suspense fallback={null}>
          <AnalyticsTracker />
        </Suspense>
        <Navbar />
        <main>
          <AppErrorBoundary>{children}</AppErrorBoundary>
        </main>
      </body>
    </html>
  );
}
