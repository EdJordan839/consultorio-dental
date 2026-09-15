import { useEffect, useRef } from "react";
import { Info } from "lucide-react";
import { esNavegadorIntegradoIOS } from "@/lib/dispositivo";

export function DialogoImpresion({
  abierto,
  onCancelar,
  onConfirmar,
}: {
  abierto: boolean;
  onCancelar: () => void;
  onConfirmar: () => void;
}) {
  const confirmarRef = useRef<HTMLButtonElement>(null);
  const esInApp = esNavegadorIntegradoIOS();

  useEffect(() => {
    if (!abierto) return;
    confirmarRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancelar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [abierto, onCancelar]);

  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4 print:hidden"
      onClick={onCancelar}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="titulo-aviso-impresion"
        className="w-full max-w-md rounded-lg border border-border bg-card p-5 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="titulo-aviso-impresion" className="text-base font-semibold text-foreground">
          Aviso antes de imprimir
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          <strong className="font-semibold text-foreground">
            Al imprimir este documento, todos los datos capturados en el formulario se borrarán
            automáticamente
          </strong>{" "}
          para proteger la privacidad del paciente y dejar el formato listo para la siguiente
          consulta.
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Por favor asegúrate de haber llenado y revisado toda la información antes de continuar.
        </p>

        <div className="mt-3 rounded-md border border-border/80 bg-secondary/30 p-2.5 text-xs text-muted-foreground">
          <p className="font-semibold text-foreground">
            Tip para impresión limpia (sin URLs ni fechas):
          </p>
          <p className="mt-0.5 text-[11px] leading-relaxed">
            En la ventana de impresión, asegúrate de que la casilla{" "}
            <strong>"Encabezados y pies de página"</strong> (Headers & Footers) esté desmarcada.
          </p>
        </div>

        {esInApp && (
          <div className="mt-3 flex items-start gap-2.5 rounded-md border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-900 dark:text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <p>
              Para imprimir correctamente en iOS, si la app bloquea la orden, abre esta página en{" "}
              <strong>Safari</strong>.
            </p>
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancelar}
            className="rounded-md border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground hover:bg-accent"
          >
            Cancelar
          </button>
          <button
            type="button"
            ref={confirmarRef}
            onClick={onConfirmar}
            className="rounded-md bg-primary px-3.5 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Imprimir y borrar formulario
          </button>
        </div>
      </div>
    </div>
  );
}
