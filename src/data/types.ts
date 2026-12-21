export type Row = {
  date: string;
  narration: string;
  debit: number;
  credit: number;
  balance: number;
  /** Cleaned-up name shown in the app */
  name: string;
  /** Short tag as shown in the reading feed ("Needs you" for the ones we ask about) */
  tag: string;
};
