import { useRef, useState } from "react";
import {
  Plus,
  RotateCcw,
  Trash2,
  Undo2,
  ListPlus,
  ChevronDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { NOMENCLATURA_TRATAMIENTOS } from "@/data/exploracion";

export interface CitaItem {
  id: string;
  texto: string;
}

interface PlaneacionCitasProps {
  citas: CitaItem[];
  setCitas: React.Dispatch<React.SetStateAction<CitaItem[]>>;
}

export function PlaneacionCitas({ citas, setCitas }: PlaneacionCitasProps) {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const [indiceActivo, setIndiceActivo] = useState<number>(0);
  const [mostrarSelectorTratamiento, setMostrarSelectorTratamiento] = useState<number | null>(null);

  const enfocarCita = (index: number) => {
    setIndiceActivo(index);
    setTimeout(() => {
      const input = inputsRef.current[index];
      if (input) {
        input.focus();
      }
    }, 50);
  };

  const handleTextoChange = (index: number, nuevoTexto: string) => {
    setCitas((prev) => prev.map((c, i) => (i === index ? { ...c, texto: nuevoTexto } : c)));
  };

  const insertarTratamientoEnCita = (index: number, tratamientoEtiqueta: string) => {
    // Extraer solo la descripción limpia del tratamiento (después del "=" si existe)
    const partes = tratamientoEtiqueta.split("=");
    const nombreTratamiento = partes.length > 1 ? partes[1].trim() : tratamientoEtiqueta;

    setCitas((prev) =>
      prev.map((c, i) => {
        if (i === index) {
          const actual = c.texto.trim();
          const separador = actual ? ", " : "";
          return { ...c, texto: `${actual}${separador}${nombreTratamiento}` };
        }
        return c;
      }),
    );
    setMostrarSelectorTratamiento(null);
    enfocarCita(index);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const nuevaCita: CitaItem = {
        id: `cita_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        texto: "",
      };

      setCitas((prev) => {
        const actualizadas = [...prev];
        actualizadas.splice(index + 1, 0, nuevaCita);
        return actualizadas;
      });

      enfocarCita(index + 1);
    } else if (e.key === "Backspace" && citas[index]?.texto === "" && citas.length > 1) {
      e.preventDefault();
      eliminarCita(index);
      if (index > 0) {
        enfocarCita(index - 1);
      }
    }
  };

  const agregarCitaAbajo = (index: number) => {
    const nuevaCita: CitaItem = {
      id: `cita_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      texto: "",
    };
    setCitas((prev) => {
      const actualizadas = [...prev];
      actualizadas.splice(index + 1, 0, nuevaCita);
      return actualizadas;
    });
    enfocarCita(index + 1);
  };

  const agregarCita = () => {
    const targetIndex =
      indiceActivo !== null && indiceActivo >= 0 && indiceActivo < citas.length
        ? indiceActivo
        : citas.length - 1;
    const nuevaCita: CitaItem = {
      id: `cita_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      texto: "",
    };
    setCitas((prev) => {
      const actualizadas = [...prev];
      actualizadas.splice(targetIndex + 1, 0, nuevaCita);
      return actualizadas;
    });
    enfocarCita(targetIndex + 1);
  };

  const moverCita = (index: number, direccion: "up" | "down") => {
    const targetIndex = direccion === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= citas.length) return;

    setCitas((prev) => {
      const actualizadas = [...prev];
      const temp = actualizadas[index];
      actualizadas[index] = actualizadas[targetIndex];
      actualizadas[targetIndex] = temp;
      return actualizadas;
    });
    enfocarCita(targetIndex);
  };

  const eliminarCita = (index: number) => {
    if (citas.length <= 1) {
      setCitas([{ id: `cita_${Date.now()}`, texto: "" }]);
      enfocarCita(0);
      return;
    }
    setCitas((prev) => prev.filter((_, i) => i !== index));
    setIndiceActivo(Math.max(0, index - 1));
  };

  const deshacerUltima = () => {
    if (citas.length > 1) {
      setCitas((prev) => prev.slice(0, -1));
      enfocarCita(citas.length - 2);
    } else {
      setCitas([{ id: `cita_${Date.now()}`, texto: "" }]);
      enfocarCita(0);
    }
  };

  const limpiarTodas = () => {
    setCitas([{ id: `cita_${Date.now()}`, texto: "" }]);
    enfocarCita(0);
  };

  const tieneCitasConTexto = citas.some((c) => c.texto.trim().length > 0);

  return (
    <section className="rounded-md border border-border bg-card shadow-xs print:rounded-none print:border-black print:break-inside-avoid print:shadow-none">
      {/* Encabezado con título y botones de acción */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-secondary/80 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-secondary-foreground print:px-1.5 print:py-0.5 print:text-[7pt]">
        <span>Planeación de citas y tratamientos</span>

        {/* Acciones en pantalla */}
        <div className="flex items-center gap-1.5 print:hidden">
          <button
            type="button"
            onClick={agregarCita}
            className="inline-flex cursor-pointer items-center gap-1 rounded bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
            title="Agregar un nuevo renglón de cita"
          >
            <Plus className="h-3 w-3" />
            <span>Agregar cita</span>
          </button>

          {citas.length > 1 && (
            <button
              type="button"
              onClick={deshacerUltima}
              className="inline-flex cursor-pointer items-center gap-1 rounded border border-input bg-background px-2 py-0.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
              title="Eliminar la última cita agregada"
            >
              <Undo2 className="h-3 w-3" />
              <span>Deshacer</span>
            </button>
          )}

          <button
            type="button"
            onClick={limpiarTodas}
            className="inline-flex cursor-pointer items-center gap-1 rounded border border-input bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground shadow-xs transition-colors hover:bg-accent hover:text-foreground"
            title="Reiniciar planeación de citas"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Limpiar</span>
          </button>
        </div>
      </div>

      <div className="p-2 sm:p-2.5 print:p-1">
        {/* Vista interactiva para pantalla */}
        <div className="space-y-1.5 print:hidden">
          {citas.map((cita, index) => (
            <div
              key={cita.id}
              className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 rounded-md border border-border/70 bg-background p-1.5 shadow-2xs transition-colors focus-within:border-primary/60 focus-within:ring-1 focus-within:ring-primary/30"
            >
              <div className="flex items-center gap-1.5 w-full">
                {/* Badge de número de cita */}
                <span className="flex h-6 min-w-[58px] select-none items-center justify-center rounded bg-primary/10 px-1.5 text-xs font-bold text-primary">
                  Cita {index + 1}
                </span>

                {/* Input editable con soporte de Enter */}
                <input
                  ref={(el) => {
                    inputsRef.current[index] = el;
                  }}
                  type="text"
                  value={cita.texto}
                  onChange={(e) => handleTextoChange(index, e.target.value)}
                  onFocus={() => setIndiceActivo(index)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  placeholder="Escriba o seleccione el tratamiento (ej. Sellador, Endodoncia...)"
                  className="w-full bg-transparent px-1 text-xs text-foreground outline-hidden placeholder:text-muted-foreground/60 sm:text-sm"
                />

                {/* Botón selector rápido de tratamiento */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setMostrarSelectorTratamiento(
                        mostrarSelectorTratamiento === index ? null : index,
                      )
                    }
                    className="inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded border border-primary/30 bg-primary/5 px-2 text-[11px] font-medium text-primary transition-colors hover:bg-primary/10"
                    title="Insertar tratamiento rápido"
                  >
                    <ListPlus className="h-3 w-3" />
                    <span className="hidden sm:inline">Tratamiento</span>
                    <ChevronDown className="h-3 w-3" />
                  </button>

                  {/* Menú flotante de tratamientos */}
                  {mostrarSelectorTratamiento === index && (
                    <div className="absolute right-0 z-50 mt-1 max-h-60 w-72 overflow-y-auto rounded-md border border-border bg-popover p-1 shadow-lg">
                      <div className="px-2 py-1 text-[10px] font-semibold text-muted-foreground uppercase border-b border-border mb-1">
                        Seleccionar tratamiento para Cita {index + 1}:
                      </div>
                      <div className="space-y-0.5">
                        {NOMENCLATURA_TRATAMIENTOS.map((item, tIdx) => (
                          <button
                            key={tIdx}
                            type="button"
                            onClick={() => insertarTratamientoEnCita(index, item)}
                            className="w-full text-left rounded px-2 py-1 text-xs text-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Botones de acción por renglón: Mover arriba, Mover abajo, Insertar abajo, Eliminar */}
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => moverCita(index, "up")}
                    disabled={index === 0}
                    title="Mover cita arriba"
                    className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => moverCita(index, "down")}
                    disabled={index === citas.length - 1}
                    title="Mover cita abajo"
                    className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => agregarCitaAbajo(index)}
                    title="Insertar cita intermedia abajo"
                    className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded bg-primary/10 text-primary transition-colors hover:bg-primary/20"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => eliminarCita(index)}
                    title={`Eliminar Cita ${index + 1}`}
                    className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          <div className="flex items-center justify-between pt-0.5 text-xs text-muted-foreground">
            <span>
              💡 Escriba el tratamiento y número de cita, o presione{" "}
              <kbd className="rounded border bg-muted px-1 py-0.5 font-mono text-[10px]">Enter</kbd>{" "}
              para agregar la siguiente cita.
            </span>
            <button
              type="button"
              onClick={agregarCita}
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              <Plus className="h-3 w-3" />
              <span>+ Agregar cita</span>
            </button>
          </div>
        </div>

        {/* Vista de impresión profesional */}
        <div className="hidden space-y-1 print:block">
          {tieneCitasConTexto ? (
            citas
              .filter((c) => c.texto.trim().length > 0)
              .map((c, i) => (
                <div
                  key={c.id}
                  className="flex items-start gap-1.5 border-b border-black/30 pb-0.5 text-[7.5pt] leading-tight text-black"
                >
                  <span className="shrink-0 font-bold">Cita {i + 1}:</span>
                  <span className="grow whitespace-pre-wrap">{c.texto}</span>
                </div>
              ))
          ) : (
            <div className="space-y-1">
              {[1, 2, 3].map((num) => (
                <div
                  key={num}
                  className="flex items-center gap-1.5 border-b border-black/30 pb-0.5 text-[7.5pt] text-black"
                >
                  <span className="font-bold">Cita {num}:</span>
                  <span className="grow text-black/40">
                    ____________________________________________________________________
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
