import type { Metadata } from "next";
import AppShell from "./_components/AppShell";

export const metadata: Metadata = {
  title: "Your dashboard",
  robots: { index: false },
};

/**
 * Signed-in client app. Live mode: middleware.ts sends visitors without a session
 * cookie to /login, and AppShell does the same if the session has expired. The
 * prototype renders for everyone (with a guest banner) so it can be demoed.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
