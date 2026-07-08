import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { BackgroundProvider } from "../src/components/BackgroundProvider";
import { Analytics } from '@vercel/analytics/next';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | Box Breathing Visualizer",
    default: "Box Breathing Visualizer — Free 4-4-4-4 Breathing Tool",
  },
  description:
    "A minimal, free visual guide for the 4-4-4-4 box breathing technique used by Navy SEALs. Reduce stress, improve focus, and regulate your nervous system in minutes.",
  keywords: [
    "box breathing",
    "4-4-4-4 breathing",
    "breathing exercise",
    "stress relief",
    "focus",
    "mindfulness",
    "Navy SEAL breathing",
  ],
  openGraph: {
    title: "Box Breathing Visualizer — Free 4-4-4-4 Breathing Tool",
    description:
      "A minimal, free visual guide for the 4-4-4-4 box breathing technique used by Navy SEALs. Reduce stress, improve focus, and regulate your nervous system in minutes.",
    siteName: "Box Breathing Visualizer",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Box Breathing Visualizer — Free 4-4-4-4 Breathing Tool",
    description:
      "A minimal, free visual guide for the 4-4-4-4 box breathing technique used by Navy SEALs.",
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "GpcTY1DerkTn-fRlbNbAqUzLQm17vPxfGQMEk6IN924",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <BackgroundProvider>{children}</BackgroundProvider>
        <Analytics />
      </body>
    </html>
  );
}
