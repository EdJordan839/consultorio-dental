import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ChevronUp, Download, ExternalLink, Menu, Printer } from "lucide-react";
import { HistoriaClinica } from "@/components/clinica/HistoriaClinica";
import { Exploracion } from "@/components/clinica/Exploracion";
import { gestionarImpresion, imprimirEnUnaHoja } from "@/lib/impresion";
import { esDispositivoIOS, esIOSEmbebido } from "@/lib/dispositivo";
import { exportarAPDF } from "@/lib/pdf";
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
  const [generandoPDF, setGenerandoPDF] = useState(false);
  const [confirmandoReinicio, setConfirmandoReinicio] = useState(false);
  const { tema, alternar, montado } = useTema();
  const [nombre, setNombre] = useState("");
  const [fecha, setFecha] = useState("");
  const [claveFormulario, setClaveFormulario] = useState(0);
  const [esIOS, setEsIOS] = useState(false);
  const [estaEmbebido, setEstaEmbebido] = useState(false);
  const [modoImprimirPestana, setModoImprimirPestana] = useState(false);
  const [popupBloqueadoUrl, setPopupBloqueadoUrl] = useState<string | null>(null);
  const areaRef = useRef<HTMLDivElement>(null);

  const reiniciarFormulario = () => {
    setNombre("");
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, "0");
    setFecha(`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`);
    setClaveFormulario((k) => k + 1);
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("imprimir") === "1") {
        setModoImprimirPestana(true);
      }
      const pasoParam = params.get("paso");
      if (pasoParam === "2") setPaso(2);
      if (pasoParam === "1") setPaso(1);

      const nombreParam = params.get("nombre");
      if (nombreParam) setNombre(nombreParam);

      const fechaParam = params.get("fecha");
      if (fechaParam) {
        setFecha(fechaParam);
      } else {
        const d = new Date();
        const p = (n: number) => String(n).padStart(2, "0");
        setFecha(`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`);
      }

      setEsIOS(esDispositivoIOS());
      setEstaEmbebido(esIOSEmbebido());
    }
  }, []);

  const ejecutarImpresion = () => {
    const res = gestionarImpresion({ paso, nombre, fecha });
    if (res.tipo === "bloqueado") {
      setPopupBloqueadoUrl(res.url);
    } else {
      setPopupBloqueadoUrl(null);
    }
  };

  const manejarDescargarPDF = async () => {
    if (!areaRef.current || generandoPDF) return;
    setGenerandoPDF(true);
    try {
      const slug = nombre ? nombre.trim().replace(/\s+/g, "_") : "paciente";
      const fechaDoc = fecha || "fecha";
      const tipo = paso === 1 ? "historia_clinica" : "exploracion_odontograma";
      await exportarAPDF(areaRef.current, `${tipo}_${slug}_${fechaDoc}.pdf`);
    } catch (err) {
      console.error("Error al exportar PDF:", err);
    } finally {
      setGenerandoPDF(false);
    }
  };

  return (
    <div className="min-h-screen bg-background print:min-h-0">
      <div id="marco-impresion" className="mx-auto max-w-5xl">
        <div
          id="area-impresion"
          ref={areaRef}
          className="px-4 py-6 print:max-w-none print:px-0 print:py-0"
        >
          {/* Banner cuando se abrió en pestaña completa con ?imprimir=1 para Safari en iOS */}
          {modoImprimirPestana && (
            <div className="mb-4 rounded-lg border border-primary/30 bg-primary/10 p-4 text-foreground print:hidden">
              <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-semibold">
                    Vista completa para imprimir en iPhone / iPad
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Pulsa &ldquo;Imprimir ahora&rdquo; para abrir AirPrint directamente sin bloqueos
                    de Safari.
                  </p>
                </div>
                <button
                  type="button"
                  id="boton-imprimir-ahora-ios"
                  onClick={() => imprimirEnUnaHoja()}
                  className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
                >
                  <Printer className="h-4 w-4" />
                  <span>Imprimir ahora</span>
                </button>
              </div>
            </div>
          )}

          {/* Aviso si la ventana emergente fue bloqueada por Safari */}
          {popupBloqueadoUrl && (
            <div className="mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-foreground print:hidden">
              <p className="font-semibold">
                Safari bloqueó la apertura automática de la pestaña para imprimir.
              </p>
              <p className="mt-1 flex items-center gap-1.5">
                <a
                  href={popupBloqueadoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold underline text-primary"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Toca aquí para abrir la pestaña e imprimir</span>
                </a>
              </p>
            </div>
          )}

          {/* Explicación en 1 línea solo cuando se está en iOS dentro de un iframe o app */}
          {estaEmbebido && esIOS && !modoImprimirPestana && (
            <div className="mb-3 rounded-md bg-muted/60 px-3 py-1.5 text-center text-xs text-muted-foreground print:hidden">
              En iPhone/iPad, la impresión se abrirá en una pestaña completa de Safari para permitir
              AirPrint sin avisos.
            </div>
          )}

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
              <button
                type="button"
                id="boton-descargar-pdf-compacto"
                onClick={manejarDescargarPDF}
                disabled={generandoPDF}
                title="Descargar archivo PDF"
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{generandoPDF ? "Generando..." : "Descargar PDF"}</span>
              </button>

              {!mostrarBarra && (
                <button
                  type="button"
                  id="boton-imprimir-compacto"
                  onClick={ejecutarImpresion}
                  className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-xs transition-colors hover:opacity-90"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Imprimir {paso === 1 ? "historia clínica" : "exploración"}</span>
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
                    onClick={manejarDescargarPDF}
                    disabled={generandoPDF}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-60"
                  >
                    <Download className="h-4 w-4" />
                    <span>{generandoPDF ? "Generando..." : "Descargar PDF"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={ejecutarImpresion}
                    className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90"
                  >
                    <Printer className="h-4 w-4" />
                    <span>Imprimir {paso === 1 ? "historia clínica" : "exploración"}</span>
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
