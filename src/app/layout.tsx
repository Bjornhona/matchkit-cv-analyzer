import type { Metadata } from "next";
import { DM_Sans, DM_Mono } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://matchkit-cv-analyzer.vercel.app"),
  title: "MatchKit — AI CV Analyser",
  description:
    "Match your CV against any job description. Get a score, gap analysis, missing keywords and rewrite suggestions — powered by AI.",
  keywords: ["CV analyser", "resume matcher", "job application", "frontend developer", "AI tools"],
  authors: [{ name: "Åsa Eriksson", url: "https://asaeriksson.com" }],
  openGraph: {
    title: "MatchKit — AI CV Analyser",
    description: "Know your match. Get the interview.",
    // Relative — resolved against metadataBase, so the host is declared once.
    url: "/",
    siteName: "MatchKit",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${dmSans.variable} ${dmMono.variable}`}>
      <body className="bg-[#0A0A0F] antialiased">{children}</body>
    </html>
  );
}
