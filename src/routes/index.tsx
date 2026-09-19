import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Check, ExternalLink, Printer, UserPlus } from "lucide-react";
import { HistoriaClinica } from "@/components/clinica/HistoriaClinica";
import { Exploracion } from "@/components/clinica/Exploracion";
import { gestionarImpresion, imprimirEnUnaHoja } from "@/lib/impresion";
import { esDispositivoIOS, esIOSEmbebido } from "@/lib/dispositivo";
import { useTema } from "@/hooks/useTema";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        name: "format-detection",
        content: "telephone=no, date=no, address=no, email=no",
      },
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
  const [confirmandoReinicio, setConfirmandoReinicio] = useState(false);
  useTema();

  const [nombre, setNombre] = useState("");
  const [fecha, setFecha] = useState("");
  const [cargado, setCargado] = useState(false);

  const [claveFormulario, setClaveFormulario] = useState(0);
  const [esIOS, setEsIOS] = useState(false);
  const [estaEmbebido, setEstaEmbebido] = useState(false);
  const [modoImprimirPestana, setModoImprimirPestana] = useState(false);
  const [popupBloqueadoUrl, setPopupBloqueadoUrl] = useState<string | null>(null);
  const [mensajeNotificacion, setMensajeNotificacion] = useState<string | null>(null);
  const areaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const guardadoNombre = localStorage.getItem("clinica_paciente_nombre");
      if (guardadoNombre) setNombre(guardadoNombre);

      const guardadaFecha = localStorage.getItem("clinica_paciente_fecha");
      if (guardadaFecha) {
        setFecha(guardadaFecha);
      } else {
        const d = new Date();
        const p = (n: number) => String(n).padStart(2, "0");
        setFecha(`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`);
      }
    } catch (e) {
      console.warn("Error leyendo datos de paciente desde localStorage:", e);
    }
    setCargado(true);
  }, []);

  useEffect(() => {
    if (!cargado) return;
    try {
      localStorage.setItem("clinica_paciente_nombre", nombre);
    } catch (e) {
      console.warn(e);
    }
  }, [nombre, cargado]);

  useEffect(() => {
    if (!cargado) return;
    try {
      localStorage.setItem("clinica_paciente_fecha", fecha);
    } catch (e) {
      console.warn(e);
    }
  }, [fecha, cargado]);

  const reiniciarFormulario = (_motivo: "manual" | "post_impresion" = "manual") => {
    // 1. Limpiar llaves de trabajo en localStorage
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("clinica_hc_campos");
        localStorage.removeItem("clinica_exp_campos");
        localStorage.removeItem("clinica_exp_diag");
        localStorage.removeItem("clinica_exp_plan");
        localStorage.removeItem("clinica_exp_sub_prof");
        localStorage.removeItem("clinica_exp_esp_inter");
        localStorage.removeItem("clinica_exp_citas");
        localStorage.removeItem("clinica_paciente_nombre");
      } catch (e) {
        console.warn(e);
      }
    }

    // 2. Resetear estados locales
    setNombre("");
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, "0");
    setFecha(`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`);
    setClaveFormulario((k) => k + 1);

    setMensajeNotificacion("✓ Formulario vaciado para atender a un nuevo paciente.");
    setTimeout(() => setMensajeNotificacion(null), 4000);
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

  const ejecutarImpresion = () => {
    setTimeout(() => {
      const res = gestionarImpresion({ paso, modo: "actual", nombre, fecha });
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
            esIOS ? "dispositivo-ios" : "dispositivo-pc"
          }`}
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
                <div>
                  <button
                    type="button"
                    id="boton-imprimir-ahora-ios"
                    onClick={() => {
                      setTimeout(() => imprimirEnUnaHoja(), 50);
                    }}
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
                  >
                    <Printer className="h-4 w-4" />
                    <span>Imprimir ahora</span>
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

          {/* Banner de notificación */}
          {mensajeNotificacion && (
            <div className="mb-3 flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3.5 py-2 text-xs sm:text-sm text-foreground shadow-xs print:hidden animate-in fade-in duration-150">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary shrink-0" />
                <span className="font-medium text-xs sm:text-sm">{mensajeNotificacion}</span>
              </div>
            </div>
          )}

          {/* Barra superior de pestañas y acciones */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 print:hidden">
            {/* Pestañas: 1. Ficha / 2. Consulta */}
            <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1 shadow-2xs">
              <button
                type="button"
                id="tab-ficha"
                onClick={() => setPaso(1)}
                className={`rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  paso === 1
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                1. Ficha
              </button>
              <button
                type="button"
                id="tab-consulta"
                onClick={() => setPaso(2)}
                className={`rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  paso === 2
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                2. Consulta
              </button>
            </div>

            {/* Botones de acción: Nuevo Paciente + Imprimir */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                id="boton-nuevo-paciente"
                onClick={() => {
                  if (confirmandoReinicio) {
                    reiniciarFormulario("manual");
                    setConfirmandoReinicio(false);
                  } else {
                    setConfirmandoReinicio(true);
                    setTimeout(() => setConfirmandoReinicio(false), 4000);
                  }
                }}
                title="Vaciar formulario para atender a un nuevo paciente"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer border shadow-2xs ${
                  confirmandoReinicio
                    ? "border-destructive bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    : "border-border bg-card text-foreground hover:bg-accent"
                }`}
              >
                <UserPlus className="h-4 w-4" />
                <span>{confirmandoReinicio ? "¿Confirmar vaciar?" : "Nuevo paciente"}</span>
              </button>

              <button
                type="button"
                id="boton-imprimir"
                onClick={ejecutarImpresion}
                title={`Imprimir ${paso === 1 ? "Historia Clínica" : "Exploración Clínica"}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs sm:text-sm font-bold text-primary-foreground shadow-2xs transition-colors hover:opacity-90 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>Imprimir {paso === 1 ? "Ficha" : "Consulta"}</span>
              </button>
            </div>
          </div>

          {/* Formato 1: Historia Clínica (Ficha) - Mantiene estado vivo en memoria */}
          <div className={`${paso === 1 ? "block print:!block" : "hidden print:!hidden"}`}>
            <HistoriaClinica
              key={`hc-${claveFormulario}`}
              nombre={nombre}
              setNombre={setNombre}
              fecha={fecha}
              setFecha={setFecha}
            />
          </div>

          {/* Formato 2: Exploración Clínica (Consulta / Formato Dr.) - Mantiene estado vivo en memoria */}
          <div className={`${paso === 2 ? "block print:!block" : "hidden print:!hidden"}`}>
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
