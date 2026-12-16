import type { Metadata } from "next";
import Expedite from "./Expedite";

export const metadata: Metadata = { title: "Expedite your case" };

export default function Page() {
  return <Expedite />;
}
