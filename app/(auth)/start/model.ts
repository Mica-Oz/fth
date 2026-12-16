import { z } from "zod";
import type { FilingType } from "@/app/lib/proto";
import { digits, validAdultDOB } from "../_components/format";

/* ---------- shapes ---------- */
export interface Details {
  firstName: string;
  lastName: string;
  ssn: string;
  dob: string;
  street: string;
  apt: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  spouseFirst: string;
  spouseLast: string;
  spouseSsn: string;
  spouseEmail: string;
  businessName: string;
  ein: string;
  entityType: string;
  title: string;
}

export interface Finance {
  employment: string;
  income: string;
  household: string;
  home: string;
  vehicles: string;
  bank: string;
  retirement: string;
  owed: string;
  unfiled: string;
}

export const EMPTY_DETAILS: Details = {
  firstName: "", lastName: "", ssn: "", dob: "", street: "", apt: "", city: "", state: "", zip: "", phone: "",
  spouseFirst: "", spouseLast: "", spouseSsn: "", spouseEmail: "",
  businessName: "", ein: "", entityType: "", title: "",
};

export const EMPTY_FINANCE: Finance = {
  employment: "", income: "", household: "", home: "", vehicles: "", bank: "", retirement: "", owed: "", unfiled: "",
};

/** Prototype-only quick fill, consistent with the sample case (Dana Whitfield). */
export const SAMPLE_DETAILS: Details = {
  firstName: "Dana", lastName: "Whitfield", ssn: "512-44-6721", dob: "04/18/1984",
  street: "4108 Larkspur Lane", apt: "", city: "Austin", state: "TX", zip: "78745", phone: "(512) 555-0148",
  spouseFirst: "Jordan", spouseLast: "Whitfield", spouseSsn: "498-21-3307", spouseEmail: "jordan.whitfield@example.com",
  businessName: "Whitfield Design Studio LLC", ein: "84-2210937", entityType: "sole", title: "Owner",
};
export const SAMPLE_FINANCE: Finance = {
  employment: "self", income: "4-6", household: "1", home: "rent", vehicles: "1", bank: "1-5", retirement: "no", owed: "25-50", unfiled: "2",
};

/* ---------- options ---------- */
export const FILING: { id: FilingType; title: string; text: string; icon: string }[] = [
  { id: "individual", title: "Just me", text: "You file your own return — single, head of household, or married filing separately.", icon: "user" },
  { id: "joint", title: "Me and my spouse", text: "You file jointly. Your spouse signs their own form through a link we email them.", icon: "users" },
  { id: "business", title: "My business", text: "A sole proprietorship, partnership, LLC or corporation you're authorized to sign for.", icon: "building" },
];

export const ENTITY: { id: string; label: string; form: string }[] = [
  { id: "sole", label: "Sole proprietor or single-member LLC", form: "1040 Sch. C" },
  { id: "partnership", label: "Partnership or multi-member LLC", form: "1065" },
  { id: "scorp", label: "S corporation", form: "1120-S" },
  { id: "ccorp", label: "C corporation", form: "1120" },
];

export const OPTS = {
  employment: [
    ["w2", "Employed (W-2)"],
    ["self", "Self-employed"],
    ["retired", "Retired"],
    ["unemployed", "Not working"],
    ["other", "Other"],
  ],
  income: [
    ["0-2", "Under $2,000"],
    ["2-4", "$2,000–$4,000"],
    ["4-6", "$4,000–$6,000"],
    ["6-8", "$6,000–$8,000"],
    ["8-12", "$8,000–$12,000"],
    ["12+", "More than $12,000"],
  ],
  household: [
    ["1", "1"],
    ["2", "2"],
    ["3", "3"],
    ["4", "4"],
    ["5", "5"],
    ["6+", "6+"],
  ],
  home: [
    ["own", "Own"],
    ["rent", "Rent"],
    ["other", "Other"],
  ],
  vehicles: [
    ["0", "None"],
    ["1", "1"],
    ["2", "2"],
    ["3+", "3+"],
  ],
  bank: [
    ["lt1", "Under $1,000"],
    ["1-5", "$1,000–$5,000"],
    ["5-25", "$5,000–$25,000"],
    ["25+", "More than $25,000"],
  ],
  retirement: [
    ["yes", "Yes"],
    ["no", "No"],
  ],
  owed: [
    ["lt10", "Under $10,000"],
    ["10-25", "$10,000–$25,000"],
    ["25-50", "$25,000–$50,000"],
    ["50-100", "$50,000–$100,000"],
    ["100+", "More than $100,000"],
    ["unsure", "Not sure"],
  ],
  unfiled: [
    ["0", "None"],
    ["1", "1"],
    ["2", "2"],
    ["3", "3"],
    ["4+", "4+"],
    ["unsure", "Not sure"],
  ],
} as const satisfies Record<keyof Finance, readonly (readonly [string, string])[]>;

