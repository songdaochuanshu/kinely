import type { PropMeta } from "../types";

type Values = Record<string, string | number | boolean>;

export function PropControls({
  props,
  values,
  onChange,
}: {
  props: PropMeta[];
  values: Values;
  onChange: (next: Values) => void;
}) {
  const set = (name: string, v: string | number | boolean) => onChange({ ...values, [name]: v });
  return (
    <div className="controls">
      {props.map((p) => (
        <div className="control" key={p.name}>
          <label htmlFor={`ctl-${p.name}`}>
            <code>{p.name}</code>
            <span className="control__value">{String(values[p.name])}</span>
          </label>
          {p.control.kind === "range" && (
            <input
              id={`ctl-${p.name}`}
              type="range"
              min={p.control.min}
              max={p.control.max}
              step={p.control.step}
              value={Number(values[p.name])}
              onChange={(e) => set(p.name, Number(e.target.value))}
            />
          )}
          {p.control.kind === "text" && (
            <input
              id={`ctl-${p.name}`}
              type="text"
              value={String(values[p.name])}
              onChange={(e) => set(p.name, e.target.value)}
            />
          )}
          {p.control.kind === "toggle" && (
            <button
              id={`ctl-${p.name}`}
              type="button"
              role="switch"
              aria-checked={Boolean(values[p.name])}
              className={`switch${values[p.name] ? " is-on" : ""}`}
              onClick={() => set(p.name, !values[p.name])}
            >
              <i aria-hidden="true" />
            </button>
          )}
          {p.control.kind === "select" && (
            <select
              id={`ctl-${p.name}`}
              value={String(values[p.name])}
              onChange={(e) => set(p.name, e.target.value)}
            >
              {p.control.options.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          )}
          <p className="control__desc">{p.description}</p>
        </div>
      ))}
    </div>
  );
}
