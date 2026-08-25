/** Abre la impresión; ejecuta alTerminar una vez enviada la impresión para limpiar el formulario. */
export function imprimirEnUnaHoja(el: HTMLElement | null, alTerminar?: () => void) {
  if (!el) return;

  if (alTerminar) {
    let ejecutado = false;
    const ejecutarLimpieza = () => {
      if (!ejecutado) {
        ejecutado = true;
        alTerminar();
      }
    };

    const handleAfterPrint = () => {
      window.removeEventListener("afterprint", handleAfterPrint);
      ejecutarLimpieza();
    };

    window.addEventListener("afterprint", handleAfterPrint, { once: true });

    // Respaldo por si el navegador o iframe no dispara afterprint
    setTimeout(() => {
      ejecutarLimpieza();
    }, 1500);
  }

  window.print();
}
