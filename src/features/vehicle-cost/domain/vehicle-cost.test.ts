import { describe, expect, it } from "vitest";
import {
  type CostInput,
  calculateVehicleCost,
  type Expense,
  expenseKeys,
  isCivilDate,
} from "./vehicle-cost";

const reference = "2026-01-15";
const excluded: Expense = { status: "notApplicable" };
const fixture: CostInput = {
  acquisitionDate: "2021-01-15",
  acquisition: "cash",
  purchase: { status: "exact", cents: 1_200_000 },
  residual: { status: "estimated", cents: 500_000 },
  expenses: {
    ...Object.fromEntries(expenseKeys.map((key) => [key, excluded])),
    insurance: { status: "exact", mode: "monthly", cents: 4500 },
  },
};

describe("calcul du coût historique", () => {
  it("retrouve l’exemple exact sur 60 mois et annualise avant arrondi", () => {
    const result = calculateVehicleCost(fixture, reference);
    expect(result).toMatchObject({
      months: 60,
      complete: true,
      estimated: true,
      onlyExpenses: false,
      cumulative: 970_000,
      monthly: 16_167,
      annual: 194_000,
    });
    expect(result.lines.slice(0, 4)).toMatchObject([
      { key: "depreciation", cents: 700_000, status: "estimated" },
      { key: "acquisition", cents: undefined, status: "notApplicable" },
      { key: "registration", cents: undefined, status: "notApplicable" },
      { key: "insurance", cents: 270_000, status: "exact" },
    ]);
  });

  it("ajoute uniquement le financement déclaré et ignore le même coût au comptant", () => {
    const expenses = {
      ...fixture.expenses,
      financing: {
        status: "exact",
        mode: "cumulative",
        cents: 50_000,
      } as const,
    };
    expect(
      calculateVehicleCost({ ...fixture, expenses }, reference).cumulative,
    ).toBe(970_000);
    const credit = calculateVehicleCost(
      { ...fixture, acquisition: "credit", expenses },
      reference,
    );
    expect(credit.cumulative).toBe(1_020_000);
    expect(credit.lines.at(-1)).toMatchObject({
      key: "financing",
      cents: 50_000,
    });
  });

  it.each([
    { mode: "annual", cents: 54_000 },
    { mode: "cumulative", cents: 270_000 },
  ] as const)("convertit $mode sans cumul des modes", ({ mode, cents }) => {
    const result = calculateVehicleCost(
      {
        ...fixture,
        expenses: {
          ...fixture.expenses,
          insurance: { status: "exact", mode, cents },
        },
      },
      reference,
    );
    expect(result.annual).toBe(194_000);
  });

  it("sépare les dépenses connues lorsque la valeur actuelle est inconnue", () => {
    const result = calculateVehicleCost(
      { ...fixture, residual: { status: "unknown" } },
      reference,
    );
    expect(result).toMatchObject({
      cumulative: 270_000,
      onlyExpenses: true,
      complete: false,
      missingCount: 1,
    });
  });

  it("distingue zéro, non applicable et inconnu dans un sous-total", () => {
    const result = calculateVehicleCost(
      {
        ...fixture,
        expenses: {
          repairs: { status: "exact", mode: "cumulative", cents: 0 },
          inspection: excluded,
        },
      },
      reference,
    );
    expect(result).toMatchObject({
      cumulative: 700_000,
      missingCount: 4,
      complete: false,
    });
    expect(result.lines.find((line) => line.key === "repairs")?.cents).toBe(0);
  });

  it("affiche l’appréciation et conserve un coût négatif", () => {
    const result = calculateVehicleCost(
      { ...fixture, residual: { status: "exact", cents: 1_600_000 } },
      reference,
    );
    expect(result).toMatchObject({
      cumulative: -130_000,
      annual: -26_000,
      estimated: false,
    });
  });

  it("garde les cumuls connus sans date et suspend les conversions", () => {
    const result = calculateVehicleCost(
      { ...fixture, acquisitionDate: undefined },
      reference,
    );
    expect(result).toMatchObject({
      complete: false,
      cumulative: 700_000,
      monthly: undefined,
    });
    expect(result.lines.find((line) => line.key === "insurance")?.status).toBe(
      "waitingForDate",
    );
    const empty = calculateVehicleCost(
      {
        acquisition: "cash",
        purchase: { status: "unknown" },
        residual: { status: "unknown" },
        expenses: {},
      },
      reference,
    );
    expect(empty.cumulative).toBeUndefined();
  });

  it("évite la division par zéro et calcule une durée d’un jour", () => {
    expect(
      calculateVehicleCost(
        { ...fixture, acquisitionDate: reference },
        reference,
      ),
    ).toMatchObject({
      months: 0,
      cumulative: 700_000,
      monthly: undefined,
      annual: undefined,
    });
    expect(
      calculateVehicleCost(
        { ...fixture, acquisitionDate: "2026-01-14" },
        reference,
      ),
    ).toMatchObject({
      months: 1 / 31,
      monthly: 21_704_500,
      annual: 260_454_000,
    });
  });

  it("compte les fins de mois depuis le jour d’achat avec écrêtage", () => {
    expect(
      calculateVehicleCost(
        { ...fixture, acquisitionDate: "2024-01-31" },
        "2024-02-29",
      ).months,
    ).toBe(1);
    expect(
      calculateVehicleCost(
        { ...fixture, acquisitionDate: "2025-01-31" },
        "2025-03-01",
      ).months,
    ).toBe(1 + 1 / 31);
  });

  it.each([1, -1])("arrondit les demis loin de zéro (%i)", (sign) => {
    const result = calculateVehicleCost(
      {
        ...fixture,
        acquisitionDate: "2025-11-15",
        purchase: { status: "exact", cents: sign === 1 ? 1 : 0 },
        residual: { status: "exact", cents: sign === -1 ? 1 : 0 },
        expenses: { ...fixture.expenses, insurance: excluded },
      },
      reference,
    );
    expect(result.monthly).toBe(sign);
    expect(result.annual).toBe(6 * sign);
  });

  it("rejette les dates impossibles, futures et la référence invalide", () => {
    expect(isCivilDate("2025-02-29")).toBe(false);
    expect(isCivilDate("2024-02-29")).toBe(true);
    expect(() =>
      calculateVehicleCost(
        { ...fixture, acquisitionDate: "2025-02-31" },
        reference,
      ),
    ).toThrow();
    expect(() =>
      calculateVehicleCost(
        { ...fixture, acquisitionDate: "2026-01-16" },
        reference,
      ),
    ).toThrow();
    expect(() => calculateVehicleCost(fixture, "2026-30-01")).toThrow();
  });

  it("rejette une dépense négative ou un mode incompatible", () => {
    expect(() =>
      calculateVehicleCost(
        {
          ...fixture,
          expenses: {
            insurance: { status: "exact", mode: "annual", cents: -1 },
          },
        },
        reference,
      ),
    ).toThrow();
    expect(() =>
      calculateVehicleCost(
        {
          ...fixture,
          expenses: {
            acquisition: { status: "exact", mode: "monthly", cents: 1 },
          },
        },
        reference,
      ),
    ).toThrow();
  });
});
