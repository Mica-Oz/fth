import type { Metadata } from "next";
import SignupVerify from "./SignupVerify";

export const metadata: Metadata = { title: "Verify your phone" };

export default function Page() {
  return <SignupVerify />;
}
