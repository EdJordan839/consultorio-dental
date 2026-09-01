import { useEffect, useRef, useState, type ReactNode } from "react";

export function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-card print:break-inside-avoid">
      <h2 className="rounded-t-lg border-b border-border bg-secondary px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-secondary-foreground print:px-2 print:py-0.5">
        {titulo}
      </h2>
      <div className="space-y-2.5 p-3 sm:p-3.5 print:p-1.5">{children}</div>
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
    <div className={`flex flex-col gap-0.5 ${className}`}>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

const inputBase =
  "w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-sm text-foreground outline-none transition-colors focus:border-ring focus:ring-2 focus:ring-ring/30";

export function Texto({
  autoComplete = "off",
  autoCorrect = "off",
  autoCapitalize = "sentences",
  spellCheck = false,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      autoComplete={autoComplete}
      autoCorrect={autoCorrect}
      autoCapitalize={autoCapitalize}
      spellCheck={spellCheck}
      {...props}
      className={`${inputBase} ${className}`}
    />
  );
}

/** Campo que abre el teclado numérico en celular/tablet. */
export function TextoNumerico({
  tipo = "numero",
  autoComplete = "off",
  autoCorrect = "off",
  autoCapitalize = "off",
  spellCheck = false,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { tipo?: "numero" | "telefono" }) {
  const esTel = tipo === "telefono";
  return (
    <input
      autoComplete={autoComplete}
      autoCorrect={autoCorrect}
      autoCapitalize={autoCapitalize}
      spellCheck={spellCheck}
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
      className={`${inputBase} ${className}`}
    />
  );
}

export function AreaTexto({
  autoComplete = "off",
  autoCorrect = "off",
  autoCapitalize = "sentences",
  spellCheck = false,
  className = "",
  rows = 3,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={rows}
      autoComplete={autoComplete}
      autoCorrect={autoCorrect}
      autoCapitalize={autoCapitalize}
      spellCheck={spellCheck}
      {...props}
      className={`${inputBase} ${className}`}
    />
  );
}

/** Área de texto autoajustable y compacta para antecedentes y notas: no corta el texto horizontalmente */
export function AreaTextoCompacta({
  autoComplete = "off",
  autoCorrect = "off",
  autoCapitalize = "sentences",
  spellCheck = false,
  className = "",
  rows = 1,
  value = "",
  onChange,
  placeholder = "",
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const ajustarAltura = () => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      const scrollH = el.scrollHeight;
      if (scrollH > 0) {
        el.style.height = `${scrollH}px`;
      }
    }
  };

  useEffect(() => {
    ajustarAltura();
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      rows={rows}
      value={value}
      onChange={(e) => {
        ajustarAltura();
        onChange?.(e);
      }}
      placeholder={placeholder}
      autoComplete={autoComplete}
      autoCorrect={autoCorrect}
      autoCapitalize={autoCapitalize}
      spellCheck={spellCheck}
      className={`${inputBase} min-h-[34px] resize-none overflow-hidden py-1.5 leading-snug break-words print:min-h-0 print:py-0.5 print:text-[6.5pt] ${className}`}
      {...props}
    />
  );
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
      className={`inline-flex shrink-0 select-none items-center rounded-md border border-input bg-background/90 p-0.5 shadow-xs touch-manipulation ${className}`}
    >
      <button
        type="button"
        onClick={() => onChange(value === "Si" ? "" : "Si")}
        className={`rounded px-2.5 py-0.5 text-xs font-semibold transition-colors print:px-1.5 print:py-0 print:text-[7pt] ${
          value === "Si"
            ? "bg-orange-500 text-white font-bold shadow-xs hover:bg-orange-600 print:border print:border-black print:bg-black print:text-white"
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
            ? "bg-emerald-600 text-white font-bold shadow-xs hover:bg-emerald-700 print:border print:border-black print:bg-gray-200 print:text-black"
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
        <label
          key={o}
          className="flex cursor-pointer select-none items-center gap-1.5 text-sm text-foreground touch-manipulation"
        >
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
        <label
          key={o}
          className="flex cursor-pointer select-none items-center gap-2 text-sm text-foreground touch-manipulation"
        >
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

const MESES = [
  { val: "01", nombre: "Ene", completo: "Enero" },
  { val: "02", nombre: "Feb", completo: "Febrero" },
  { val: "03", nombre: "Mar", completo: "Marzo" },
  { val: "04", nombre: "Abr", completo: "Abril" },
  { val: "05", nombre: "May", completo: "Mayo" },
  { val: "06", nombre: "Jun", completo: "Junio" },
  { val: "07", nombre: "Jul", completo: "Julio" },
  { val: "08", nombre: "Ago", completo: "Agosto" },
  { val: "09", nombre: "Sep", completo: "Septiembre" },
  { val: "10", nombre: "Oct", completo: "Octubre" },
  { val: "11", nombre: "Nov", completo: "Noviembre" },
  { val: "12", nombre: "Dic", completo: "Diciembre" },
];

const DIAS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0"));
const ANIO_ACTUAL = new Date().getFullYear();
const ANIOS = Array.from({ length: 110 }, (_, i) => String(ANIO_ACTUAL - i));

export function SelectorFechaNacimiento({
  value,
  onChange,
  className = "",
}: {
  value: string;
  onChange: (fechaIso: string, edadCalculada?: string) => void;
  className?: string;
}) {
  const [dia, setDia] = useState(() => {
    if (!value) return "";
    const p = value.split("-");
    return p.length === 3 && p[2] !== "DD" ? p[2] : "";
  });
  const [mes, setMes] = useState(() => {
    if (!value) return "";
    const p = value.split("-");
    return p.length >= 2 && p[1] !== "MM" ? p[1] : "";
  });
  const [anio, setAnio] = useState(() => {
    if (!value) return "";
    const p = value.split("-");
    return p.length >= 1 && p[0] !== "AAAA" ? p[0] : "";
  });

  // Sincronizar si cambia desde afuera (ej. limpiar formulario al imprimir)
  useEffect(() => {
    if (!value) {
      setDia("");
      setMes("");
      setAnio("");
      return;
    }
    const p = value.split("-");
    if (p.length === 3) {
      if (p[0] !== "AAAA") setAnio(p[0]);
      if (p[1] !== "MM") setMes(p[1]);
      if (p[2] !== "DD") setDia(p[2]);
    }
  }, [value]);

  const calcularEdad = (d: string, m: string, a: string) => {
    const diaN = parseInt(d, 10);
    const mesN = parseInt(m, 10);
    const anioN = parseInt(a, 10);
    if (!diaN || !mesN || !anioN) return undefined;

    const hoy = new Date();
    let edad = hoy.getFullYear() - anioN;
    const mesActual = hoy.getMonth() + 1;
    const diaActual = hoy.getDate();
    if (mesActual < mesN || (mesActual === mesN && diaActual < diaN)) {
      edad--;
    }
    return edad >= 0 && edad <= 125 ? String(edad) : undefined;
  };

  const manejarCambio = (nuevoDia: string, nuevoMes: string, nuevoAnio: string) => {
    setDia(nuevoDia);
    setMes(nuevoMes);
    setAnio(nuevoAnio);

    if (!nuevoDia && !nuevoMes && !nuevoAnio) {
      onChange("", undefined);
      return;
    }

    const iso = `${nuevoAnio || "AAAA"}-${nuevoMes || "MM"}-${nuevoDia || "DD"}`;
    const edad = calcularEdad(nuevoDia, nuevoMes, nuevoAnio);
    onChange(iso, edad);
  };

  const mesTexto = MESES.find((m) => m.val === mes)?.completo || mes;
  const textoImpresion =
    dia && mes && anio
      ? `${dia} / ${mesTexto} / ${anio}`
      : value && !value.includes("AAAA")
        ? value
        : "";

  return (
    <div className={`w-full ${className}`}>
      {/* Vista en pantalla: 3 selectores sencillos y claros */}
      <div className="grid grid-cols-3 gap-1 print:hidden">
        <select
          value={dia}
          onChange={(e) => manejarCambio(e.target.value, mes, anio)}
          className={`${inputBase} cursor-pointer px-1 py-1.5 text-xs md:text-sm`}
          title="Día de nacimiento"
        >
          <option value="">Día</option>
          {DIAS.map((d) => (
            <option key={d} value={d}>
              {parseInt(d, 10)}
            </option>
          ))}
        </select>

        <select
          value={mes}
          onChange={(e) => manejarCambio(dia, e.target.value, anio)}
          className={`${inputBase} cursor-pointer px-1 py-1.5 text-xs md:text-sm`}
          title="Mes de nacimiento"
        >
          <option value="">Mes</option>
          {MESES.map((m) => (
            <option key={m.val} value={m.val}>
              {m.nombre}
            </option>
          ))}
        </select>

        <select
          value={anio}
          onChange={(e) => manejarCambio(dia, mes, e.target.value)}
          className={`${inputBase} cursor-pointer px-1 py-1.5 text-xs md:text-sm`}
          title="Año de nacimiento"
        >
          <option value="">Año</option>
          {ANIOS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      {/* Vista de impresión: texto limpio y perfectamente encuadrado */}
      <div className="hidden h-7 items-center rounded border border-input px-2 text-xs font-medium text-foreground print:flex">
        {textoImpresion}
      </div>
    </div>
  );
}
