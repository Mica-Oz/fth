/**
 * Ad tracking. The Google Tag Manager container from the previous build (GTM-WLQBF98S) is loaded
 * in app/layout.tsx; it carries the Google Ads tag AW-17025063901.
 *
 * The container's four conversion tags were triggered by page URLs of the old site (/awaitauth,
 * /dashboard/action1/1, /1.5, /2), which no longer exist. So each funnel step here does two things:
 *   1. pushes a named `fth_*` event to the dataLayer (for new GTM triggers), and
 *   2. where the old site had a conversion at the same point, sends that same Google Ads
 *      conversion directly, so reporting continues without any change in GTM.
 * Never pass personal details (name, phone, email, SSN) to track().
 */
export const GTM_ID = "GTM-WLQBF98S";
const ADS_ID = "AW-17025063901";

/** Old trigger URL → conversion label, at the equivalent step of the new flow. */
const LEGACY: Partial<Record<Step, string>> = {
  signup_submitted: "rlZDCKrO5rsaEN23l7Y_", // was /awaitauth (account created, waiting to confirm)
  start_opened: "dhmUCK7ovsoaEN23l7Y_", // was /dashboard/action1/1 (taxpayer details)
  details_saved: "6RBYCIOIscoaEN23l7Y_", // was /dashboard/action1/1.5
  review_opened: "1zO9CKz1vsoaEN23l7Y_", // was /dashboard/action1/2 (the 8821 to sign)
};

export type Step = "signup_submitted" | "phone_verified" | "start_opened" | "details_saved" | "review_opened" | "form_signed" | "checkout_started" | "checkout_completed";

type DL = { dataLayer?: unknown[] };

export function track(step: Step, data: Record<string, string | number> = {}, opts: { oncePerSession?: boolean } = {}) {
  if (typeof window === "undefined") return;
  try {
    if (opts.oncePerSession) {
      const k = `fth:tracked:${step}`;
      if (window.sessionStorage.getItem(k)) return;
      window.sessionStorage.setItem(k, "1");
    }
    const w = window as unknown as DL;
    const dl = (w.dataLayer = w.dataLayer || []);
    dl.push({ event: `fth_${step}`, ...data });
    const label = LEGACY[step];
    if (label) {
      // gtag() form: the dataLayer needs an arguments object, not an array.
      const gtag = function () {
        // eslint-disable-next-line prefer-rest-params
        dl.push(arguments);
      } as unknown as (...a: unknown[]) => void;
      gtag("event", "conversion", { send_to: `${ADS_ID}/${label}` });
    }
  } catch {
    /* tracking must never break the flow */
  }
}
