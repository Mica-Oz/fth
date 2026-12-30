"use client";

import { useRouter } from "next/navigation";
import AuthShell, { Assurances, StripLine, Timeline } from "../../_components/AuthShell";
import VerifyCode, { WrongNumberLink } from "../../_components/VerifyCode";
import s from "../../_components/auth.module.css";
import { track } from "@/app/lib/track";

export default function SignupVerify() {
  const router = useRouter();

  const aside = (
    <>
      <h2 className={s.asideTitle}>Two-factor from the very first screen</h2>
      <p className={s.asideLede}>
        Your report holds your Social Security number and ten years of IRS records. A code on your phone keeps it yours.
      </p>
      <div className={s.asideBlock}>
        <div className={s.asideLabel}>Your progress</div>
        <Timeline
          items={[
            { state: "done", title: "Account created", meta: "Done" },
            { state: "now", title: "Confirm your phone", detail: "Enter the 6-digit code we just texted you.", meta: "30 sec" },
            { state: "next", title: "E-sign IRS Form 8821", detail: "Read-only access to your transcripts.", meta: "3 min" },
            { state: "next", title: "Get your report", detail: "We text you when it's ready.", meta: "3–5 days" },
          ]}
        />
      </div>
      <Assurances
        items={[
          { icon: "phone", text: "We only text about your account. No marketing texts." },
          { icon: "shieldCheck", text: "Codes expire after 10 minutes and work once." },
        ]}
      />
    </>
  );

  return (
    <AuthShell aside={aside} strip={<StripLine step="Step 2 of 3" title="Confirm your phone" note="Codes expire in 10 minutes" />}>
      <VerifyCode
        wrongNumber={<WrongNumberLink href="/signup" />}
        onVerified={() => {
          track("phone_verified");
          router.push("/start");
        }}
      />
    </AuthShell>
  );
}
