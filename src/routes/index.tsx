import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ChevronUp, ExternalLink, Files, Menu, Printer } from "lucide-react";
import { HistoriaClinica } from "@/components/clinica/HistoriaClinica";
import { Exploracion } from "@/components/clinica/Exploracion";
import { gestionarImpresion, imprimirEnUnaHoja } from "@/lib/impresion";
import { esDispositivoIOS, esIOSEmbebido } from "@/lib/dispositivo";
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
  const [confirmandoReinicio, setConfirmandoReinicio] = useState(false);
  const [modoImpresion, setModoImpresion] = useState<"ambos" | "actual">("actual");
  useTema();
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
      const modoParam = params.get("modo");
      if (modoParam === "ambos") {
        setModoImpresion("ambos");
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

      const esApple = esDispositivoIOS();
      setEsIOS(esApple);
      setEstaEmbebido(esIOSEmbebido());

      if (typeof document !== "undefined") {
        if (esApple) {
          document.documentElement.classList.add("dispositivo-ios");
          document.documentElement.classList.remove("dispositivo-pc");
        } else {
          document.documentElement.classList.add("dispositivo-pc");
          document.documentElement.classList.remove("dispositivo-ios");
        }
      }
    }
  }, []);

  const ejecutarImpresion = (modo: "ambos" | "actual" = "actual") => {
    setModoImpresion(modo);
    // Pequeño timeout para permitir que React aplique las clases de impresión al DOM antes de window.print
    setTimeout(() => {
      const res = gestionarImpresion({ paso, modo, nombre, fecha });
      if (res.tipo === "bloqueado") {
        setPopupBloqueadoUrl(res.url);
      } else {
        setPopupBloqueadoUrl(null);
      }
    }, 50);
  };

  return (
    <div className="min-h-screen bg-background print:min-h-0">
      <div id="marco-impresion" className="mx-auto max-w-5xl">
        <div
          id="area-impresion"
          ref={areaRef}
          className={`px-4 py-6 print:max-w-none print:px-0 print:py-0 ${
            modoImpresion === "ambos" ? "modo-ambos" : ""
          } ${esIOS ? "dispositivo-ios" : "dispositivo-pc"}`}
        >
          {/* Banner cuando se abrió en pestaña completa con ?imprimir=1 para Safari en iOS */}
          {modoImprimirPestana && (
            <div className="mb-4 rounded-lg border border-primary/30 bg-primary/10 p-4 text-foreground print:hidden">
              <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                <div className="max-w-xl">
                  <p className="text-sm font-semibold">
                    Vista completa para imprimir en iPhone / iPad
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Pulsa &ldquo;Imprimir ahora&rdquo;. Si Safari te muestra el aviso de
                    confirmación, pulsa <strong>Permitir</strong> para abrir AirPrint.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    id="boton-imprimir-ahora-ios-ambos"
                    onClick={() => {
                      setModoImpresion("ambos");
                      setTimeout(() => imprimirEnUnaHoja(), 50);
                    }}
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-3.5 py-2 text-sm font-bold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
                  >
                    <Files className="h-4 w-4" />
                    <span>Imprimir ambos formatos</span>
                  </button>
                  <button
                    type="button"
                    id="boton-imprimir-ahora-ios"
                    onClick={() => {
                      setModoImpresion("actual");
                      setTimeout(() => imprimirEnUnaHoja(), 50);
                    }}
                    className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-medium text-foreground shadow-sm transition-opacity hover:bg-muted"
                  >
                    <Printer className="h-4 w-4" />
                    <span>Imprimir solo este formato</span>
                  </button>
                </div>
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

          {/* Barra superior compacta */}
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

            {/* Pestañas rápidas 1. Ficha / 2. Consulta */}
            <div className="flex items-center gap-1 rounded-lg border border-border bg-card/80 p-1">
              <button
                type="button"
                id="tab-ficha-rapida"
                onClick={() => setPaso(1)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-all ${
                  paso === 1
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                1. Ficha
              </button>
              <button
                type="button"
                id="tab-consulta-rapida"
                onClick={() => setPaso(2)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-all ${
                  paso === 2
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                2. Consulta
              </button>
            </div>

            {/* Botones de impresión rápidos */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                id="boton-imprimir-ambos-compacto"
                onClick={() => ejecutarImpresion("ambos")}
                title="Imprime la Historia Clínica y el Formato del Dr. juntos en un solo paso"
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:opacity-90"
              >
                <Files className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Imprimir ambos formatos</span>
                <span className="sm:hidden">Ambos</span>
              </button>
              <button
                type="button"
                id="boton-imprimir-compacto"
                onClick={() => ejecutarImpresion("actual")}
                title={`Imprime solo el formato actual (${paso === 1 ? "Historia Clínica" : "Exploración"})`}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
              >
                <Printer className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="hidden md:inline">Solo {paso === 1 ? "ficha" : "consulta"}</span>
              </button>
            </div>
          </div>

          {/* Barra de opciones expandida */}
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
                    1. Ficha (Historia Clínica)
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
                    2. Consulta (Exploración Dr.)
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
                    onClick={() => ejecutarImpresion("actual")}
                    title={`Imprimir únicamente el formato actual (${paso === 1 ? "Historia Clínica" : "Exploración"})`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    <Printer className="h-4 w-4 text-muted-foreground" />
                    <span>Imprimir {paso === 1 ? "solo ficha" : "solo consulta"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => ejecutarImpresion("ambos")}
                    title="Imprimir ambos formatos: Historia clínica (Hoja 1) y Exploración (Hoja 2)"
                    className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-1.5 text-sm font-bold text-primary-foreground hover:opacity-90 shadow-xs"
                  >
                    <Files className="h-4 w-4" />
                    <span>Imprimir ambos formatos</span>
                  </button>
                </div>
              </nav>
            </div>
          )}

          {/* Formato 1: Historia Clínica (Ficha) - Mantiene estado vivo en memoria */}
          <div
            className={`${paso === 1 ? "block" : "hidden"} ${
              modoImpresion === "ambos"
                ? "print:!block"
                : modoImpresion === "actual" && paso === 1
                  ? "print:!block"
                  : "print:!hidden"
            }`}
          >
            <HistoriaClinica
              key={`hc-${claveFormulario}`}
              nombre={nombre}
              setNombre={setNombre}
              fecha={fecha}
              setFecha={setFecha}
            />
          </div>

          {/* Formato 2: Exploración Clínica (Consulta / Formato Dr.) - Mantiene estado vivo en memoria */}
          <div
            className={`${paso === 2 ? "block" : "hidden"} ${
              modoImpresion === "ambos"
                ? "print:!block"
                : modoImpresion === "actual" && paso === 2
                  ? "print:!block"
                  : "print:!hidden"
            }`}
          >
            <Exploracion
              key={`exp-${claveFormulario}`}
              nombre={nombre}
              setNombre={setNombre}
              fecha={fecha}
              setFecha={setFecha}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
