import { Input } from "@/components/ui/input";
import { type Draft, readAmount } from "./fields";

const statuses = [
  ["unknown", "Je ne sais pas"],
  ["exact", "Exact"],
  ["estimated", "Estimé"],
  ["notApplicable", "Non applicable"],
] as const;

export function AmountField({
  id,
  label,
  draft,
  change,
  recurring = false,
  excludable = false,
}: {
  id: string;
  label: string;
  draft: Draft;
  change: (draft: Draft) => void;
  recurring?: boolean;
  excludable?: boolean;
}) {
  const { error } = readAmount(draft);
  const hasAmount = draft.status === "exact" || draft.status === "estimated";

  return (
    <fieldset className="amount-field">
      <legend>{label}</legend>
      <div className="amount-controls">
        <label className="amount-state">
          <span className="sr-only">État · {label}</span>
          <select
            className="field-control"
            value={draft.status}
            onChange={(event) => {
              const status = statuses.find(
                ([key]) => key === event.target.value,
              );
              if (status) change({ ...draft, status: status[0] });
            }}
          >
            {statuses
              .filter(([key]) => key !== "notApplicable" || excludable)
              .map(([key, text]) => (
                <option key={key} value={key}>
                  {text}
                </option>
              ))}
          </select>
        </label>
        {hasAmount && (
          <>
            <label className="amount-entry" htmlFor={`${id}-amount`}>
              <span className="sr-only">Montant · {label}</span>
              <Input
                id={`${id}-amount`}
                inputMode="decimal"
                autoComplete="off"
                placeholder="0,00 €"
                value={draft.value}
                aria-invalid={Boolean(error && draft.value)}
                aria-describedby={error ? `${id}-error` : undefined}
                onChange={(event) =>
                  change({ ...draft, value: event.target.value })
                }
              />
            </label>
            {recurring && (
              <label className="amount-period">
                <span className="sr-only">Période · {label}</span>
                <select
                  className="field-control"
                  value={draft.mode}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (
                      value === "monthly" ||
                      value === "annual" ||
                      value === "cumulative"
                    )
                      change({ ...draft, mode: value });
                  }}
                >
                  <option value="cumulative">Depuis l’achat</option>
                  <option value="monthly">Moyenne / mois</option>
                  <option value="annual">Moyenne / an</option>
                </select>
              </label>
            )}
          </>
        )}
      </div>
      {error && (
        <p
          className={draft.value ? "field-error" : "field-help"}
          id={`${id}-error`}
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}
