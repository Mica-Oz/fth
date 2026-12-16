import type { Metadata } from "next";
import StartFlow from "./StartFlow";

export const metadata: Metadata = { title: "Authorize your report — Form 8821" };

export default function StartPage() {
  return <StartFlow />;
}
