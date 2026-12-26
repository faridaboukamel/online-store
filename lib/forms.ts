export type FormState = {
  ok?: string;
  error?: string;
  fieldErrors?: Record<string, string | undefined>;
  /** What the person typed, so a failed form is not emptied. */
  values?: Record<string, string>;
};

export const EMIRATES = [
  "Abu Dhabi",
  "Ajman",
  "Dubai",
  "Fujairah",
  "Ras Al Khaimah",
  "Sharjah",
  "Umm Al Quwain",
] as const;
