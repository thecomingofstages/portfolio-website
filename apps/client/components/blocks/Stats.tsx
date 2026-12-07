import type { BlockProps } from ".";

/**
 * Confirmed numbers (docs/DATABASE.md "stats"): each item's `value` large in the
 * heading font, its `label` under it and the optional `note` in grey. A number
 * gets thousands separators; text (e.g. "300+") shows as it is.
 */
export default function Stats({ block }: BlockProps<"stats">) {
  const { title, items } = block;
  if (items.length === 0) return null;

  return (
    <div className="flex flex-col gap-6 py-8">
      {title ? <h2 data-field="title">{title}</h2> : null}
      <ul className="grid gap-4 md:grid-cols-3">
        {items.map((item, i) => (
          <li key={i} className="flex flex-col gap-1 rounded-card bg-card-bg p-6">
            <span className="font-heading text-h1 break-words">
              {typeof item.value === "number" ? item.value.toLocaleString("th-TH") : item.value}
            </span>
            <span data-field={`items.${i}.label`} className="text-body-lg">
              {item.label}
            </span>
            {item.note ? (
              <p data-field={`items.${i}.note`} className="text-muted">
                {item.note}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
