/**
 * Prototype sample data — one consistent case used across every screen.
 * Nothing here is a real client. When the prototype is wired to Logics,
 * these shapes are what the API layer should return.
 */

export type YearStatus = "F" | "B" | "S" | "U"; // filed · balance due · substitute for return · unfiled

export interface TaxYear {
  year: number;
  status: YearStatus;
  label: string;
  tax: number;
  penalties: number;
  interest: number;
  assessed?: string; // ISO date the balance was assessed
  csed?: string; // ISO collection statute expiration date
  note?: string;
}

export const STATUS_LABEL: Record<YearStatus, string> = {
  F: "Filed",
  B: "Balance due",
  S: "Substitute return",
  U: "Unfiled",
};

export const STATUS_CHIP: Record<YearStatus, string> = {
  F: "chip-filed",
  B: "chip-balance",
  S: "chip-sfr",
  U: "chip-unfiled",
};

export const taxpayer = {
  firstName: "Dana",
  lastName: "Whitfield",
  fullName: "Dana Whitfield",
  initials: "DW",
  email: "dana.whitfield@example.com",
  phone: "(512) 555-0148",
  phoneMasked: "(•••) •••-0148",
  ssnLast4: "6721",
  address: "4108 Larkspur Lane, Austin, TX 78745",
  caseId: "FTH-26-04817",
  filingStatus: "Single",
};

export const years: TaxYear[] = [
  { year: 2015, status: "F", label: "Filed", tax: 0, penalties: 0, interest: 0 },
  { year: 2016, status: "F", label: "Filed", tax: 0, penalties: 0, interest: 0 },
  { year: 2017, status: "F", label: "Filed", tax: 0, penalties: 0, interest: 0 },
  {
    year: 2018, status: "S", label: "Substitute return", tax: 8600, penalties: 2300, interest: 1285,
    assessed: "2021-06-14", csed: "2031-06-14",
    note: "You didn't file, so the IRS filed a return for you using only W-2 and 1099 income — no deductions or credits.",
  },
  {
    year: 2019, status: "B", label: "Balance due", tax: 4200, penalties: 1050, interest: 628.05,
    assessed: "2020-07-27", csed: "2030-07-27",
    note: "Filed late with an unpaid balance.",
  },
  { year: 2020, status: "F", label: "Filed", tax: 0, penalties: 0, interest: 0 },
  {
    year: 2021, status: "B", label: "Balance due", tax: 7062.4, penalties: 1565.33, interest: 789.34,
    assessed: "2022-05-30", csed: "2032-05-30",
    note: "Filed on time, balance not paid.",
  },
  { year: 2022, status: "U", label: "Unfiled", tax: 0, penalties: 0, interest: 0, note: "No return on file. The IRS may file one for you." },
  { year: 2023, status: "U", label: "Unfiled", tax: 0, penalties: 0, interest: 0, note: "No return on file." },
  { year: 2024, status: "F", label: "Filed", tax: 0, penalties: 0, interest: 0 },
];

export const yearBalance = (y: TaxYear) => y.tax + y.penalties + y.interest;

export const totals = {
  tax: 19862.4,
  penalties: 4915.33,
  interest: 2702.39,
  balance: 27480.12,
  unfiledYears: [2022, 2023],
  balanceYears: [2018, 2019, 2021],
  earliestCsed: "2030-07-27",
  dailyInterest: 6.1,
  lastNotice: { code: "CP504", title: "Notice of intent to levy", date: "2026-10-02" },
  compliance: "Not compliant",
  risk: "Elevated",
};

/**
 * The two paid products. Each is a one-time payment followed by booking a strategy call:
 * - expedite ($89): offered right after the 8821 to people who report owing $10,000+
 *   (they may already be in active collection) — request a temporary collections hold
 *   and get a strategy call with a tax specialist, before transcripts arrive.
 * - unlock ($89, the same price): offered on the dashboard once transcripts are in, to anyone who hasn't paid —
 *   unlock the full report (the only way to see or download it) and a strategy call.
 * Copy must not promise outcomes: a hold is requested, not guaranteed.
 */
export const OFFER = {
  expedite: {
    price: 89,
    priceLabel: "$89",
    name: "Expedited review",
    headline: "You may already be in active collection",
    includes: [
      "Temporary collections hold requested with the IRS",
      "30-minute strategy call with a tax specialist",
      "Your full Tax History Report",
    ],
  },
  unlock: {
    price: 89,
    priceLabel: "$89",
    name: "Full report + strategy call",
    headline: "Unlock your full report",
    includes: [
      "Every year in detail: tax, penalties, interest and collection deadlines",
      "Notices on file and what each one means",
      "Your options and what you're likely eligible for",
      "A strategy call with a tax specialist",
    ],
  },
  /** Fine print for the unlock purchase (no hold involved). */
  unlockFine: "One-time payment. Tax resolution services are provided by Legal Tax Defense.",
  fine:
    "One-time payment. A temporary collections hold is requested on your behalf; the IRS decides whether to grant it and for how long. Tax resolution services are provided by Legal Tax Defense.",
};

