import { z } from "zod";
import {
  type Amount,
  centsSchema,
  type Expense,
  type ExpenseKey,
  isCivilDate,
  type Mode,
} from "../domain/vehicle-cost";

export const expenseLabels = {
  acquisition: "Frais d’acquisition",
  registration: "Immatriculation",
  insurance: "Assurance",
  maintenance: "Entretien et consommables",
  repairs: "Réparations",
  inspection: "Contrôle technique",
  financing: "Intérêts et frais de crédit",
  depreciation: "Dépréciation",
} satisfies Record<ExpenseKey | "depreciation", string>;

export type Draft = { status: Amount["status"]; value: string; mode: Mode };
export const emptyDraft: Draft = {
  status: "unknown",
  value: "",
  mode: "cumulative",
};

const euroSchema = z
  .string()
  .trim()
  .regex(/^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[,.]\d{1,2})?$/)
  .transform((value) => {
    const [euros, decimals = ""] = value
      .replace(/[ \u00a0\u202f]/g, "")
      .split(/[,.]/);
    return Number(euros) * 100 + Number(decimals.padEnd(2, "0"));
  })
  .pipe(centsSchema);

export function readAmount(draft: Draft): { amount: Expense; error?: string } {
  const { status, value, mode } = draft;
  if (status === "unknown" || status === "notApplicable")
    return { amount: { status } };
  const parsed = euroSchema.safeParse(value);
  if (!parsed.success) {
    return {
      amount: { status: "unknown" },
      error: value.trim()
        ? "Saisissez un montant de 0 à 100 000 000 €, avec deux décimales au maximum."
        : "Indiquez un montant ou choisissez « Je ne sais pas ».",
    };
  }
  return { amount: { status, cents: parsed.data, mode } };
}

export function readDate(value: string, today: string | undefined) {
  if (!value) return {};
  if (!isCivilDate(value)) return { error: "Indiquez une date valide." };
  if (today && value > today)
    return { error: "La date d’achat doit être aujourd’hui ou passée." };
  return { value };
}

export function localDate() {
  const now = new Date();
  const year = String(now.getFullYear()).padStart(4, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const euro = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});
