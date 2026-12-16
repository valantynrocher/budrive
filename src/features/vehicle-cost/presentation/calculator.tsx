"use client";

import {
  ArrowDown,
  CarFront,
  ChevronDown,
  ReceiptText,
  Wallet,
} from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  type Acquisition,
  calculateVehicleCost,
  type Expense,
  type ExpenseKey,
  expenseKeys,
} from "../domain/vehicle-cost";
import { AmountField } from "./amount-field";
import { CostResult } from "./cost-result";
import {
  type Draft,
  emptyDraft,
  expenseLabels,
  localDate,
  readAmount,
  readDate,
} from "./fields";

function subscribeToDate(callback: () => void) {
  window.addEventListener("focus", callback);
  const timer = window.setInterval(callback, 60_000);
  return () => {
    window.removeEventListener("focus", callback);
    window.clearInterval(timer);
  };
}

const serverDate = () => undefined;
const recurring = new Set<ExpenseKey>([
  "insurance",
  "maintenance",
  "repairs",
  "inspection",
]);

export function Calculator({ referenceDate }: { referenceDate?: string }) {
  const browserDate = useSyncExternalStore(
    subscribeToDate,
    localDate,
    serverDate,
  );
  const today = referenceDate ?? browserDate;
  const [date, setDate] = useState("");
  const [acquisition, setAcquisition] = useState<Acquisition>("cash");
  const [drafts, setDrafts] = useState<
    Partial<Record<ExpenseKey | "purchase" | "residual", Draft>>
  >({});
  const acquisitionDate = readDate(date, today);
  const expenseFields = expenseKeys.filter(
    (key) => key !== "financing" || acquisition === "credit",
  );
  const draft = (key: keyof typeof drafts) => drafts[key] ?? emptyDraft;
  const update = (key: keyof typeof drafts, value: Draft) =>
    setDrafts((previous) => ({ ...previous, [key]: value }));

  const expenses: Partial<Record<ExpenseKey, Expense>> = {};
  for (const key of expenseFields)
    expenses[key] = readAmount(draft(key)).amount;
  const result = today
    ? calculateVehicleCost(
        {
          acquisitionDate: acquisitionDate.value,
          acquisition,
          purchase: readAmount(draft("purchase")).amount,
          residual: readAmount(draft("residual")).amount,
          expenses,
        },
        today,
      )
    : undefined;

  return (
    <section
      id="calculateur"
      aria-labelledby="titre-calcul"
      className="calculator-section"
    >
      <div className="site-container">
        <div className="calculator-intro">
          <h2 id="titre-calcul">Calculez votre coût automobile.</h2>
          <p>
            Renseignez ce que vous connaissez. L’estimation s’actualise à chaque
            modification.
          </p>
          <a className="mobile-result-link" href="#resultats">
            Aller à l’estimation <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
        <div className="calculator-grid">
          <div className="form-stack">
            <Card className="form-panel">
              <details>
                <summary className="vehicle-summary">
                  <span className="section-icon">
                    <CarFront size={19} aria-hidden="true" />
                  </span>
                  <span>
                    <strong>Votre véhicule</strong>
                    <small>Identification facultative</small>
                  </span>
                  <ChevronDown
                    className="details-chevron"
                    size={18}
                    aria-hidden="true"
                  />
                </summary>
                <div className="vehicle-fields">
                  <label htmlFor="vehicle-brand">
                    Marque
                    <Input
                      id="vehicle-brand"
                      placeholder="Ex. Renault"
                      maxLength={70}
                    />
                  </label>
                  <label htmlFor="vehicle-model">
                    Modèle
                    <Input
                      id="vehicle-model"
                      placeholder="Ex. Clio"
                      maxLength={70}
                    />
                  </label>
                  <label htmlFor="vehicle-year">
                    Année de mise en circulation
                    <Input
                      id="vehicle-year"
                      type="number"
                      min="1886"
                      max={today?.slice(0, 4)}
                      placeholder="Ex. 2019"
                    />
                  </label>
                  <label htmlFor="vehicle-odometer">
                    Kilométrage
                    <Input
                      id="vehicle-odometer"
                      type="number"
                      min="0"
                      step="1"
                      placeholder="Ex. 80 000"
                    />
                  </label>
                </div>
              </details>
            </Card>
            <Card className="form-panel">
              <div className="panel-title">
                <span className="section-icon">
                  <Wallet size={19} aria-hidden="true" />
                </span>
                <h3>Acquisition</h3>
              </div>
              <div className="purchase-fields">
                <label htmlFor="purchase-date">
                  Date d’achat
                  <Input
                    id="purchase-date"
                    type="date"
                    min="0001-01-01"
                    max={today}
                    value={date}
                    aria-invalid={Boolean(acquisitionDate.error)}
                    aria-describedby={
                      acquisitionDate.error ? "date-error" : undefined
                    }
                    onChange={(event) => setDate(event.target.value)}
                  />
                  {acquisitionDate.error && (
                    <span className="field-error" id="date-error">
                      {acquisitionDate.error}
                    </span>
                  )}
                </label>
                <label>
                  Mode d’acquisition
                  <select
                    className="field-control"
                    value={acquisition}
                    onChange={(event) =>
                      setAcquisition(
                        event.target.value === "credit" ? "credit" : "cash",
                      )
                    }
                  >
                    <option value="cash">Au comptant</option>
                    <option value="credit">À crédit</option>
                  </select>
                </label>
              </div>
              <AmountField
                id="purchase"
                label="Prix d’achat"
                draft={draft("purchase")}
                change={(value) => update("purchase", value)}
              />
              <AmountField
                id="residual"
                label="Valeur actuelle"
                draft={draft("residual")}
                change={(value) => update("residual", value)}
              />
            </Card>
            <Card className="form-panel">
              <div className="panel-title">
                <span className="section-icon">
                  <ReceiptText size={19} aria-hidden="true" />
                </span>
                <h3>Dépenses</h3>
              </div>
              <p className="panel-copy">
                Pour chaque poste, choisissez l’état du montant et, si proposé,
                une seule période de saisie.
              </p>
              {acquisition === "credit" && (
                <p className="panel-copy">
                  Pour le crédit, indiquez uniquement les intérêts et les frais
                  encourus depuis l’achat. Laissez de côté le capital et les
                  mensualités complètes.
                </p>
              )}
              {expenseFields.map((key) => (
                <AmountField
                  key={key}
                  id={key}
                  label={expenseLabels[key]}
                  draft={draft(key)}
                  change={(value) => update(key, value)}
                  recurring={recurring.has(key)}
                  excludable
                />
              ))}
            </Card>
          </div>
          <CostResult result={result} />
        </div>
      </div>
    </section>
  );
}
