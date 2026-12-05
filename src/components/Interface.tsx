import type { ReactNode } from 'react';

export function PageIntro({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return (
    <header className="page-intro">
      <div>
        <h1>{title}</h1>
        {description && <p className="lead">{description}</p>}
      </div>
      {children}
    </header>
  );
}

export function FilterSelect({ name, label, empty, value, options, onChange, disabled }: {
  name: string; label: string; empty?: string; value: string; options: readonly string[];
  onChange: (value: string) => void; disabled?: boolean;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select name={name} aria-label={label} value={value} autoComplete="off" disabled={disabled}
        onChange={(event) => onChange(event.target.value)}>
        {empty !== undefined && <option value="">{empty}</option>}
        {value && !options.includes(value) && <option value={value}>{value} (sin coincidencias)</option>}
        {options.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
      </select>
    </label>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="empty-state">{children}</div>;
}