/** Owed ranges from the /start financial snapshot that trigger the expedite offer. */
export const owesTenKOrMore = (range: string | null | undefined) => !!range && range !== "lt10" && range !== "unsure";

/** @deprecated Financing is out of scope for launch. Kept only so old imports compile; do not render. */
export const financing = {
  monthly: 412,
  months: 24,
  copy: "$412/mo for 24 months. Representative example. Financing is provided by our lending partner and subject to approval. FreeTaxHistory is not a lender.",
};

export const resolutionOptions = [
  {
    id: "ia",
    name: "Installment agreement",
    summary: "Pay the balance over time in monthly payments. Stops most collection action once approved.",
    eligibility: "Likely eligible",
    tone: "chip-mint",
    detail: "Balances under $50,000 qualify for a streamlined agreement with minimal paperwork. Estimated from about $382/mo over 72 months.",
  },
  {
    id: "fta",
    name: "First-time penalty abatement",
    summary: "Ask the IRS to remove failure-to-file and failure-to-pay penalties for one year with a clean history.",
    eligibility: "Possibly eligible",
    tone: "chip-filed",
    detail: "Could remove up to $1,050.00 in penalties on tax year 2019 if prior three years were compliant.",
  },
  {
    id: "oic",
    name: "Offer in Compromise",
    summary: "Settle for less than you owe when you can't reasonably pay the full amount.",
    eligibility: "Needs review",
    tone: "chip-amber",
    detail: "Depends on income, expenses and assets. A specialist reviews your financial snapshot before recommending.",
  },
  {
    id: "cnc",
    name: "Currently Not Collectible",
    summary: "Pause collection while you can't pay basic living expenses.",
    eligibility: "Unlikely",
    tone: "chip-neutral",
    detail: "Your reported income is above the IRS allowable expense standard for your household size.",
  },
];

/** Request lifecycle — maps to Logics StatusIDs in app/utilities/statusData. */
export type Stage = "authorize" | "received" | "sent" | "transcripts" | "ready" | "resign";

export const stages: { id: Exclude<Stage, "authorize" | "resign">; title: string; detail: string; date: string; statusId: number }[] = [
  { id: "received", title: "Authorization received", detail: "Your signed Form 8821 was verified.", date: "Dec 2", statusId: 184 },
  { id: "sent", title: "Request sent to IRS", detail: "Faxed to the IRS Central Authorization File.", date: "Dec 3", statusId: 184 },
  { id: "transcripts", title: "Transcripts received", detail: "We pull account and wage transcripts for 2015–2024.", date: "Est. Dec 8", statusId: 187 },
  { id: "ready", title: "Report ready", detail: "An enrolled agent reviews it, then it's yours.", date: "Est. Dec 10", statusId: 204 },
];

export const specialist = { name: "James Grant", title: "Sr. Compliance Director", initials: "JG", phone: "(888) 555-0142" };

export const activity = [
  { when: "Dec 3, 2:14 PM", text: "Form 8821 faxed to the IRS. Confirmation 77-0391-2246." },
  { when: "Dec 3, 9:02 AM", text: "James Grant, Sr. Compliance Director, was assigned to your case." },
  { when: "Dec 2, 6:41 PM", text: "Form 8821 signed and verified." },
  { when: "Dec 2, 6:30 PM", text: "Account created and phone verified." },
];

export const documents = [
  { name: "Form 8821 — Tax Information Authorization", date: "Dec 2, 2026", size: "182 KB", kind: "Signed" },
  { name: "Fax confirmation — IRS CAF Unit", date: "Dec 3, 2026", size: "41 KB", kind: "Receipt" },
  { name: "Tax History Report 2015–2024", date: "Dec 10, 2026", size: "1.2 MB", kind: "Report" },
];

/* ---------- formatting ---------- */
export const usd = (n: number, opts: { cents?: boolean } = {}) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: opts.cents === false ? 0 : 2,
    maximumFractionDigits: opts.cents === false ? 0 : 2,
  });

/** "$27,480.12" → { dollars: "27,480", cents: "12" } for the big figure treatment */
export const splitMoney = (n: number) => {
  const [d, c] = n.toFixed(2).split(".");
  return { dollars: Number(d).toLocaleString("en-US"), cents: c };
};

export const fmtDate = (iso: string, style: "short" | "long" = "long") =>
  new Date(iso + "T12:00:00").toLocaleDateString("en-US", {
    month: style === "short" ? "short" : "long",
    day: "numeric",
    year: "numeric",
  });
