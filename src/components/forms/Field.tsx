import { CircleAlert, CircleCheck } from "lucide-react";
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

export function Section({ title, footer, two, children }: { title: string; footer?: string; two?: boolean; children: ReactNode }) {
  return (
    <section className="group">
      <h2 className="group-title">{title}</h2>
      <div className={`fieldset card${two ? " two" : ""}`}>{children}</div>
      {footer && <p className="group-foot">{footer}</p>}
    </section>
  );
}

export function TextField(
  props: Base & {
    defaultValue?: string;
    type?: string;
    required?: boolean;
    placeholder?: string;
    inputMode?: "email" | "tel" | "url" | "text";
    autoComplete?: string;
  },
) {
  const { name, defaultValue, type = "text", required, placeholder, inputMode, autoComplete = "off", error } = props;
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
        autoComplete={autoComplete}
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
  const { name, defaultValue, options, placeholder = "Wybierz…", required, error } = props;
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

/** iOS-style switch row; submits "on" like a checkbox. */
export function Switch({ name, label, defaultChecked, className }: { name: string; label: string; defaultChecked?: boolean; className?: string }) {
  return (
    <label className={`switch-row ${className ?? ""}`}>
      <span>{label}</span>
      <input type="checkbox" role="switch" className="switch" name={name} defaultChecked={defaultChecked} />
    </label>
  );
}

export function FormMessage({ message, error }: { message?: string; error?: boolean }) {
  if (!message) return null;
  return (
    <p className="form-message" role={error ? "alert" : "status"} data-error={error ? "" : undefined}>
      {error ? <CircleAlert size={18} aria-hidden="true" /> : <CircleCheck size={18} aria-hidden="true" />}
      {message}
    </p>
  );
}
