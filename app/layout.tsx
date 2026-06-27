import type { Metadata } from "next";
import {
  Big_Shoulders,
  Bricolage_Grotesque,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";

const display = Big_Shoulders({
  variable: "--font-bs-display",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

const body = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const mono = JetBrains_Mono({
  variable: "--font-jb-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "quickshort — local production bay",
  description:
    "Local rig for turning property photos into vertical shorts. No login, no cloud, unlimited renders.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-canvas text-ink">
        {children}
      </body>
    </html>
  );
}
