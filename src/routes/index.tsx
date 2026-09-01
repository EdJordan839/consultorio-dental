import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ChevronUp, Menu } from "lucide-react";
import { HistoriaClinica } from "@/components/clinica/HistoriaClinica";
import { Exploracion } from "@/components/clinica/Exploracion";
import { DialogoImpresion } from "@/components/clinica/DialogoImpresion";
import { imprimirEnUnaHoja } from "@/lib/impresion";
import { useTema } from "@/hooks/useTema";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title: "Historia clínica dental — Dr. Saul David Porras Balderrama",
      },
      {
        name: "description",
        content:
          "Historia clínica general y formato de exploración intraoral y extraoral del consultorio dental Dr. Saul David Porras Balderrama, listos para llenar e imprimir.",
      },
      {
        property: "og:title",
        content: "Historia clínica dental — Dr. Saul David Porras Balderrama",
      },
      {
        property: "og:description",
        content:
          "Formatos digitales de historia clínica y exploración intraoral y extraoral para llenar e imprimir.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [paso, setPaso] = useState<1 | 2>(1);
  const [mostrarBarra, setMostrarBarra] = useState(false);
  const { tema, alternar, montado } = useTema();
  const [nombre, setNombre] = useState("");
  const [fecha, setFecha] = useState("");
  const [claveFormulario, setClaveFormulario] = useState(0);
  const [avisoAbierto, setAvisoAbierto] = useState(false);
  const areaRef = useRef<HTMLDivElement>(null);

  const reiniciarFormulario = () => {
    setNombre("");
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, "0");
    setFecha(`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`);
    setClaveFormulario((k) => k + 1);
  };

  // Fecha actual del dispositivo (en useEffect para no romper la hidratación).
  useEffect(() => {
    setFecha((f) => {
      if (f) return f;
      const d = new Date();
      const p = (n: number) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
    });
  }, []);

  return (
    <div className="min-h-screen bg-background print:min-h-0">
      <div id="marco-impresion" className="mx-auto max-w-5xl">
        <div
          id="area-impresion"
          ref={areaRef}
          className="px-4 py-6 print:max-w-none print:px-0 print:py-0"
        >
          {/* Botón único sin texto para mostrar / ocultar la barra */}
          <div className="mb-3 flex items-center justify-between print:hidden">
            <button
              type="button"
              id="boton-toggle-menu"
              onClick={() => setMostrarBarra((prev) => !prev)}
              aria-label={mostrarBarra ? "Ocultar barra" : "Mostrar barra"}
              title={mostrarBarra ? "Ocultar barra" : "Mostrar barra"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground shadow-xs transition-colors hover:bg-accent focus:outline-hidden focus:ring-2 focus:ring-ring"
            >
              {mostrarBarra ? <ChevronUp className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            {!mostrarBarra && (
              <button
                type="button"
                id="boton-imprimir-compacto"
                onClick={() => setAvisoAbierto(true)}
                className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-xs transition-colors hover:opacity-90"
              >
                Imprimir {paso === 1 ? "historia clínica" : "exploración"}
              </button>
            )}
          </div>

          {/* Barra de opciones */}
          {mostrarBarra && (
            <div className="mb-4 print:hidden">
              <nav className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 shadow-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPaso(1)}
                    className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                      paso === 1
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-background text-foreground hover:bg-muted"
                    }`}
                  >
                    1. Ficha
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaso(2)}
                    className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                      paso === 2
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-background text-foreground hover:bg-muted"
                    }`}
                  >
                    2. Consulta
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={alternar}
                    aria-label={tema === "dark" ? "Activar modo claro" : "Activar modo oscuro"}
                    title={tema === "dark" ? "Claro" : "Oscuro"}
                    className="rounded-md border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    {montado ? (tema === "dark" ? "Claro" : "Oscuro") : "Oscuro"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAvisoAbierto(true)}
                    className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90"
                  >
                    Imprimir {paso === 1 ? "historia clínica" : "exploración"}
                  </button>
                </div>
              </nav>
            </div>
          )}

          {paso === 1 ? (
            <HistoriaClinica
              key={claveFormulario}
              nombre={nombre}
              setNombre={setNombre}
              fecha={fecha}
              setFecha={setFecha}
            />
          ) : (
            <Exploracion
              key={claveFormulario}
              nombre={nombre}
              setNombre={setNombre}
              fecha={fecha}
              setFecha={setFecha}
            />
          )}
        </div>
      </div>
      <DialogoImpresion
        abierto={avisoAbierto}
        onCancelar={() => setAvisoAbierto(false)}
        onConfirmar={() => {
          setAvisoAbierto(false);
          setTimeout(() => imprimirEnUnaHoja(areaRef.current, reiniciarFormulario), 0);
        }}
      />
    </div>
  );
}
