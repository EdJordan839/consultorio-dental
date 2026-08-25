import type { ReactNode } from "react";

export function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-card print:break-inside-avoid">
      <h2 className="rounded-t-lg border-b border-border bg-secondary px-4 py-2 text-sm font-semibold uppercase tracking-wide text-secondary-foreground">
        {titulo}
      </h2>
      <div className="space-y-3 p-4">{children}</div>
    </section>
  );
}

export function Campo({
  label,
  children,
  className = "",
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

const inputBase =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/30";

export function Texto(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputBase} ${props.className ?? ""}`} />;
}

/** Campo que abre el teclado numérico en celular/tablet. */
export function TextoNumerico({
  tipo = "numero",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { tipo?: "numero" | "telefono" }) {
  const esTel = tipo === "telefono";
  return (
    <input
      {...props}
      type="text"
      inputMode={esTel ? "tel" : "numeric"}
      pattern={esTel ? "[0-9()+\\-\\s]*" : "[0-9]*"}
      onChange={(e) => {
        const limpio = esTel
          ? e.target.value.replace(/[^0-9()+\-\s]/g, "")
          : e.target.value.replace(/[^0-9]/g, "");
        if (limpio !== e.target.value) e.target.value = limpio;
        props.onChange?.(e);
      }}
      className={`${inputBase} ${props.className ?? ""}`}
    />
  );
}

export function AreaTexto(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={3} {...props} className={`${inputBase} ${props.className ?? ""}`} />;
}

export function Lista({
  options,
  value,
  onChange,
  placeholder = "",
  className = "",
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${inputBase} ${className}`}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

export function SelectorSiNo({
  value,
  onChange,
  className = "",
}: {
  value: string;
  onChange: (v: string) => void;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex shrink-0 items-center rounded-md border border-input bg-background/90 p-0.5 shadow-xs ${className}`}
    >
      <button
        type="button"
        onClick={() => onChange(value === "Si" ? "" : "Si")}
        className={`rounded px-2.5 py-0.5 text-xs font-semibold transition-colors print:px-1.5 print:py-0 print:text-[7pt] ${
          value === "Si"
            ? "bg-destructive text-destructive-foreground shadow-xs print:border print:border-black print:bg-black print:text-white"
            : "text-muted-foreground hover:bg-accent hover:text-foreground"
        }`}
      >
        Sí
      </button>
      <button
        type="button"
        onClick={() => onChange(value === "No" ? "" : "No")}
        className={`rounded px-2.5 py-0.5 text-xs font-semibold transition-colors print:px-1.5 print:py-0 print:text-[7pt] ${
          value === "No"
            ? "border border-border/80 bg-secondary font-bold text-secondary-foreground shadow-xs print:border print:border-black print:bg-gray-200 print:text-black"
            : "text-muted-foreground hover:bg-accent hover:text-foreground"
        }`}
      >
        No
      </button>
    </div>
  );
}

export function Opciones({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1">
      {options.map((o) => (
        <label key={o} className="flex items-center gap-1.5 text-sm text-foreground">
          <input
            type="radio"
            name={name}
            checked={value === o}
            onChange={() => onChange(o)}
            className="h-4 w-4 accent-primary"
          />
          {o}
        </label>
      ))}
    </div>
  );
}

export function FilaOpciones({
  label,
  name,
  options,
  value,
  onChange,
  extra,
}: {
  label: string;
  name: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  extra?: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 items-center gap-1 border-b border-border/60 py-1.5 last:border-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-4">
      <span className="text-sm text-foreground">{label}</span>
      <Opciones name={name} options={options} value={value} onChange={onChange} />
      {extra}
    </div>
  );
}

export function CasillasMultiples({
  options,
  values,
  onToggle,
}: {
  options: string[];
  values: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
      {options.map((o) => (
        <label key={o} className="flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            checked={values.includes(o)}
            onChange={() => onToggle(o)}
            className="h-4 w-4 accent-primary"
          />
          {o}
        </label>
      ))}
    </div>
  );
}
