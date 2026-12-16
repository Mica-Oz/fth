/** Input masks + small helpers shared by the auth and 8821 flows. */

export const digits = (v: string) => v.replace(/\D/g, "");

export function formatPhone(v: string) {
  const d = digits(v).replace(/^1(?=\d{10})/, "").slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

export function maskPhone(v: string) {
  const d = digits(v);
  return d.length >= 4 ? `(•••) •••-${d.slice(-4)}` : "(•••) •••-••••";
}

export function formatSSN(v: string) {
  const d = digits(v).slice(0, 9);
  if (d.length < 4) return d;
  if (d.length < 6) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 5)}-${d.slice(5)}`;
}

export const ssnLast4 = (v: string) => {
  const d = digits(v);
  return d.length === 9 ? `•••-••-${d.slice(5)}` : "•••-••-••••";
};

export function formatEIN(v: string) {
  const d = digits(v).slice(0, 9);
  return d.length < 3 ? d : `${d.slice(0, 2)}-${d.slice(2)}`;
}

export function formatDOB(v: string) {
  const d = digits(v).slice(0, 8);
  if (d.length < 3) return d;
  if (d.length < 5) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

/** true when MM/DD/YYYY is a real calendar date and the person is 18–110. */
export function validAdultDOB(v: string) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);
  if (!m) return false;
  const [mm, dd, yyyy] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(yyyy, mm - 1, dd);
  if (dt.getFullYear() !== yyyy || dt.getMonth() !== mm - 1 || dt.getDate() !== dd) return false;
  const age = (Date.now() - dt.getTime()) / (365.25 * 24 * 3600 * 1000);
  return age >= 18 && age < 110;
}

export const todayUS = () => {
  const t = new Date();
  return `${String(t.getMonth() + 1).padStart(2, "0")}/${String(t.getDate()).padStart(2, "0")}/${t.getFullYear()}`;
};

/* ---------- tiny session-scoped draft store (prototype only) ---------- */
export function loadDraft<T>(key: string): Partial<T> {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Partial<T>) : {};
  } catch {
    return {};
  }
}

export function saveDraft<T>(key: string, value: T) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — keep in memory */
  }
}

export const SIGNUP_KEY = "fth-proto-signup";
export const START_KEY = "fth-proto-8821";
/** Where the sign-in code went (masked), shown on /login/verify. */
export const LOGIN_KEY = "fth-login";

export interface LoginDraft {
  masked: string;
}

export interface SignupDraft {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO",
  "MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY",
];
