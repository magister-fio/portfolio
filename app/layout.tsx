import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Juan Paolo Ramos | Full-Stack & AI Engineer",
  description:
    "Portfolio of Juan Paolo Ramos, a full-stack and AI engineer building reliable web platforms and intelligent products.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
