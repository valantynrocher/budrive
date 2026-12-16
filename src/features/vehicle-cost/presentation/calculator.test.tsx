// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { Calculator } from "./calculator";
import { euro } from "./fields";

const money = (value: number) => euro.format(value).replace(/\s/g, " ");
afterEach(cleanup);

it("actualise le sous-total à la saisie et ne cumule pas les modes ou le crédit masqué", async () => {
  const user = userEvent.setup();
  render(<Calculator referenceDate="2026-01-15" />);
  fireEvent.change(screen.getByLabelText("Date d’achat"), {
    target: { value: "2021-01-15" },
  });
  const result = within(
    screen.getByRole("complementary", { name: "Votre estimation" }),
  );

  await user.selectOptions(screen.getByLabelText("État · Assurance"), "exact");
  await user.type(
    screen.getByRole("textbox", { name: "Montant · Assurance" }),
    "45",
  );
  await user.selectOptions(
    screen.getByLabelText("Période · Assurance"),
    "monthly",
  );
  expect(result.getByText("Dépenses connues")).toBeTruthy();
  expect(result.getAllByText(money(2700))).toHaveLength(2);

  await user.selectOptions(
    screen.getByLabelText("Période · Assurance"),
    "annual",
  );
  expect(result.queryByText(money(2700))).toBeNull();
  expect(result.getAllByText(money(225))).toHaveLength(2);
  await user.selectOptions(
    screen.getByLabelText("Période · Assurance"),
    "monthly",
  );

  await user.selectOptions(
    screen.getByLabelText("État · Prix d’achat"),
    "exact",
  );
  await user.type(
    screen.getByRole("textbox", { name: "Montant · Prix d’achat" }),
    "12 000",
  );
  await user.selectOptions(
    screen.getByLabelText("État · Valeur actuelle"),
    "estimated",
  );
  await user.type(
    screen.getByRole("textbox", { name: "Montant · Valeur actuelle" }),
    "5 000",
  );
  expect(result.getByText("Sous-total connu · avec estimations")).toBeTruthy();
  expect(result.getByText(money(161.67))).toBeTruthy();
  expect(result.getByText(money(1940))).toBeTruthy();

  await user.selectOptions(
    screen.getByLabelText("Mode d’acquisition"),
    "credit",
  );
  await user.selectOptions(
    screen.getByLabelText("État · Intérêts et frais de crédit"),
    "exact",
  );
  await user.type(
    screen.getByRole("textbox", {
      name: "Montant · Intérêts et frais de crédit",
    }),
    "500",
  );
  expect(result.getByText(money(10_200))).toBeTruthy();

  await user.selectOptions(screen.getByLabelText("Mode d’acquisition"), "cash");
  expect(result.queryByText(money(10_200))).toBeNull();
  expect(result.getByText(money(9700))).toBeTruthy();
});

it("associe les erreurs au champ et conserve les montants valides", async () => {
  const user = userEvent.setup();
  render(<Calculator referenceDate="2026-01-15" />);
  const date = screen.getByLabelText("Date d’achat");
  fireEvent.change(date, { target: { value: "2027-01-15" } });
  expect(date.getAttribute("aria-invalid")).toBe("true");
  expect(
    screen.getByText("La date d’achat doit être aujourd’hui ou passée."),
  ).toBeTruthy();

  await user.selectOptions(
    screen.getByLabelText("État · Réparations"),
    "exact",
  );
  const amount = screen.getByRole("textbox", { name: "Montant · Réparations" });
  await user.type(amount, "-42");
  expect(amount.getAttribute("aria-invalid")).toBe("true");
  expect(amount.getAttribute("aria-describedby")).toBe("repairs-error");
  await user.clear(amount);
  await user.type(amount, "42,50");
  expect(amount.getAttribute("aria-invalid")).toBe("false");
  expect(screen.getAllByText(money(42.5))).toHaveLength(2);
});
