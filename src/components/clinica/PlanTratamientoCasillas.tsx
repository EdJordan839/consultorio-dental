import React, { useState } from "react";
import { SUBDIVISIONES_PROFILAXIS, ESPECIALIDADES_INTERCONSULTA } from "@/data/exploracion";
import { Check, ChevronDown, Plus, Search, Sparkles, UserCheck, X } from "lucide-react";

interface PlanTratamientoCasillasProps {
  options: string[];
  values: string[];
  onToggle: (v: string) => void;
  subdivisionesProfilaxis: string[];
  onToggleSubdivisionProfilaxis: (sub: string) => void;
  onSetSubdivisionesProfilaxis: (subs: string[]) => void;
  especialidadesInterconsulta: string[];
  onToggleEspecialidadInterconsulta: (esp: string) => void;
  onSetEspecialidadesInterconsulta: (esps: string[]) => void;
  soloSeleccionadosEnImpresion?: boolean;
}

export function PlanTratamientoCasillas({
  options,
  values,
  onToggle,
  subdivisionesProfilaxis,
  onToggleSubdivisionProfilaxis,
  onSetSubdivisionesProfilaxis,
  especialidadesInterconsulta,
  onToggleEspecialidadInterconsulta,
  onSetEspecialidadesInterconsulta,
  soloSeleccionadosEnImpresion = true,
}: PlanTratamientoCasillasProps) {
  const [filtro, setFiltro] = useState("");
  const [dropdownEspecialidad, setDropdownEspecialidad] = useState("");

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

  const tieneProfilaxisCuadrantes = isChecked("Profilaxis bajo anestesia local por cuadrante");
  const tieneInterconsulta = isChecked("Interconsulta con especialista");

  const opcionesFiltradas = options.filter((o) =>
    o.toLowerCase().includes(filtro.toLowerCase().trim()),
  );

  const seleccionados = options.filter(isChecked);

  return (
    <div className="space-y-2">
      {/* Buscador rápido de tratamientos (en pantalla) */}
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar en el plan de tratamiento..."
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className="h-7 w-full rounded border border-input bg-background pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {filtro && (
            <button
              type="button"
              onClick={() => setFiltro("")}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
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

      {/* Grid principal de casillas (En pantalla) */}
      <div className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2 lg:grid-cols-3 print:hidden">
        {opcionesFiltradas.map((o) => {
          const checked = isChecked(o);
          const isProfilaxisCuad = o === "Profilaxis bajo anestesia local por cuadrante";
          const isInterconsulta = o === "Interconsulta con especialista";

          return (
            <div
              key={o}
              className={`rounded border transition-all ${
                checked
                  ? "border-primary/40 bg-primary/5 shadow-xs"
                  : "border-transparent hover:bg-muted/50"
              }`}
            >
              <label
                className={`flex cursor-pointer select-none items-start gap-1.5 p-1.5 text-xs touch-manipulation ${
                  checked ? "font-semibold text-foreground" : "text-foreground"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => handleToggle(o)}
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-primary"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={checked ? "font-bold text-foreground" : "text-foreground"}>
                      {o}
                    </span>
                    {isProfilaxisCuad && subdivisionesProfilaxis.length > 0 && (
                      <span className="rounded-full bg-primary/20 px-1.5 py-0.2 text-[10px] font-bold text-primary">
                        {subdivisionesProfilaxis.length} selec.
                      </span>
                    )}
                    {isInterconsulta && especialidadesInterconsulta.length > 0 && (
                      <span className="rounded-full bg-indigo-100 px-1.5 py-0.2 text-[10px] font-bold text-indigo-700">
                        {especialidadesInterconsulta.length} esp.
                      </span>
                    )}
                  </div>
                </div>
              </label>

              {/* Panel expandido para Profilaxis por cuadrante */}
              {isProfilaxisCuad && checked && (
                <div className="mx-1.5 mb-1.5 rounded border border-primary/20 bg-background/90 p-2 text-xs">
                  <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-foreground">
                    <span className="font-semibold text-primary">
                      Subdivisiones de cuadrante / arcada:
                    </span>
                    <div className="flex items-center gap-1 text-[10px]">
                      <button
                        type="button"
                        onClick={() =>
                          onSetSubdivisionesProfilaxis([
                            "Cuadrante I",
                            "Cuadrante II",
                            "Cuadrante III",
                            "Cuadrante IV",
                          ])
                        }
                        className="text-primary hover:underline"
                      >
                        4 Cuadrantes
                      </button>
                      <span className="text-muted-foreground">•</span>
                      <button
                        type="button"
                        onClick={() => onSetSubdivisionesProfilaxis([])}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        Limpiar
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
                    {SUBDIVISIONES_PROFILAXIS.map((sub) => {
                      const activa = subdivisionesProfilaxis.includes(sub);
                      return (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => onToggleSubdivisionProfilaxis(sub)}
                          className={`flex items-center justify-center gap-1 rounded border px-1.5 py-1 text-[11px] font-medium transition-colors ${
                            activa
                              ? "border-primary bg-primary text-primary-foreground font-semibold"
                              : "border-input bg-card text-foreground hover:bg-muted"
                          }`}
                        >
                          {activa && <Check className="h-3 w-3 shrink-0" />}
                          <span>{sub}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Panel expandido para Interconsulta con especialista */}
              {isInterconsulta && checked && (
                <div className="mx-1.5 mb-1.5 rounded border border-indigo-200 bg-background/95 p-2 text-xs">
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-indigo-900">
                      Especialidades requeridas (selección múltiple):
                    </span>
                    {especialidadesInterconsulta.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onSetEspecialidadesInterconsulta([])}
                        className="text-[10px] text-muted-foreground hover:text-foreground"
                      >
                        Limpiar
                      </button>
                    )}
                  </div>

                  {/* Chips interactivos de especialidades */}
                  <div className="flex flex-wrap gap-1">
                    {ESPECIALIDADES_INTERCONSULTA.map((esp) => {
                      const activa = especialidadesInterconsulta.includes(esp);
                      return (
                        <button
                          key={esp}
                          type="button"
                          onClick={() => onToggleEspecialidadInterconsulta(esp)}
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                            activa
                              ? "border-indigo-600 bg-indigo-600 text-white font-semibold"
                              : "border-indigo-200 bg-indigo-50/70 text-indigo-950 hover:bg-indigo-100"
                          }`}
                        >
                          {activa ? (
                            <Check className="h-3 w-3 shrink-0" />
                          ) : (
                            <Plus className="h-2.5 w-2.5 shrink-0 opacity-70" />
                          )}
                          <span>{esp}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selector desplegable alternativo para facilitar en pantallas táctiles */}
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="shrink-0 text-[10px] text-muted-foreground">
                      O seleccionar:
                    </span>
                    <select
                      value={dropdownEspecialidad}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val) {
                          if (!especialidadesInterconsulta.includes(val)) {
                            onToggleEspecialidadInterconsulta(val);
                          }
                          setDropdownEspecialidad("");
                        }
                      }}
                      className="h-6 flex-1 rounded border border-input bg-card px-1.5 text-[11px] text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="">Añadir especialidad de la lista...</option>
                      {ESPECIALIDADES_INTERCONSULTA.map((esp) => (
                        <option
                          key={esp}
                          value={esp}
                          disabled={especialidadesInterconsulta.includes(esp)}
                        >
                          {esp} {especialidadesInterconsulta.includes(esp) ? "(✓ Ya agregada)" : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Resumen interactivo de sub-selecciones destacadas (En pantalla) */}
      {(tieneProfilaxisCuadrantes || tieneInterconsulta) && (
        <div className="rounded border border-border/70 bg-muted/30 p-2 text-xs print:hidden">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-semibold text-foreground">
              Detalle de tratamientos parametrizados:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {tieneProfilaxisCuadrantes && (
                <div className="flex items-center gap-1 text-[11px]">
                  <strong className="text-primary">Profilaxis anestesia:</strong>
                  {subdivisionesProfilaxis.length > 0 ? (
                    <span className="font-medium text-foreground">
                      {subdivisionesProfilaxis.join(", ")}
                    </span>
                  ) : (
                    <span className="italic text-muted-foreground">
                      (Sin cuadrantes seleccionados - haga clic en la casilla para asignar)
                    </span>
                  )}
                </div>
              )}

              {tieneInterconsulta && (
                <div className="flex items-center gap-1 text-[11px]">
                  <strong className="text-indigo-800">Interconsulta:</strong>
                  {especialidadesInterconsulta.length > 0 ? (
                    <span className="font-medium text-foreground">
                      {especialidadesInterconsulta.join(", ")}
                    </span>
                  ) : (
                    <span className="italic text-muted-foreground">
                      (Sin especialidades asignadas)
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Vista de Impresión Profesional */}
      <div className="hidden print:block">
        {soloSeleccionadosEnImpresion ? (
          seleccionados.length > 0 ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[7.2pt] leading-tight text-black">
              {seleccionados.map((o) => {
                let textoImpresion = o;
                if (o === "Profilaxis bajo anestesia local por cuadrante") {
                  if (subdivisionesProfilaxis.length > 0) {
                    textoImpresion = `Profilaxis bajo anestesia local: ${subdivisionesProfilaxis.join(", ")}`;
                  }
                } else if (o === "Interconsulta con especialista") {
                  if (especialidadesInterconsulta.length > 0) {
                    textoImpresion = `Interconsulta con especialista: ${especialidadesInterconsulta.join(", ")}`;
                  }
                }

                return (
                  <span key={o} className="inline-flex items-center gap-1 font-bold">
                    <span className="inline-flex h-2.5 w-2.5 shrink-0 items-center justify-center rounded-xs bg-black text-[5.5pt] font-black leading-none text-white">
                      ✓
                    </span>
                    <span>{textoImpresion}</span>
                  </span>
                );
              })}
            </div>
          ) : (
            <div className="text-[7pt] italic text-black/60">
              (Sin tratamientos seleccionados en el plan)
            </div>
          )
        ) : (
          <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 sm:grid-cols-3">
            {options.map((o) => {
              const checked = isChecked(o);
              let textoImpresion = o;
              if (
                o === "Profilaxis bajo anestesia local por cuadrante" &&
                subdivisionesProfilaxis.length > 0
              ) {
                textoImpresion = `${o} (${subdivisionesProfilaxis.join(", ")})`;
              }
              if (
                o === "Interconsulta con especialista" &&
                especialidadesInterconsulta.length > 0
              ) {
                textoImpresion = `${o} (${especialidadesInterconsulta.join(", ")})`;
              }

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
                  <span className={checked ? "font-bold text-black" : "text-black/80"}>
                    {textoImpresion}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
