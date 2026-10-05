import { useEffect, useRef, useState, type ReactNode } from "react";
import { Search, X } from "lucide-react";

export function Seccion({
  titulo,
  children,
  className = "",
}: {
  titulo: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-md border border-border bg-card shadow-xs print:rounded-none print:border-black print:break-inside-avoid print:shadow-none ${className}`}
    >
      <h2 className="rounded-t-md border-b border-border bg-secondary/80 px-2.5 py-0.5 sm:py-1 text-xs font-bold uppercase tracking-wider text-secondary-foreground print:px-1.5 print:py-0.5 print:text-[7pt]">
        {titulo}
      </h2>
      <div className="space-y-1 p-1.5 sm:p-2 print:p-0.5">{children}</div>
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
    <div className={`flex flex-col gap-0.5 print:gap-0 ${className}`}>
      <span className="text-xs font-medium text-muted-foreground print:text-[7pt] print:font-semibold print:leading-tight print:text-black">
        {label}
      </span>
      {children}
    </div>
  );
}

const inputBase =
  "w-full rounded border border-input bg-background px-2 py-1 text-xs sm:text-sm text-foreground outline-none transition-colors focus:border-ring focus:ring-1 focus:ring-ring/40";

export function Texto({
  autoComplete = "off",
  autoCorrect = "off",
  autoCapitalize = "sentences",
  spellCheck = false,
  className = "",
  value = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <>
      <input
        autoComplete={autoComplete}
        autoCorrect={autoCorrect}
        autoCapitalize={autoCapitalize}
        spellCheck={spellCheck}
        value={value}
        {...props}
        className={`${inputBase} print:hidden ${className}`}
      />
      <div
        suppressHydrationWarning
        className={`hidden min-h-[14px] max-h-[16px] w-full border-b border-black px-0.5 py-0 text-[7pt] leading-tight text-black truncate whitespace-nowrap overflow-hidden print:block ${className}`}
      >
        {value ? String(value) : "\u00A0"}
      </div>
    </>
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
  value = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { tipo?: "numero" | "telefono" }) {
  const esTel = tipo === "telefono";
  return (
    <>
      <input
        autoComplete={autoComplete}
        autoCorrect={autoCorrect}
        autoCapitalize={autoCapitalize}
        spellCheck={spellCheck}
        value={value}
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
        className={`${inputBase} print:hidden ${className}`}
      />
      <div
        suppressHydrationWarning
        className={`hidden min-h-[14px] max-h-[16px] w-full border-b border-black px-0.5 py-0 text-[7pt] leading-tight text-black truncate whitespace-nowrap overflow-hidden print:block ${className}`}
      >
        {value ? String(value) : "\u00A0"}
      </div>
    </>
  );
}

export function AreaTexto({
  autoComplete = "off",
  autoCorrect = "off",
  autoCapitalize = "sentences",
  spellCheck = false,
  className = "",
  rows = 3,
  value = "",
  onChange,
  placeholder = "",
  limiteSugerido = 250,
  mostrarAvisoLimite = true,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  limiteSugerido?: number;
  mostrarAvisoLimite?: boolean;
}) {
  const strVal = value ? String(value) : "";
  const esLargo = strVal.length > limiteSugerido;
  const esMuyLargo = strVal.length > limiteSugerido * 1.8;

  return (
    <div className="w-full">
      <textarea
        rows={rows}
        autoComplete={autoComplete}
        autoCorrect={autoCorrect}
        autoCapitalize={autoCapitalize}
        spellCheck={spellCheck}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        {...props}
        className={`${inputBase} print:hidden ${className}`}
      />
      {mostrarAvisoLimite && (
        <div className="mt-1 print:hidden">
          {esLargo ? (
            <div className="flex items-start gap-1.5 rounded bg-amber-500/10 px-2 py-1 text-[11px] text-amber-800 dark:text-amber-300 border border-amber-500/20">
              <span className="shrink-0 font-bold">⚠️</span>
              <div className="flex-1">
                <p className="font-semibold leading-tight">
                  Texto extenso ({strVal.length}/{limiteSugerido} caracteres sugeridos)
                </p>
                <p className="text-[10px] leading-tight text-amber-700/90 dark:text-amber-400/90">
                  Para que quepa en 1 sola hoja carta sin recortarse, se compactará automáticamente
                  al imprimir. Te sugerimos resumir los puntos clave.
                </p>
              </div>
            </div>
          ) : strVal.length > 0 ? (
            <div className="flex justify-end text-[10px] text-muted-foreground">
              <span>
                {strVal.length}/{limiteSugerido} caracteres (extensión óptima)
              </span>
            </div>
          ) : null}
        </div>
      )}
      <div
        className={`hidden w-full border-b border-black/80 px-0.5 py-0 ${
          esMuyLargo
            ? "text-[6.2pt] leading-[1.04]"
            : esLargo
              ? "text-[6.8pt] leading-[1.08]"
              : "text-[7.2pt] leading-tight"
        } text-black whitespace-pre-wrap break-words print:block ${className}`}
      >
        {strVal || ""}
      </div>
    </div>
  );
}

/** Área de texto autoajustable y compacta para antecedentes y notas: no corta el texto horizontalmente ni en impresión */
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
  mostrarPlaceholderEnImpresion = false,
  limiteSugerido,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  mostrarPlaceholderEnImpresion?: boolean;
  limiteSugerido?: number;
}) {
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

  const strVal = value ? String(value) : "";
  const esLargo = limiteSugerido ? strVal.length > limiteSugerido : strVal.length > 200;

  return (
    <div className="w-full">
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
        className={`${inputBase} min-h-[34px] resize-none overflow-hidden py-1.5 leading-snug break-words print:hidden ${className}`}
        {...props}
      />
      {limiteSugerido && esLargo && (
        <div className="mt-1 flex items-center gap-1 rounded bg-amber-500/10 px-1.5 py-0.5 text-[10.5px] text-amber-800 dark:text-amber-300 border border-amber-500/20 print:hidden">
          <span>
            ⚠️ Nota extensa ({strVal.length}/{limiteSugerido} car.)
          </span>
        </div>
      )}
      <div
        className={`hidden min-h-[14px] w-full border-b border-black px-0.5 py-0 ${
          esLargo ? "text-[6.5pt] leading-[1.06]" : "text-[7.2pt] leading-tight"
        } text-black whitespace-pre-wrap break-words print:block ${className}`}
      >
        {strVal ? strVal : mostrarPlaceholderEnImpresion && placeholder ? placeholder : "\u00A0"}
      </div>
    </div>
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
    <>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputBase} print:hidden ${className}`}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <div
        className={`hidden min-h-[16px] w-full border-b border-black px-0.5 py-0.5 text-[7.8pt] leading-tight text-black whitespace-pre-wrap break-words print:block ${className}`}
      >
        {value ? String(value) : "\u00A0"}
      </div>
    </>
  );
}

