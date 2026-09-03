/** Abre la impresión síncronamente en respuesta directa al clic del usuario */
export function imprimirEnUnaHoja(el?: HTMLElement | null) {
  if (typeof window === "undefined") return;

  // LLAMADA SÍNCRONA DIRECTA: Es crucial para iOS Safari (iPhone/iPad) y navegadores de escritorio
  // no retrasar window.print() con timeouts ni alterar el DOM mientras se genera la vista.
  try {
    window.focus();
    window.print();
  } catch (error) {
    console.error("Error al invocar impresión:", error);
  }
}
