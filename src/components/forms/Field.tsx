import type { ReactNode } from "react";

type Base = { name: string; label: string; error?: string; hint?: string; className?: string };

function Wrap({ name, label, error, hint, className, children }: Base & { children: ReactNode }) {
  return (
    <div className={`field ${className ?? ""}`} data-invalid={error ? "" : undefined}>
      <label htmlFor={name}>{label}</label>
      {children}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && (
        <span className="field-error" id={`${name}-error`}>
          {error}
        </span>
      )}
    </div>
  );
}

export function TextField(
  props: Base & { defaultValue?: string; type?: string; required?: boolean; placeholder?: string; inputMode?: "email" | "tel" | "url" | "text" },
) {
  const { name, defaultValue, type = "text", required, placeholder, inputMode, error } = props;
  return (
    <Wrap {...props}>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        placeholder={placeholder}
        inputMode={inputMode}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
      />
    </Wrap>
  );
}

export function TextArea(props: Base & { defaultValue?: string; placeholder?: string }) {
  const { name, defaultValue, placeholder, error } = props;
  return (
    <Wrap {...props}>
      <textarea
        id={name}
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
      />
    </Wrap>
  );
}

export function SelectField(
  props: Base & { defaultValue?: string; options: readonly string[]; placeholder?: string; required?: boolean },
) {
  const { name, defaultValue, options, placeholder = "— wybierz —", required, error } = props;
  return (
    <Wrap {...props}>
      <select
        id={name}
        name={name}
        defaultValue={defaultValue ?? ""}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </Wrap>
  );
}

export function Checkbox({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="check">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} />
      {label}
    </label>
  );
}

export function FormMessage({ message, error }: { message?: string; error?: boolean }) {
  if (!message) return null;
  return (
    <p className="form-message" role={error ? "alert" : "status"} data-error={error ? "" : undefined}>
      {message}
    </p>
  );
}
