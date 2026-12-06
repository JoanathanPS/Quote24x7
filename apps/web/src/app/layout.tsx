import type { Metadata, Viewport } from "next";
import { Caveat, Courier_Prime, Fraunces, Source_Sans_3 } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";

import { Shell } from "@/components/layout/shell";
import { Providers } from "./providers";
import "./globals.css";

// Printed-invoice type: Source Sans for reading, Fraunces for headings and totals,
// Courier Prime for reference numbers like a receipt, Caveat for the signed wordmark.
const sans = Source_Sans_3({ subsets: ["latin"], variable: "--font-sans-body", display: "swap" });
const serif = Fraunces({ subsets: ["latin"], variable: "--font-serif", display: "swap", axes: ["opsz"] });
const typewriter = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-typewriter", display: "swap" });
const script = Caveat({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-script-face", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Quote24x7 Console",
    template: "%s | Quote24x7",
  },
  description:
    "Operational console for Quote24x7, an independent Site24x7 email-to-quotation application. Not an official Zoho or Site24x7 product.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1f4ef" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1512" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${sans.variable} ${serif.variable} ${typewriter.variable} ${script.variable} font-sans antialiased`}
      >
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
        <Analytics />
      </body>
    </html>
  );
}
