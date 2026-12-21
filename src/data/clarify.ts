import { statement1 } from "./statement1";
import type { Row } from "./types";

export type Tone = "pending" | "info" | "success" | "warning" | "neutral";

export type Question = {
  id: string;
  initials: string;
  tone: Tone;
  who: string;
  /** Short name used in "Remember X for next time" */
  short: string;
  pattern: string;
  total: number;
  /** Total as shown (e.g. "₦300,000") — Emeka counts in + out */
  lines: Row[];
  kind: "label" | "passon";
  ask: string;
  options: string[];
  /** Suggested answer + the visible reason */
  guess?: { option: string; reason: string };
  remember: boolean;
  effect: string;
  /** Amount this question settles in the ₦700,500 "unclear" total */
  settles: number;
  /** Label shown in the summary once answered */
  doneTag: (a: string) => string;
  doneMeta: string;
};

const rows = (re: RegExp) => statement1.filter((r) => re.test(r.narration));

const labelOptions = ["Rent", "Family support", "Savings/Thrift", "Side hustle", "Something else…"];

export const questions: Question[] = [
  {
    id: "chidi",
    initials: "CE",
    tone: "pending",
    who: "Chidi Eze Nwankwo",
    short: "Chidi",
    pattern: "₦45,000 on the 3rd · every month",
    total: 135000,
    lines: rows(/CHIDI EZE NWANKWO/),
    kind: "label",
    ask: "What is this money for?",
    options: labelOptions,
    remember: true,
    effect: "One tap labels all 3 payments and moves ₦135,000 out of Unclear.",
    settles: 135000,
    doneTag: (a) => a,
    doneMeta: "3 payments · ₦135,000",
  },
  {
    id: "bolanle",
    initials: "BI",
    tone: "info",
    who: "Bolanle Idowu",
    short: "Bolanle",
    pattern: "₦10,000 every week · 12 times",
    total: 120000,
    lines: rows(/BOLANLE IDOWU/),
    kind: "label",
    ask: "What is this money for?",
    options: labelOptions,
    remember: true,
    effect: "One tap labels all 12 payments and moves ₦120,000 out of Unclear.",
    settles: 120000,
    doneTag: (a) => a,
    doneMeta: "12 payments · ₦120,000",
  },
  {
    id: "mummy",
    initials: "FA",
    tone: "success",
    who: "Folasade Adeleke",
    short: "Folasade",
    pattern: "₦30,000 monthly · “MUMMY”",
    total: 90000,
    lines: rows(/FOLASADE ADELEKE/),
    kind: "label",
    ask: "What is this money for?",
    options: ["Family support", "Rent", "Savings/Thrift", "Side hustle", "Something else…"],
    guess: {
      option: "Family support",
      reason: "Our guess: Family support. Same surname as you (Adeleke), and the note says “MUMMY”.",
    },
    remember: true,
    effect: "One tap labels all 3 payments and moves ₦90,000 out of Unclear.",
    settles: 90000,
    doneTag: (a) => a,
    doneMeta: "3 payments · ₦90,000",
  },
  {
    id: "emeka",
    initials: "EO",
    tone: "warning",
    who: "Emeka Obi → Samuel Adewale",
    short: "Emeka",
    pattern: "In 14 Oct, out 15 Oct",
    total: 300000,
    lines: rows(/EMEKA CHUKWUDI OBI|SAMUEL ADEWALE/),
    kind: "passon",
    ask: "Did you just pass this money on?",
    options: ["Yes, leave both out", "No, they’re separate"],
    remember: false,
    effect: "Answering this settles ₦300,000 of money in and out.",
    settles: 300000,
    doneTag: (a) => (a.startsWith("Yes") ? "Passed on, left out" : "Kept separate"),
    doneMeta: "2 lines · ₦150,000 × 2",
  },
  {
    id: "kemi",
    initials: "KA",
    tone: "neutral",
    who: "Kemi Adeyinka, Ibukun Ola",
    short: "Kemi and Ibukun",
    pattern: "3 payments in · Sep to Nov",
    total: 55500,
    lines: rows(/KEMI ADEYINKA|IBUKUN OLA/),
    kind: "label",
    ask: "What is this money you received?",
    options: ["Side hustle income", "Paying you back", "Gift", "Something else…"],
    remember: true,
    effect: "One tap labels all 3 payments and moves ₦55,500 out of Unclear.",
    settles: 55500,
    doneTag: (a) => a,
    doneMeta: "3 payments · ₦55,500",
  },
];

export const UNCLEAR_START = 700500;
export const selfTransfers = rows(/ADELEKE TOBILOBA GRACE/);

/** Short answer shown under a done item in the rail ("→ Rent"). */
export const railAnswer = (q: Question, a: string) =>
  q.kind === "passon" ? (a.startsWith("Yes") ? "Passed on" : "Kept separate") : a.replace(" income", "");
