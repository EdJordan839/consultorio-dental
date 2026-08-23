import { useEffect, useRef } from "react";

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
        <p className="mt-2 text-sm text-muted-foreground">
          Los datos capturados no se guardan. Si continúas con la impresión y después
          recargas o cierras la página, el formulario se borrará. Asegúrate de haberlo
          terminado antes de imprimir.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancelar}
            className="rounded-md border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground"
          >
            Cancelar
          </button>
          <button
            type="button"
            ref={confirmarRef}
            onClick={onConfirmar}
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
          >
            Imprimir de todos modos
          </button>
        </div>
      </div>
    </div>
  );
}
