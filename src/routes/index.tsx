import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronUp,
  ExternalLink,
  History,
  Menu,
  Printer,
  RotateCcw,
  UserPlus,
  X,
} from "lucide-react";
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
  const [mostrarBarra, setMostrarBarra] = useState(false);
  const [confirmandoReinicio, setConfirmandoReinicio] = useState(false);
  useTema();

  const [nombre, setNombre] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        return localStorage.getItem("clinica_paciente_nombre") || "";
      } catch (e) {
        console.warn(e);
      }
    }
    return "";
  });

  const [fecha, setFecha] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const guardada = localStorage.getItem("clinica_paciente_fecha");
        if (guardada) return guardada;
      } catch (e) {
        console.warn(e);
      }
    }
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  });

  const [claveFormulario, setClaveFormulario] = useState(0);
  const [esIOS, setEsIOS] = useState(false);
  const [estaEmbebido, setEstaEmbebido] = useState(false);
  const [modoImprimirPestana, setModoImprimirPestana] = useState(false);
  const [popupBloqueadoUrl, setPopupBloqueadoUrl] = useState<string | null>(null);
  const [hayRespaldo, setHayRespaldo] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        return !!localStorage.getItem("clinica_backup_ultimo_paciente");
      } catch (e) {
        return false;
      }
    }
    return false;
  });
  const [mensajeNotificacion, setMensajeNotificacion] = useState<string | null>(null);
  const areaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem("clinica_paciente_nombre", nombre);
    } catch (e) {
      console.warn(e);
    }
  }, [nombre]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem("clinica_paciente_fecha", fecha);
    } catch (e) {
      console.warn(e);
    }
  }, [fecha]);

  // Guardar un snapshot de seguridad antes de cualquier borrado o al imprimir
  const guardarRespaldoUltimoPaciente = () => {
    if (typeof window === "undefined") return;
    try {
      const snapshot = {
        nombre: nombre,
        fecha: fecha,
        timestamp: Date.now(),
        hc_campos: localStorage.getItem("clinica_hc_campos"),
        exp_campos: localStorage.getItem("clinica_exp_campos"),
        exp_diag: localStorage.getItem("clinica_exp_diag"),
        exp_plan: localStorage.getItem("clinica_exp_plan"),
        exp_sub_prof: localStorage.getItem("clinica_exp_sub_prof"),
        exp_esp_inter: localStorage.getItem("clinica_exp_esp_inter"),
        exp_citas: localStorage.getItem("clinica_exp_citas"),
      };
      localStorage.setItem("clinica_backup_ultimo_paciente", JSON.stringify(snapshot));
      setHayRespaldo(true);
    } catch (e) {
      console.warn("Error creando snapshot de respaldo:", e);
    }
  };

  const restaurarUltimoPaciente = () => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("clinica_backup_ultimo_paciente");
      if (!raw) return;
      const snapshot = JSON.parse(raw);
      if (snapshot) {
        if (snapshot.nombre !== undefined) {
          setNombre(snapshot.nombre);
          localStorage.setItem("clinica_paciente_nombre", snapshot.nombre);
        }
        if (snapshot.fecha) {
          setFecha(snapshot.fecha);
          localStorage.setItem("clinica_paciente_fecha", snapshot.fecha);
        }
        if (snapshot.hc_campos) localStorage.setItem("clinica_hc_campos", snapshot.hc_campos);
        if (snapshot.exp_campos) localStorage.setItem("clinica_exp_campos", snapshot.exp_campos);
        if (snapshot.exp_diag) localStorage.setItem("clinica_exp_diag", snapshot.exp_diag);
        if (snapshot.exp_plan) localStorage.setItem("clinica_exp_plan", snapshot.exp_plan);
        if (snapshot.exp_sub_prof)
          localStorage.setItem("clinica_exp_sub_prof", snapshot.exp_sub_prof);
        if (snapshot.exp_esp_inter)
          localStorage.setItem("clinica_exp_esp_inter", snapshot.exp_esp_inter);
        if (snapshot.exp_citas) localStorage.setItem("clinica_exp_citas", snapshot.exp_citas);

        setClaveFormulario((k) => k + 1);
        setMensajeNotificacion("✓ Datos del último paciente restaurados con éxito.");
        setTimeout(() => setMensajeNotificacion(null), 5000);
      }
    } catch (e) {
      console.warn("Error restaurando paciente:", e);
    }
  };

  const reiniciarFormulario = (motivo: "manual" | "post_impresion" = "manual") => {
    // 1. Guardar primero el respaldo para poder deshacer en caso de error
    guardarRespaldoUltimoPaciente();

    // 2. Limpiar llaves de trabajo en localStorage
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

    // 3. Resetear estados locales
    setNombre("");
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, "0");
    setFecha(`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`);
    setClaveFormulario((k) => k + 1);

    setMensajeNotificacion("✓ Formulario vaciado para atender a un nuevo paciente.");
    setTimeout(() => setMensajeNotificacion(null), 5000);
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
    // 1. Guardar copia de seguridad preventiva
    guardarRespaldoUltimoPaciente();

    // 2. Ejecutar la llamada de impresión directa con los datos completos en el DOM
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

          {/* Banner de notificación con opción de Restaurar / Deshacer */}
          {mensajeNotificacion && (
            <div className="mb-3 flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3.5 py-2 text-xs sm:text-sm text-foreground shadow-xs print:hidden animate-in fade-in duration-150">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary shrink-0" />
                <span className="font-medium text-xs sm:text-sm">{mensajeNotificacion}</span>
              </div>
              {hayRespaldo && (
                <button
                  type="button"
                  onClick={restaurarUltimoPaciente}
                  className="inline-flex items-center gap-1 rounded-md border border-border bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground hover:bg-accent/80 cursor-pointer shadow-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Restaurar paciente</span>
                </button>
              )}
            </div>
          )}

          {/* Barra superior compacta */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 print:hidden">
            <div className="flex items-center gap-2">
              <button
                type="button"
                id="boton-toggle-menu"
                onClick={() => setMostrarBarra((prev) => !prev)}
                aria-label={mostrarBarra ? "Ocultar barra" : "Mostrar barra"}
                title={mostrarBarra ? "Ocultar barra" : "Mostrar barra"}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground shadow-xs transition-colors hover:bg-accent focus:outline-hidden focus:ring-2 focus:ring-ring cursor-pointer"
              >
                {mostrarBarra ? <ChevronUp className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>

              {hayRespaldo && (
                <button
                  type="button"
                  onClick={restaurarUltimoPaciente}
                  title="Restaurar datos del último paciente impreso o vaciado"
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer shadow-xs"
                >
                  <History className="h-3.5 w-3.5 text-primary" />
                  <span className="hidden sm:inline">Restaurar último</span>
                </button>
              )}
            </div>

            {/* Pestañas rápidas 1. Ficha / 2. Consulta */}
            <div className="flex items-center gap-1 rounded-lg border border-border bg-card/80 p-1">
              <button
                type="button"
                id="tab-ficha-rapida"
                onClick={() => setPaso(1)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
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
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                  paso === 2
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                2. Consulta
              </button>
            </div>

            {/* Botones de acción rápido: Nuevo Paciente + Imprimir */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                id="boton-nuevo-paciente-compacto"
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
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer border ${
                  confirmandoReinicio
                    ? "border-destructive bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    : "border-border bg-card text-foreground hover:bg-accent"
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>{confirmandoReinicio ? "¿Confirmar vaciar?" : "Nuevo paciente"}</span>
              </button>

              <button
                type="button"
                id="boton-imprimir-compacto"
                onClick={ejecutarImpresion}
                title={`Imprimir ${paso === 1 ? "Historia Clínica" : "Exploración Clínica"}`}
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-xs transition-colors hover:opacity-90 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Imprimir {paso === 1 ? "Ficha" : "Consulta"}</span>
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
                    className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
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
                    className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                      paso === 2
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-background text-foreground hover:bg-muted"
                    }`}
                  >
                    2. Consulta (Exploración Dr.)
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {hayRespaldo && (
                    <button
                      type="button"
                      onClick={restaurarUltimoPaciente}
                      title="Recuperar información del último paciente impreso o vaciado"
                      className="rounded-md border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4 text-primary" />
                      <span>Restaurar paciente anterior</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (confirmandoReinicio) {
                        reiniciarFormulario("manual");
                        setConfirmandoReinicio(false);
                      } else {
                        setConfirmandoReinicio(true);
                        setTimeout(() => setConfirmandoReinicio(false), 4000);
                      }
                    }}
                    title="Vaciar formulario para nuevo paciente"
                    className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                      confirmandoReinicio
                        ? "border-destructive bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        : "border-border bg-background text-foreground hover:bg-muted"
                    }`}
                  >
                    {confirmandoReinicio ? "¿Confirmar nuevo paciente?" : "Nuevo paciente"}
                  </button>

                  <button
                    type="button"
                    id="boton-imprimir-principal"
                    onClick={ejecutarImpresion}
                    title={`Imprimir formato (${paso === 1 ? "Historia Clínica" : "Exploración"})`}
                    className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-1.5 text-sm font-bold text-primary-foreground hover:opacity-90 shadow-xs cursor-pointer"
                  >
                    <Printer className="h-4 w-4" />
                    <span>Imprimir {paso === 1 ? "Ficha" : "Consulta"}</span>
                  </button>
                </div>
              </nav>
            </div>
          )}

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
