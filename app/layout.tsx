import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight, JetBrains_Mono } from "next/font/google";
import { FthProvider } from "@/app/lib/fth";
import "./globals.css";

const display = Inter_Tight({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-display", display: "swap" });
const ui = Inter({ subsets: ["latin"], variable: "--font-ui", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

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
      <body>
        {/* prototype mode also mounts the demo controls; live mode talks to Resolve Core via /api/v2 */}
        <FthProvider>{children}</FthProvider>
      </body>
    </html>
  );
}
