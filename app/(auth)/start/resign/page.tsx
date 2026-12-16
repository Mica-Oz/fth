import type { Metadata } from "next";
import Resign from "./Resign";

export const metadata: Metadata = { title: "Re-sign your Form 8821" };

export default function ResignPage() {
  return <Resign />;
}
