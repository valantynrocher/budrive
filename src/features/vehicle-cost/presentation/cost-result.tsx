import { ChartNoAxesColumn, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { calculateVehicleCost } from "../domain/vehicle-cost";
import { euro, expenseLabels } from "./fields";

type Result = ReturnType<typeof calculateVehicleCost>;

function money(cents: number | undefined) {
  return cents === undefined ? "—" : euro.format(cents / 100);
}

const lineStatus = {
  exact: "Exact",
  estimated: "Estimé",
  unknown: "Inconnu",
  notApplicable: "Non applicable",
  waitingForDate: "Date d’achat requise",
};

export function CostResult({ result }: { result: Result | undefined }) {
  const scope = result?.complete
    ? "Coût calculé"
    : result?.onlyExpenses
      ? "Dépenses connues"
      : "Sous-total connu";
  const hasAmount = result?.cumulative !== undefined;
  const title = hasAmount ? scope : "En attente de données";
  const max = Math.max(
    1,
    ...(result?.lines.map(({ cents }) => Math.abs(cents ?? 0)) ?? []),
  );
  const missing =
    (result?.missingCount ?? 0) + (result?.months === undefined ? 1 : 0);

  return (
    <aside
      id="resultats"
      aria-labelledby="titre-resultats"
      className="calculator-result"
    >
      <Card className="result-shell">
        <div className="result-summary">
          <div className="result-heading">
            <ChartNoAxesColumn size={18} aria-hidden="true" />
            <h3 id="titre-resultats">Votre estimation</h3>
          </div>
          <div className="summary-status">
            {title}
            {result?.estimated ? " · avec estimations" : ""}
          </div>
          <div className="result-monthly">{money(result?.monthly)}</div>
          <p className="result-period">Moyenne historique par mois</p>
          <dl className="result-totals">
            <div>
              <dt>Moyenne annualisée</dt>
              <dd>{money(result?.annual)}</dd>
            </div>
            <div>
              <dt>Cumul depuis l’achat</dt>
              <dd>{money(result?.cumulative)}</dd>
            </div>
          </dl>
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {title}. {result?.estimated && "Des montants sont estimés. "}
            {hasAmount && `Cumul ${money(result?.cumulative)}. `}
            {result?.monthly !== undefined &&
              `${money(result.monthly)} par mois, ${money(result.annual)} par an. `}
            {result && missing > 0 && `${missing} éléments à renseigner.`}
          </p>
        </div>
        <div className="result-detail">
          <h4>Répartition du cumul</h4>
          <ul className="breakdown">
            {result?.lines.map(({ key, status, cents }) => (
              <li key={key}>
                <span>
                  <span>
                    {key === "depreciation" && cents !== undefined && cents < 0
                      ? "Appréciation"
                      : expenseLabels[key]}
                  </span>
                  <small>{lineStatus[status]}</small>
                </span>
                <strong>{money(cents)}</strong>
                {cents !== undefined && cents !== 0 && (
                  <span className="bar-track" aria-hidden="true">
                    <span
                      className={
                        cents < 0 ? "bar-fill bar-negative" : "bar-fill"
                      }
                      style={{ width: `${(Math.abs(cents) / max) * 100}%` }}
                    />
                  </span>
                )}
              </li>
            ))}
          </ul>
          <div className="result-note">
            <Info size={17} aria-hidden="true" />
            <div>
              {(!hasAmount || result?.months === undefined) && (
                <p>
                  Indiquez la date d’achat pour calculer les moyennes et
                  convertir les dépenses récurrentes.
                </p>
              )}
              {result?.months === 0 && (
                <p>
                  Les moyennes seront disponibles après un jour de possession.
                </p>
              )}
              {result?.months !== undefined &&
                result.months > 0 &&
                result.months < 1 && (
                  <p>
                    Sur moins d’un mois, les frais ponctuels pèsent fortement
                    sur les moyennes.
                  </p>
                )}
              {result?.onlyExpenses && (
                <p>
                  Renseignez le prix d’achat et la valeur actuelle pour inclure
                  la dépréciation.
                </p>
              )}
              {hasAmount && missing > 0 && (
                <p>
                  {missing}{" "}
                  {missing === 1
                    ? "élément à compléter"
                    : "éléments à compléter"}{" "}
                  pour obtenir un résultat complet.
                </p>
              )}
              {result?.cumulative !== undefined && result.cumulative < 0 && (
                <p>L’appréciation du véhicule dépasse les dépenses incluses.</p>
              )}
              <a href="#methode">Voir ce que le calcul inclut</a>
            </div>
          </div>
        </div>
      </Card>
    </aside>
  );
}
