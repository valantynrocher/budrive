import { z } from "zod";

export const expenseKeys = [
  "acquisition",
  "registration",
  "insurance",
  "maintenance",
  "repairs",
  "inspection",
  "financing",
] as const;

export type ExpenseKey = (typeof expenseKeys)[number];

export const centsSchema = z.number().int().min(0).max(10_000_000_000);
const declaredSchema = z.object({
  status: z.enum(["exact", "estimated"]),
  cents: centsSchema,
});
const amountSchema = z.union([
  declaredSchema,
  z.object({ status: z.literal("unknown") }),
  z.object({ status: z.literal("notApplicable") }),
]);
const expenseSchema = z.union([
  declaredSchema.extend({ mode: z.enum(["monthly", "annual", "cumulative"]) }),
  z.object({ status: z.literal("unknown") }),
  z.object({ status: z.literal("notApplicable") }),
]);

export type Amount = z.infer<typeof amountSchema>;
export type Expense = z.infer<typeof expenseSchema>;
type Declared = z.infer<typeof declaredSchema>;
export type Mode = Extract<Expense, { mode: string }>["mode"];
export type Acquisition = "cash" | "credit";

export function isCivilDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000"))
    return false;
  const time = Date.parse(value);
  return (
    Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value
  );
}

const inputSchema = z.object({
  acquisitionDate: z.string().refine(isCivilDate).optional(),
  acquisition: z.enum(["cash", "credit"]),
  purchase: amountSchema,
  residual: amountSchema,
  expenses: z.partialRecord(z.enum(expenseKeys), expenseSchema),
});
export type CostInput = z.infer<typeof inputSchema>;

const day = 86_400_000;

function anniversary(date: Date, months: number) {
  const result = new Date(date);
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months + 1, 0);
  result.setUTCDate(Math.min(date.getUTCDate(), result.getUTCDate()));
  return result.getTime();
}

function duration(start: string, end: string) {
  const from = new Date(start);
  const to = new Date(end);
  let months =
    (to.getUTCFullYear() - from.getUTCFullYear()) * 12 +
    to.getUTCMonth() -
    from.getUTCMonth();
  if (anniversary(from, months) > to.getTime()) months--;
  const previous = anniversary(from, months);
  const next = anniversary(from, months + 1);
  const daysPerMonth = BigInt((next - previous) / day);
  return {
    units:
      BigInt(months) * daysPerMonth + BigInt((to.getTime() - previous) / day),
    daysPerMonth,
  };
}

function roundedCents(numerator: bigint, denominator: bigint) {
  const magnitude = numerator < 0n ? -numerator : numerator;
  const rounded = (2n * magnitude + denominator) / (2n * denominator);
  return Number(numerator < 0n ? -rounded : rounded);
}

function declared(amount: Amount): amount is Declared {
  return amount.status === "exact" || amount.status === "estimated";
}

const cumulativeOnly = new Set<ExpenseKey>([
  "acquisition",
  "registration",
  "financing",
]);
type LineStatus = Amount["status"] | "waitingForDate";

type WeightedLine = {
  key: ExpenseKey | "depreciation";
  status: LineStatus;
  weighted?: bigint;
};

export function calculateVehicleCost(data: CostInput, referenceDate: string) {
  const input = inputSchema.parse(data);
  if (
    !isCivilDate(referenceDate) ||
    (input.acquisitionDate && input.acquisitionDate > referenceDate)
  ) {
    throw new RangeError("Date de référence ou d’acquisition invalide.");
  }

  const period = input.acquisitionDate
    ? duration(input.acquisitionDate, referenceDate)
    : undefined;
  const scale = 12n * (period?.daysPerMonth ?? 1n);
  const lines: WeightedLine[] = [{ key: "depreciation", status: "unknown" }];
  if (declared(input.purchase) && declared(input.residual)) {
    lines[0] = {
      key: "depreciation",
      status:
        input.purchase.status === "estimated" ||
        input.residual.status === "estimated"
          ? "estimated"
          : "exact",
      weighted: BigInt(input.purchase.cents - input.residual.cents) * scale,
    };
  }

  for (const key of expenseKeys) {
    if (key === "financing" && input.acquisition === "cash") continue;
    const expense = input.expenses[key] ?? { status: "unknown" };
    if (!("mode" in expense)) {
      lines.push({ key, status: expense.status });
      continue;
    }
    const { mode, cents, status } = expense;
    if (mode !== "cumulative" && cumulativeOnly.has(key)) {
      throw new RangeError(`Mode incompatible avec la dépense ${key}.`);
    }
    if (mode !== "cumulative" && !period) {
      lines.push({ key, status: "waitingForDate" });
      continue;
    }
    const weight =
      mode === "cumulative"
        ? scale
        : (period?.units ?? 0n) * (mode === "monthly" ? 12n : 1n);
    lines.push({ key, status, weighted: BigInt(cents) * weight });
  }

  const known = lines.filter((line) => line.weighted !== undefined);
  const sum = known.reduce((total, line) => total + (line.weighted ?? 0n), 0n);
  const missing = lines.filter(
    (line) => line.status === "unknown" || line.status === "waitingForDate",
  );
  const complete = Boolean(period) && missing.length === 0;
  const onlyExpenses = lines[0].weighted === undefined;
  const canAverage = known.length > 0 && period && period.units > 0n;

  return {
    lines: lines.map(({ key, status, weighted }) => ({
      key,
      status,
      cents: weighted === undefined ? undefined : roundedCents(weighted, scale),
    })),
    complete,
    onlyExpenses,
    estimated: known.some((line) => line.status === "estimated"),
    missingCount: missing.length,
    months: period
      ? Number(period.units) / Number(period.daysPerMonth)
      : undefined,
    cumulative: known.length ? roundedCents(sum, scale) : undefined,
    monthly: canAverage ? roundedCents(sum, 12n * period.units) : undefined,
    annual: canAverage ? roundedCents(sum, period.units) : undefined,
  };
}
