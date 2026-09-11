import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#040912",
};

export const metadata: Metadata = {
  title: "ResQAI — Autonomous Multi-Agent Emergency Response Platform",
  description:
    "Real-time AI-orchestrated multi-agent emergency triage, automated hospital capacity routing, and intelligent rapid resource dispatching when every second counts.",
  keywords: [
    "emergency response",
    "AI triage",
    "multi-agent system",
    "incident management",
    "hospital routing",
    "resource dispatch",
  ],
  authors: [{ name: "Anushka Gupta" }],
  openGraph: {
    title: "ResQAI — Autonomous Multi-Agent Emergency Response Platform",
    description:
      "Real-time AI-orchestrated multi-agent emergency triage and rapid resource dispatching.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-[#040912] text-white selection:bg-red-500/30 selection:text-red-200">
        {children}
      </body>
    </html>
  );
}