export function SelectorSiNo({
  value,
  onChange,
  className = "",
  colorSi = "bg-orange-500 text-white font-bold shadow-xs hover:bg-orange-600",
  colorNo = "bg-emerald-600 text-white font-bold shadow-xs hover:bg-emerald-700",
}: {
  value: string;
  onChange: (v: string) => void;
  className?: string;
  colorSi?: string;
  colorNo?: string;
}) {
  return (
    <div
      className={`inline-flex shrink-0 select-none items-center rounded-md border border-input bg-background/90 p-0.5 shadow-xs touch-manipulation print:border-none print:bg-transparent print:p-0 print:gap-1 ${className}`}
    >
      <button
        type="button"
        onClick={() => onChange(value === "Si" ? "" : "Si")}
        className={`rounded px-2.5 py-0.5 text-xs font-semibold transition-colors ${
          value === "Si"
            ? `${colorSi} print:border print:border-black print:bg-black print:text-white print:font-bold`
            : "text-muted-foreground hover:bg-accent hover:text-foreground print:border print:border-neutral-300 print:text-neutral-400"
        } print:px-1.5 print:py-0 print:text-[6.2pt]`}
      >
        {value === "Si" ? "✓ Sí" : "Sí"}
      </button>
      <button
        type="button"
        onClick={() => onChange(value === "No" ? "" : "No")}
        className={`rounded px-2.5 py-0.5 text-xs font-semibold transition-colors ${
          value === "No"
            ? `${colorNo} print:border print:border-black print:bg-neutral-200 print:text-black print:font-bold`
            : "text-muted-foreground hover:bg-accent hover:text-foreground print:border print:border-neutral-300 print:text-neutral-400"
        } print:px-1.5 print:py-0 print:text-[6.2pt]`}
      >
        {value === "No" ? "✓ No" : "No"}
      </button>
    </div>
  );
}

