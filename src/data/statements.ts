import { statement1 } from "./statement1";
import { statement2 } from "./statement2";
import type { Row } from "./types";

export type StatementId = 1 | 2;

export const statements: Record<
  StatementId,
  { rows: Row[]; file: string; pages: number; range: string; opening: string; closing: string; size: string }
> = {
  1: {
    rows: statement1,
    file: "GTBank_Statement_Sep-Nov_2026.pdf",
    pages: 6,
    range: "1 Sep – 30 Nov 2026",
    opening: "1 Sep 2026",
    closing: "30 Nov 2026",
    size: "412 KB",
  },
  2: {
    rows: statement2,
    file: "GTBank_Statement_Dec-Jan_2027.pdf",
    pages: 4,
    range: "1 Dec 2026 – 31 Jan 2027",
    opening: "1 Dec 2026",
    closing: "31 Jan 2027",
    size: "296 KB",
  },
};
