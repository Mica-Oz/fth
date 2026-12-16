"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { specialist } from "@/app/lib/sample";
import AuthShell, { Assurances, StripLine } from "../../_components/AuthShell";
import VerifyCode from "../../_components/VerifyCode";
import { LOGIN_KEY, loadDraft, type LoginDraft } from "../../_components/format";
import s from "../../_components/auth.module.css";

export default function LoginVerify() {
  const router = useRouter();
  const [masked, setMasked] = useState<string | undefined>();
  useEffect(() => setMasked(loadDraft<LoginDraft>(LOGIN_KEY).masked), []);

  const aside = (
    <>
      <h2 className={s.asideTitle}>One more step, then you&apos;re in</h2>
      <p className={s.asideLede}>
        We confirm it&apos;s you with a code on your phone every time you sign in. It takes a few seconds and keeps your IRS records private.
      </p>
      <Assurances
        items={[
          { icon: "shieldCheck", text: "Codes expire after 10 minutes and work once." },
          { icon: "lock", text: "Sessions end automatically after an hour of inactivity." },
        ]}
      />
    </>
  );

  return (
    <AuthShell aside={aside} strip={<StripLine title="Verify it's you" note="Codes expire in 10 minutes" />}>
      <VerifyCode
        submitLabel="Verify and sign in"
        wrongNumber={
          <a href={`tel:${specialist.phone.replace(/\D/g, "")}`} className={s.linkBtn}>
            Changed your number?
          </a>
        }
        masked={masked}
        onVerified={() => router.push("/dashboard")}
      />
    </AuthShell>
  );
}