export function SelectorSiNoNA({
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
      className={`inline-flex shrink-0 select-none items-center rounded-md border border-input bg-background/90 p-0.5 shadow-xs touch-manipulation print:border-none print:bg-transparent print:p-0 print:gap-1 ${className}`}
    >
      <button
        type="button"
        onClick={() => onChange(value === "Si" ? "" : "Si")}
        className={`rounded px-2 py-0.5 text-xs font-semibold transition-colors ${
          value === "Si"
            ? "bg-orange-500 text-white font-bold shadow-xs hover:bg-orange-600 print:border print:border-black print:bg-black print:text-white print:font-bold"
            : "text-muted-foreground hover:bg-accent hover:text-foreground print:border print:border-neutral-300 print:text-neutral-400"
        } print:px-1 print:py-0 print:text-[6pt]`}
      >
        {value === "Si" ? "✓ Sí" : "Sí"}
      </button>
      <button
        type="button"
        onClick={() => onChange(value === "No" ? "" : "No")}
        className={`rounded px-2 py-0.5 text-xs font-semibold transition-colors ${
          value === "No"
            ? "bg-emerald-600 text-white font-bold shadow-xs hover:bg-emerald-700 print:border print:border-black print:bg-neutral-200 print:text-black print:font-bold"
            : "text-muted-foreground hover:bg-accent hover:text-foreground print:border print:border-neutral-300 print:text-neutral-400"
        } print:px-1 print:py-0 print:text-[6pt]`}
      >
        {value === "No" ? "✓ No" : "No"}
      </button>
      <button
        type="button"
        onClick={() => onChange(value === "N/A" ? "" : "N/A")}
        className={`rounded px-2 py-0.5 text-xs font-semibold transition-colors ${
          value === "N/A"
            ? "bg-slate-700 text-white font-bold shadow-xs hover:bg-slate-800 print:border print:border-black print:bg-neutral-300 print:text-black print:font-bold"
            : "text-muted-foreground hover:bg-accent hover:text-foreground print:border print:border-neutral-300 print:text-neutral-400"
        } print:px-1 print:py-0 print:text-[6pt]`}
      >
        {value === "N/A" ? "✓ N/A" : "N/A"}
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
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 print:flex-nowrap print:gap-x-1.5 print:gap-y-0 print:shrink-0">
      {options.map((o) => {
        const seleccionado = value === o;
        return (
          <label
            key={o}
            className="flex cursor-pointer select-none items-center gap-1 text-xs text-foreground touch-manipulation print:gap-0.5 print:text-[6.8pt] print:leading-tight"
          >
            <input
              type="radio"
              name={name}
              checked={seleccionado}
              onChange={() => onChange(o)}
              className="h-3 w-3 accent-primary print:hidden"
            />
            {/* Indicador visual de impresión: círculo completamente negro sólido */}
            <span
              className={`hidden h-2 w-2 shrink-0 rounded-full border border-black print:inline-flex ${
                seleccionado ? "bg-black" : "bg-white"
              }`}
            />
            <span className={seleccionado ? "font-bold text-black" : "text-foreground"}>{o}</span>
          </label>
        );
      })}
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
    <div className="grid grid-cols-1 items-center gap-1 border-b border-border/50 py-1 last:border-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-2.5 print:grid-cols-[1fr_auto] print:gap-1 print:border-border/30 print:py-[1px]">
      <span className="text-xs sm:text-sm font-medium text-foreground print:text-[6.8pt] print:leading-tight">
        {label}
      </span>
      <Opciones name={name} options={options} value={value} onChange={onChange} />
      {extra}
    </div>
  );
}