export const optLabel = (k: keyof Finance, v: string) => OPTS[k].find(([id]) => id === v)?.[1] ?? "—";

/* ---------- schemas ---------- */
const req = (msg: string) => z.string().trim().min(1, msg);
const nameRule = (label: string) => req(`${label} is required`).regex(/^[A-Za-z][A-Za-z' .-]*$/, "Use letters only, as on your tax return");
const ssnRule = (who = "Social Security number") =>
  z
    .string()
    .min(1, `${who} is required`)
    .refine((v) => digits(v).length === 9, "Enter all 9 digits")
    .refine((v) => !/^(000|666|9)/.test(digits(v)), "That isn't a valid SSN — check the first three digits");

const any = z.string().optional().or(z.literal(""));

export function detailsSchema(filing: FilingType) {
  const base = {
    firstName: nameRule("First name"),
    lastName: nameRule("Last name"),
    street: req("Street address is required"),
    apt: any,
    city: req("City is required"),
    state: req("Choose a state"),
    zip: z.string().regex(/^\d{5}(-\d{4})?$/, "Enter a 5-digit ZIP code"),
    phone: z.string().refine((v) => digits(v).length === 10, "Enter a 10-digit phone number"),
  };
  const person = {
    ssn: ssnRule(),
    dob: z.string().min(1, "Date of birth is required").refine(validAdultDOB, "Use MM/DD/YYYY — you must be 18 or older"),
  };
  if (filing === "business") {
    return z.object({
      ...base,
      businessName: req("Business name is required"),
      ein: z.string().refine((v) => digits(v).length === 9, "Enter the 9-digit EIN, like 12-3456789"),
      entityType: req("Choose the business type"),
      title: req("Your title is required"),
    });
  }
  if (filing === "joint") {
    return z.object({
      ...base,
      ...person,
      spouseFirst: nameRule("Spouse's first name"),
      spouseLast: nameRule("Spouse's last name"),
      spouseSsn: ssnRule("Spouse's SSN"),
      spouseEmail: req("Spouse's email is required").email("Enter a valid email"),
    });
  }
  return z.object({ ...base, ...person });
}

export const financeSchema = z
  .object({
    employment: req("Choose one"),
    income: req("Choose a range"),
    household: req("Choose one"),
    home: req("Choose one"),
    vehicles: req("Choose one"),
    bank: req("Choose a range"),
    retirement: req("Choose one"),
    owed: req("Choose a range — “Not sure” is fine"),
    unfiled: req("Choose one — “Not sure” is fine"),
  })
  .refine((d) => !(d.owed === "lt10" && d.unfiled === "0"), {
    path: ["owed"],
    message:
      "The free report is for people who owe $10,000 or more, or have at least one unfiled year. If you're not certain, choose “Not sure” — your report will tell you.",
  });

/* ---------- derived ---------- */
export function taxMatters(filing: FilingType, d: Partial<Details>) {
  if (filing === "business") {
    const form = ENTITY.find((e) => e.id === d.entityType)?.form ?? "By entity type";
    return [{ type: "Income", form, years: "2015–2024" }];
  }
  return [{ type: "Income", form: "1040", years: "2015–2024" }];
}

export const signerName = (d: Partial<Details>) => `${d.firstName ?? ""} ${d.lastName ?? ""}`.trim().replace(/\s+/g, " ");
