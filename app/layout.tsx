import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GoogleTagManager } from "@next/third-parties/google";
import { GTM_ID } from "@/app/lib/track";
import { FthProvider } from "@/app/lib/fth";
import "./globals.css";

// Self-hosted (from @fontsource-variable) so builds don't depend on fetching Google Fonts.
const display = localFont({ src: "../node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2", weight: "100 900", variable: "--font-display", display: "swap" });
const ui = localFont({ src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", weight: "100 900", variable: "--font-ui", display: "swap" });
const mono = localFont({ src: "../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2", weight: "100 800", variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "FreeTaxHistory — Your confidential IRS tax report", template: "%s · FreeTaxHistory" },
  description:
    "See every year the IRS has on file — filed, unfiled and substitute returns — your exact balance with penalties and interest, and what to do next. Free.",
  // The static prototype is shared by link only; keep it out of search results.
  ...(process.env.STATIC_EXPORT === "1" ? { robots: { index: false, follow: false } } : {}),
};

export const viewport: Viewport = { themeColor: "#060b24" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${ui.variable} ${mono.variable}`}>
      {/* Ad tracking on the live site only: not the shared prototype, not local development. */}
      {process.env.STATIC_EXPORT !== "1" && process.env.NODE_ENV === "production" ? <GoogleTagManager gtmId={GTM_ID} /> : null}
      <body>
        {/* prototype mode also mounts the demo controls; live mode talks to Resolve Core via /api/v2 */}
        <FthProvider>{children}</FthProvider>
      </body>
    </html>
  );
}