export function OpcionesMultiples({
  options,
  values,
  onChange,
}: {
  options: string[];
  values: string[];
  onChange: (newValues: string[]) => void;
}) {
  const handleToggle = (o: string) => {
    if (values.includes(o)) {
      onChange(values.filter((x) => x !== o));
    } else {
      onChange([...values, o]);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 print:flex-nowrap print:gap-x-1.5 print:gap-y-0 print:shrink-0">
      {options.map((o) => {
        const seleccionado = values.includes(o);
        return (
          <label
            key={o}
            className="flex cursor-pointer select-none items-center gap-1 text-xs text-foreground touch-manipulation print:gap-0.5 print:text-[6.8pt] print:leading-tight"
          >
            <input
              type="checkbox"
              checked={seleccionado}
              onChange={() => handleToggle(o)}
              className="sr-only"
            />
            {/* Círculo interactivo en pantalla que luce exactamente como el botón circular de opciones */}
            <span
              aria-hidden="true"
              className={`flex h-3 w-3 shrink-0 items-center justify-center rounded-full border transition-all print:hidden ${
                seleccionado
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-muted-foreground/60 bg-background hover:border-primary"
              }`}
            >
              {seleccionado && <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />}
            </span>
            {/* Indicador visual de impresión: círculo completamente negro sólido */}
            <span
              aria-hidden="true"
              className={`hidden h-2 w-2 shrink-0 rounded-full border border-black print:inline-flex ${
                seleccionado ? "bg-black" : "bg-white"
              }`}
            />
            <span className={seleccionado ? "font-bold text-black" : "text-foreground"}>{o}</span>
          </label>
        );
      })}
    </div>
  );
}

export function FilaOpcionesMultiples({
  label,
  options,
  values,
  onChange,
  extra,
}: {
  label: string;
  options: string[];
  values: string[];
  onChange: (v: string[]) => void;
  extra?: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 items-center gap-1 border-b border-border/50 py-1 last:border-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-2.5 print:grid-cols-[1fr_auto] print:gap-1 print:border-border/30 print:py-[1px]">
      <span className="text-xs sm:text-sm font-medium text-foreground print:text-[6.8pt] print:leading-tight">
        {label}
      </span>
      <OpcionesMultiples options={options} values={values} onChange={onChange} />
      {extra}
    </div>
  );
}

export function CasillasMultiples({
  options,
  values,
  onToggle,
  soloSeleccionadosEnImpresion = true,
  mostrarBuscador = true,
  placeholderBuscador = "Buscar en diagnóstico...",
}: {
  options: string[];
  values: string[];
  onToggle: (v: string) => void;
  soloSeleccionadosEnImpresion?: boolean;
  mostrarBuscador?: boolean;
  placeholderBuscador?: string;
}) {
  const [filtro, setFiltro] = useState("");

  const isChecked = (o: string) => {
    if (values.includes(o)) return true;
    const oNorm = o.includes("=") ? o.split("=")[1].trim().toLowerCase() : o.toLowerCase();
    return values.some((v) => {
      const vNorm = v.includes("=") ? v.split("=")[1].trim().toLowerCase() : v.toLowerCase();
      return vNorm === oNorm;
    });
  };

  const handleToggle = (o: string) => {
    const oNorm = o.includes("=") ? o.split("=")[1].trim().toLowerCase() : o.toLowerCase();
    const existing = values.find((v) => {
      if (v === o) return true;
      const vNorm = v.includes("=") ? v.split("=")[1].trim().toLowerCase() : v.toLowerCase();
      return vNorm === oNorm;
    });
    if (existing) {
      onToggle(existing);
    } else {
      onToggle(o);
    }
  };

  const opcionesFiltradas = options.filter((o) =>
    o.toLowerCase().includes(filtro.toLowerCase().trim()),
  );

  const seleccionados = options.filter(isChecked);

  return (
    <div className="space-y-2 print:space-y-0">
      {/* Buscador rápido de diagnóstico (en pantalla) */}
      {mostrarBuscador && (
        <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder={placeholderBuscador}
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              className="h-7 w-full rounded border border-input bg-background pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
            {filtro && (
              <button
                type="button"
                onClick={() => setFiltro("")}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
                title="Limpiar búsqueda"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {filtro && (
            <span className="text-[11px] text-muted-foreground">
              Mostrando {opcionesFiltradas.length} de {options.length} opciones
            </span>
          )}
        </div>
      )}

      {/* Vista en pantalla: cuadrícula interactiva filtrable */}
      <div className="grid grid-cols-1 gap-x-4 gap-y-0.5 sm:grid-cols-2 lg:grid-cols-3 print:hidden">
        {opcionesFiltradas.map((o) => {
          const checked = isChecked(o);
          return (
            <label
              key={o}
              className={`flex cursor-pointer select-none items-center gap-1.5 rounded px-1.5 py-0.5 text-xs transition-colors touch-manipulation ${
                checked
                  ? "bg-primary/10 font-semibold text-foreground ring-1 ring-primary/30"
                  : "text-foreground hover:bg-muted/60"
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => handleToggle(o)}
                className="h-3.5 w-3.5 accent-primary"
              />
              <span className={checked ? "font-bold text-foreground" : "text-foreground"}>{o}</span>
            </label>
          );
        })}
        {opcionesFiltradas.length === 0 && (
          <div className="col-span-full py-2 text-center text-xs text-muted-foreground italic">
            No se encontraron opciones para &quot;{filtro}&quot;
          </div>
        )}
      </div>

      {/* Vista de impresión profesional: SIN ALTERAR */}
      <div className="hidden print:block">
        {soloSeleccionadosEnImpresion ? (
          seleccionados.length > 0 ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[7.2pt] leading-tight text-black">
              {seleccionados.map((o) => (
                <span key={o} className="inline-flex items-center gap-1 font-bold">
                  <span className="inline-flex h-2.5 w-2.5 shrink-0 items-center justify-center rounded-xs bg-black text-[5.5pt] font-black leading-none text-white">
                    ✓
                  </span>
                  <span>{o}</span>
                </span>
              ))}
            </div>
          ) : (
            <div className="text-[7pt] italic text-black/60">(Sin casillas seleccionadas)</div>
          )
        ) : (
          <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 sm:grid-cols-3">
            {options.map((o) => {
              const checked = values.includes(o);
              return (
                <label
                  key={o}
                  className="flex items-center gap-1 text-[6.8pt] leading-tight text-black"
                >
                  <span
                    className={`inline-flex h-2.5 w-2.5 shrink-0 items-center justify-center rounded-xs border border-black text-[5.5pt] font-black leading-none ${
                      checked ? "bg-black font-bold text-white" : "bg-white"
                    }`}
                  >
                    {checked ? "✓" : ""}
                  </span>
                  <span className={checked ? "font-bold text-black" : "text-black/80"}>{o}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>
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

  const manejarCambio = (nuevoDiaRaw?: string, nuevoMesRaw?: string, nuevoAnioRaw?: string) => {
    const nuevoDia = nuevoDiaRaw ?? "";
    const nuevoMes = nuevoMesRaw ?? "";
    const nuevoAnio = nuevoAnioRaw ?? "";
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
          className={`${inputBase} cursor-pointer px-1 py-1.5 text-xs md:text-sm h-full min-h-[34px]`}
          title="Día de nacimiento"
        >
          <option value="">Día</option>
          {DIAS.map((d) => (
            <option key={d} value={d}>
              {parseInt(d, 10)}
            </option>
          ))}
        </select>

        <div className="relative w-full">
          <div
            className={`${inputBase} flex items-center justify-between px-1.5 py-1.5 text-xs md:text-sm pointer-events-none truncate select-none h-full min-h-[34px]`}
          >
            <span className={`truncate ${!mes ? "text-muted-foreground" : "text-foreground"}`}>
              {mes ? MESES.find((m) => m.val === mes)?.completo || mes : "Mes"}
            </span>
            <span className="text-[9px] opacity-60 ml-0.5 shrink-0">▼</span>
          </div>
          <select
            value={mes}
            onChange={(e) => manejarCambio(dia, e.target.value, anio)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-xs md:text-sm"
            title="Mes de nacimiento"
          >
            <option value="">Mes</option>
            {MESES.map((m) => (
              <option key={m.val} value={m.val}>
                {m.val} - {m.completo}
              </option>
            ))}
          </select>
        </div>

        <select
          value={anio}
          onChange={(e) => manejarCambio(dia, mes, e.target.value)}
          className={`${inputBase} cursor-pointer px-1 py-1.5 text-xs md:text-sm h-full min-h-[34px]`}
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

      {/* Vista de impresión: texto limpio y perfectamente encuadrado con la misma línea y tipografía */}
      <div className="hidden min-h-[16px] w-full border-b border-black/80 px-0.5 py-0 text-[7.8pt] leading-tight text-black whitespace-pre-wrap break-words print:block">
        {textoImpresion}
      </div>
    </div>
  );
}
