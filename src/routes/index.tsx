import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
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
          <nav className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 print:hidden">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPaso(1)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                  paso === 1
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-background text-foreground"
                }`}
              >
                1. Paciente
              </button>
              <button
                type="button"
                onClick={() => setPaso(2)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                  paso === 2
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-background text-foreground"
                }`}
              >
                2. Doctor
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={alternar}
                aria-label={tema === "dark" ? "Activar modo día" : "Activar modo noche"}
                title={tema === "dark" ? "Modo día" : "Modo noche"}
                className="rounded-md border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground print:hidden"
              >
                {montado ? (tema === "dark" ? "Modo día" : "Modo noche") : "Modo noche"}
              </button>
              <button
                type="button"
                onClick={() => setAvisoAbierto(true)}
                className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
              >
                Imprimir {paso === 1 ? "historia clínica" : "exploración"}
              </button>

              {paso === 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setPaso(2);
                    window.scrollTo({ top: 0 });
                  }}
                  className="rounded-md border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground"
                >
                  Continuar a la sección del doctor →
                </button>
              )}
            </div>
          </nav>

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
