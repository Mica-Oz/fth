/**
 * Turns card details into a one-time token in the browser with Authorize.net's Accept.js, so the
 * card number goes straight to Authorize.net and never touches our servers. The script must be
 * loaded from Authorize.net's own host (they forbid bundling it).
 */
export interface CardInput {
  name: string;
  number: string;
  /** MM/YY */
  exp: string;
  cvc: string;
  zip: string;
}
export interface CardConfig {
  provider: string;
  environment: "production" | "sandbox";
  apiLoginId: string;
  clientKey: string;
}
export type CardToken = { ok: true; descriptor: string; value: string } | { ok: false; error: string };

interface AcceptResponse {
  messages: { resultCode: "Ok" | "Error"; message: Array<{ code: string; text: string }> };
  opaqueData?: { dataDescriptor: string; dataValue: string };
}
interface AcceptJs {
  dispatchData(data: unknown, cb: (r: AcceptResponse) => void): void;
}

const SRC = { production: "https://js.authorize.net/v1/Accept.js", sandbox: "https://jstest.authorize.net/v1/Accept.js" } as const;
let loading: Promise<AcceptJs> | null = null;

function loadAccept(env: CardConfig["environment"]): Promise<AcceptJs> {
  const w = window as unknown as { Accept?: AcceptJs };
  if (w.Accept) return Promise.resolve(w.Accept);
  loading ??= new Promise<AcceptJs>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SRC[env];
    s.charset = "utf-8";
    s.onload = () => (w.Accept ? resolve(w.Accept) : reject(new Error("accept unavailable")));
    s.onerror = () => reject(new Error("accept blocked"));
    document.head.appendChild(s);
  }).catch((e) => {
    loading = null;
    throw e;
  });
  return loading;
}

/** Accept.js error codes → what to tell the customer. */
function message(code: string): string {
  if (code === "E_WC_05") return "That card number doesn't look right. Check the digits.";
  if (code === "E_WC_06" || code === "E_WC_07" || code === "E_WC_08") return "Check the expiry date. The card must not be expired.";
  if (code === "E_WC_15") return "Check the security code on your card.";
  if (code === "E_WC_16") return "Check the billing ZIP code.";
  if (code === "E_WC_17") return "Check the name on the card.";
  return `We couldn't read your card securely. You have not been charged. Please try again.${code ? ` (${code})` : ""}`;
}

export async function cardToken(cfg: CardConfig, card: CardInput): Promise<CardToken> {
  const [month, year] = card.exp.split("/");
  let accept: AcceptJs;
  try {
    accept = await loadAccept(cfg.environment);
  } catch {
    return { ok: false, error: "The secure payment form couldn't load. Turn off any ad or script blocker for this page and try again." };
  }
  const data = {
    authData: { clientKey: cfg.clientKey, apiLoginID: cfg.apiLoginId },
    cardData: { cardNumber: card.number.replace(/\D/g, ""), month, year, cardCode: card.cvc, zip: card.zip, fullName: card.name.trim().slice(0, 64) },
  };
  const once = () =>
    new Promise<AcceptResponse | null>((resolve) => {
      const timer = window.setTimeout(() => resolve(null), 20000);
      try {
        accept.dispatchData(data, (r) => {
          window.clearTimeout(timer);
          resolve(r);
        });
      } catch {
        window.clearTimeout(timer);
        resolve(null);
      }
    });
  // Accept.js answers E_WC_03 ("not loaded correctly") until its second file, AcceptCore.js, has
  // arrived and replaced dispatchData. Give it a few seconds before giving up.
  for (let attempt = 0; ; attempt++) {
    const r = await once();
    if (!r) return { ok: false, error: "The payment form took too long. You have not been charged. Please try again." };
    if (r.messages.resultCode === "Ok" && r.opaqueData) return { ok: true, descriptor: r.opaqueData.dataDescriptor, value: r.opaqueData.dataValue };
    const code = r.messages.message[0]?.code ?? "";
    if (code === "E_WC_03" && attempt < 20) {
      await new Promise((res) => window.setTimeout(res, 300));
      continue;
    }
    return { ok: false, error: message(code) };
  }
}

/** Start loading the payment partner's script early, so it is ready by the time the form is submitted. */
export function preloadCard(env: CardConfig["environment"] = "production") {
  if (typeof window !== "undefined") void loadAccept(env).catch(() => {});
}
