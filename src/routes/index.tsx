import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ChevronUp, Menu, RotateCcw } from "lucide-react";
import { HistoriaClinica } from "@/components/clinica/HistoriaClinica";
import { Exploracion } from "@/components/clinica/Exploracion";
import {
  imprimirEnUnaHoja,
  requiereAbrirPestanaCompleta,
  urlImpresionPestanaCompleta,
} from "@/lib/impresion";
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
  const [haIntentadoImprimir, setHaIntentadoImprimir] = useState(false);
  const [necesitaPestana, setNecesitaPestana] = useState(false);
  const [pestanaBloqueada, setPestanaBloqueada] = useState(false);
  const [listoParaImprimir, setListoParaImprimir] = useState(false);
  const [urlPestana, setUrlPestana] = useState("#");
  const [confirmandoReinicio, setConfirmandoReinicio] = useState(false);
  const { tema, alternar, montado } = useTema();
  const [nombre, setNombre] = useState("");
  const [fecha, setFecha] = useState("");
  const [claveFormulario, setClaveFormulario] = useState(0);
  const areaRef = useRef<HTMLDivElement>(null);

  const reiniciarFormulario = () => {
    setNombre("");
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, "0");
    setFecha(`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`);
    setClaveFormulario((k) => k + 1);
  };

  // Fecha actual y detección de entorno (iOS embebido / pestaña completa)
  useEffect(() => {
    setNecesitaPestana(requiereAbrirPestanaCompleta());
    setUrlPestana(urlImpresionPestanaCompleta());
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      setListoParaImprimir(params.get("imprimir") === "1");
    }
    setFecha((f) => {
      if (f) return f;
      const d = new Date();
      const p = (n: number) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
    });
  }, []);

  const ejecutarImpresionDirecta = () => {
    // Llamada síncrona dentro del gesto del usuario (imprime o abre pestaña completa)
    const resultado = imprimirEnUnaHoja();
    setTimeout(() => {
      setPestanaBloqueada(resultado === "bloqueado" && requiereAbrirPestanaCompleta());
      if (resultado === "impreso") setHaIntentadoImprimir(true);
    }, 150);
  };

  return (
    <div className="min-h-screen bg-background print:min-h-0">
      {necesitaPestana && (
        <div className="border-b border-primary/20 bg-primary/10 px-4 py-2 text-center text-xs text-foreground print:hidden">
          <span>
            En iPhone/iPad la impresión se abre en una pestaña completa de Safari.{" "}
            {pestanaBloqueada && (
              <>
                Si no se abrió,{" "}
                <a
                  href={urlPestana}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold underline hover:text-primary"
                >
                  ábrela aquí
                </a>{" "}
                o usa <strong>Compartir → Imprimir</strong> en Safari.
              </>
            )}
          </span>
        </div>
      )}

      {listoParaImprimir && (
        <div className="border-b border-border bg-card px-4 py-3 text-center print:hidden">
          <button
            type="button"
            onClick={ejecutarImpresionDirecta}
            className="w-full max-w-md rounded-lg bg-primary px-5 py-3 text-base font-semibold text-primary-foreground shadow-sm hover:opacity-90"
          >
            Imprimir ahora
          </button>
        </div>
      )}


      <div id="marco-impresion" className="mx-auto max-w-5xl">
        <div
          id="area-impresion"
          ref={areaRef}
          className="px-4 py-6 print:max-w-none print:px-0 print:py-0"
        >
          {/* Botón único sin texto para mostrar / ocultar la barra */}
          <div className="mb-3 flex items-center justify-between gap-2 print:hidden">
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

            <div className="flex items-center gap-2">
              {/* Botón de reintento directo visible cuando se ha intentado imprimir previamente */}
              {haIntentadoImprimir && (
                <button
                  type="button"
                  id="boton-reintentar-impresion"
                  onClick={ejecutarImpresionDirecta}
                  title="Reintentar imprimir directamente"
                  className="inline-flex items-center gap-1.5 rounded-md border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary shadow-xs transition-colors hover:bg-primary/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Imprimir nuevamente</span>
                </button>
              )}

              {!mostrarBarra && (
                <button
                  type="button"
                  id="boton-imprimir-compacto"
                  onClick={ejecutarImpresionDirecta}
                  className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-xs transition-colors hover:opacity-90"
                >
                  Imprimir {paso === 1 ? "historia clínica" : "exploración"}
                </button>
              )}
            </div>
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
                    onClick={() => {
                      if (confirmandoReinicio) {
                        reiniciarFormulario();
                        setConfirmandoReinicio(false);
                      } else {
                        setConfirmandoReinicio(true);
                        setTimeout(() => setConfirmandoReinicio(false), 4000);
                      }
                    }}
                    title="Vaciar formulario para nuevo paciente"
                    className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
                      confirmandoReinicio
                        ? "border-destructive bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        : "border-border bg-background text-foreground hover:bg-muted"
                    }`}
                  >
                    {confirmandoReinicio ? "¿Confirmar nuevo paciente?" : "Nuevo paciente"}
                  </button>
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
                    onClick={ejecutarImpresionDirecta}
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
    </div>
  );
}
