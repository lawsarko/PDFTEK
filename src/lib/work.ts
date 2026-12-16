/** Answers to "What do you do?" (sign-up and workbench Home). Tailors Home's quick starts. */
export const WORK_KINDS = ["landlord", "freelancer", "accountant", "small-business", "other"] as const;
export type WorkKind = (typeof WORK_KINDS)[number];

export const WORK_OPTIONS: { key: WorkKind; icon: string; label: string }[] = [
  { key: "landlord", icon: "🏠", label: "Landlord or property manager" },
  { key: "freelancer", icon: "✏️", label: "Freelancer" },
  { key: "accountant", icon: "📊", label: "Accountant or bookkeeper" },
  { key: "small-business", icon: "🏢", label: "Small business" },
  { key: "other", icon: "✨", label: "Something else" },
];
