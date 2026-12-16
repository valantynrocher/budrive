import { describe, expect, it } from "vitest";
import { emptyDraft, readAmount, readDate } from "./fields";

describe("valeurs déclarées", () => {
  it.each(["1 234,56", "1\u202f234.56", "1234,56", " 1234.56 "])(
    "convertit %s en centimes",
    (value) => {
      expect(
        readAmount({
          ...emptyDraft,
          status: "estimated",
          value,
          mode: "annual",
        }),
      ).toEqual({
        amount: { status: "estimated", cents: 123456, mode: "annual" },
      });
    },
  );
  it.each(["", "-1", "12,345", "1 00", "1e2", "100000000.01"])(
    "écarte la saisie invalide %s",
    (value) => {
      expect(
        readAmount({ ...emptyDraft, status: "exact", value }),
      ).toMatchObject({
        amount: { status: "unknown" },
        error: expect.any(String),
      });
    },
  );
  it("ignore l’ancienne valeur quand un montant est exclu et accepte zéro", () => {
    expect(
      readAmount({ ...emptyDraft, status: "notApplicable", value: "500" }),
    ).toEqual({ amount: { status: "notApplicable" } });
    expect(
      readAmount({ ...emptyDraft, status: "exact", value: "0" }),
    ).toMatchObject({ amount: { cents: 0 } });
  });
  it("distingue l’absence de date d’une date invalide ou future", () => {
    expect(readDate("", "2026-01-15")).toEqual({});
    expect(readDate("2026-02-31", "2026-01-15")).toHaveProperty("error");
    expect(readDate("2026-01-16", "2026-01-15")).toHaveProperty("error");
    expect(readDate("2026-01-15", "2026-01-15")).toEqual({
      value: "2026-01-15",
    });
  });
});
