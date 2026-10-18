import { useEffect, useRef, useState } from "react";
import {
  Plus,
  RotateCcw,
  Trash2,
  Undo2,
  ListPlus,
  ChevronDown,
  ArrowUp,
  ArrowDown,
  Search,
  X,
} from "lucide-react";
import { NOMENCLATURA_TRATAMIENTOS, FRASES_CITAS_PREDEFINIDAS } from "@/data/exploracion";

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
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const [indiceActivo, setIndiceActivo] = useState<number>(0);
  const [mostrarSelectorTratamiento, setMostrarSelectorTratamiento] = useState<number | null>(null);
  const [busquedaCita, setBusquedaCita] = useState<string>("");
  const [tabSelector, setTabSelector] = useState<"todas" | "frases" | "tratamientos">("todas");

  useEffect(() => {
    const handleClickAfuera = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMostrarSelectorTratamiento(null);
        setBusquedaCita("");
      }
    };
    if (mostrarSelectorTratamiento !== null) {
      document.addEventListener("mousedown", handleClickAfuera);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickAfuera);
    };
  }, [mostrarSelectorTratamiento]);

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

  const insertarTratamientoEnCita = (index: number, textoAInsertar: string) => {
    // Si viene de NOMENCLATURA_TRATAMIENTOS con formato "COD = Descripción", extraer la descripción limpia
    let fraseFinal = textoAInsertar;
    if (textoAInsertar.includes("=")) {
      const partes = textoAInsertar.split("=");
      fraseFinal = partes.length > 1 ? partes[1].trim() : textoAInsertar;
    }

    setCitas((prev) =>
      prev.map((c, i) => {
        if (i === index) {
          // Si el renglón está vacío, respetar la frase exacta (incluyendo espacios al final)
          if (!c.texto || c.texto.trim().length === 0) {
            return { ...c, texto: fraseFinal };
          }
          const actual = c.texto;
          const necesitaSeparador = !actual.endsWith(" ") && !actual.endsWith(", ");
          const separador = necesitaSeparador ? ", " : "";
          return { ...c, texto: `${actual}${separador}${fraseFinal}` };
        }
        return c;
      }),
    );
    setMostrarSelectorTratamiento(null);
    setBusquedaCita("");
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
      setCitas([
        {
          id: `cita_${Date.now()}`,
          texto: "Historia clínica, diagnóstico, plan de tratamiento, presupuesto ",
        },
      ]);
      enfocarCita(0);
    }
  };

  const limpiarTodas = () => {
    setCitas([
      {
        id: `cita_${Date.now()}`,
        texto: "Historia clínica, diagnóstico, plan de tratamiento, presupuesto ",
      },
    ]);
    enfocarCita(0);
  };

  const tieneCitasConTexto = citas.some((c) => c.texto.trim().length > 0);

  const terminoBusqueda = busquedaCita.toLowerCase().trim();

  const frasesFiltradas = FRASES_CITAS_PREDEFINIDAS.filter((frase) => {
    if (!terminoBusqueda) return true;
    return frase.toLowerCase().includes(terminoBusqueda);
  });

  const tratamientosFiltrados = NOMENCLATURA_TRATAMIENTOS.filter((trat) => {
    if (!terminoBusqueda) return true;
    return trat.toLowerCase().includes(terminoBusqueda);
  });

  const totalCoincidencias =
    (tabSelector === "tratamientos" ? 0 : frasesFiltradas.length) +
    (tabSelector === "frases" ? 0 : tratamientosFiltrados.length);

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

                {/* Botón selector rápido con menú desplegable y buscador */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      if (mostrarSelectorTratamiento === index) {
                        setMostrarSelectorTratamiento(null);
                        setBusquedaCita("");
                      } else {
                        setMostrarSelectorTratamiento(index);
                        setBusquedaCita("");
                      }
                    }}
                    className="inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded border border-primary/30 bg-primary/5 px-2 text-[11px] font-medium text-primary transition-colors hover:bg-primary/10"
                    title="Insertar frase de cita o tratamiento rápido"
                  >
                    <ListPlus className="h-3 w-3" />
                    <span className="hidden sm:inline">Frases / Trat.</span>
                    <ChevronDown className="h-3 w-3" />
                  </button>

                  {/* Menú flotante de tratamientos y frases de cita */}
                  {mostrarSelectorTratamiento === index && (
                    <div
                      ref={dropdownRef}
                      className="absolute right-0 z-50 mt-1 max-h-80 w-80 sm:w-[420px] overflow-hidden rounded-md border border-border bg-popover p-2 shadow-xl animate-in fade-in-50 zoom-in-95"
                    >
                      {/* Encabezado */}
                      <div className="flex items-center justify-between pb-1.5 border-b border-border mb-1.5">
                        <div className="text-[11px] font-bold text-foreground">
                          Plantillas y tratamientos para Cita {index + 1}:
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setMostrarSelectorTratamiento(null);
                            setBusquedaCita("");
                          }}
                          className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                          title="Cerrar menú"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Buscador interactivo */}
                      <div className="relative mb-1.5">
                        <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        <input
                          type="text"
                          autoFocus
                          placeholder="Buscar frase o palabra clave (ej. guarda, zirconia, prótesis)..."
                          value={busquedaCita}
                          onChange={(e) => setBusquedaCita(e.target.value)}
                          className="h-7 w-full rounded border border-input bg-background pl-7 pr-6 text-xs text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                        {busquedaCita && (
                          <button
                            type="button"
                            onClick={() => setBusquedaCita("")}
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
                            title="Limpiar búsqueda"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>

                      {/* Pestañas de categoría */}
                      <div className="flex items-center gap-1 mb-1.5 text-[10.5px]">
                        <button
                          type="button"
                          onClick={() => setTabSelector("todas")}
                          className={`rounded px-1.5 py-0.5 font-medium transition-colors ${
                            tabSelector === "todas"
                              ? "bg-primary text-primary-foreground font-semibold"
                              : "bg-muted text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          Todas ({frasesFiltradas.length + tratamientosFiltrados.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setTabSelector("frases")}
                          className={`rounded px-1.5 py-0.5 font-medium transition-colors ${
                            tabSelector === "frases"
                              ? "bg-primary text-primary-foreground font-semibold"
                              : "bg-muted text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          Frases de citas ({frasesFiltradas.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setTabSelector("tratamientos")}
                          className={`rounded px-1.5 py-0.5 font-medium transition-colors ${
                            tabSelector === "tratamientos"
                              ? "bg-primary text-primary-foreground font-semibold"
                              : "bg-muted text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          Tratamientos ({tratamientosFiltrados.length})
                        </button>
                      </div>

                      {/* Lista de resultados scrolleable */}
                      <div className="max-h-52 overflow-y-auto space-y-1.5 pr-0.5">
                        {totalCoincidencias === 0 ? (
                          <div className="py-4 text-center text-xs text-muted-foreground">
                            No se encontraron resultados para "{busquedaCita}".
                          </div>
                        ) : (
                          <>
                            {/* Bloque: Frases predefinidas de citas */}
                            {(tabSelector === "todas" || tabSelector === "frases") &&
                              frasesFiltradas.length > 0 && (
                                <div className="space-y-0.5">
                                  <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80">
                                    📋 Frases frecuentes para citas ({frasesFiltradas.length}):
                                  </div>
                                  {frasesFiltradas.map((frase, fIdx) => (
                                    <button
                                      key={fIdx}
                                      type="button"
                                      onClick={() => insertarTratamientoEnCita(index, frase)}
                                      className="w-full text-left rounded px-2 py-1 text-xs text-foreground hover:bg-primary/10 hover:text-primary transition-colors border border-transparent hover:border-primary/20"
                                      title="Clic para insertar en esta cita"
                                    >
                                      {frase}
                                    </button>
                                  ))}
                                </div>
                              )}

                            {/* Bloque: Nomenclatura de tratamientos */}
                            {(tabSelector === "todas" || tabSelector === "tratamientos") &&
                              tratamientosFiltrados.length > 0 && (
                                <div className="space-y-0.5 border-t border-border/40 pt-1">
                                  <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/80">
                                    🦷 Procedimientos y nomenclatura ({tratamientosFiltrados.length}
                                    ):
                                  </div>
                                  {tratamientosFiltrados.map((item, tIdx) => (
                                    <button
                                      key={tIdx}
                                      type="button"
                                      onClick={() => insertarTratamientoEnCita(index, item)}
                                      className="w-full text-left rounded px-2 py-1 text-xs text-foreground hover:bg-primary/10 hover:text-primary transition-colors border border-transparent hover:border-primary/20"
                                      title="Clic para insertar en esta cita"
                                    >
                                      {item}
                                    </button>
                                  ))}
                                </div>
                              )}
                          </>
                        )}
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
