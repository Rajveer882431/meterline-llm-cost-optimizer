import type { Metadata } from "next";
import "./globals.css";
import "./report/report.css";

export const metadata: Metadata = {
  title: "Meterline — LLM Cost Optimizer",
  description: "Find cheaper models, cache, batch and route your LLM workload without guessing.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
