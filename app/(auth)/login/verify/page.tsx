import type { Metadata } from "next";
import LoginVerify from "./LoginVerify";

export const metadata: Metadata = { title: "Verify it's you" };

export default function Page() {
  return <LoginVerify />;
}
