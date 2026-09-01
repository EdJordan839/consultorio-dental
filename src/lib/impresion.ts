/** Abre la impresión síncronamente en respuesta directa al clic del usuario;
 * ejecuta alTerminar una vez concluida la impresión para limpiar el formulario. */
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

    // Escuchar evento estándar de finalización de impresión
    const handleAfterPrint = () => {
      window.removeEventListener("afterprint", handleAfterPrint);
      ejecutarLimpieza();
    };

    window.addEventListener("afterprint", handleAfterPrint, { once: true });

    // En algunos navegadores móviles (iOS Safari), matchMedia('print') detecta cuando se cierra el diálogo
    if (window.matchMedia) {
      const mediaQueryList = window.matchMedia("print");
      const mediaHandler = (mql: MediaQueryListEvent) => {
        if (!mql.matches) {
          mediaQueryList.removeEventListener("change", mediaHandler);
          ejecutarLimpieza();
        }
      };
      mediaQueryList.addEventListener("change", mediaHandler);
    }
  }

  // LLAMADA SÍNCRONA DIRECTA: Es crucial para iOS Safari no retrasar window.print()
  // con setTimeout para no perder el contexto de activación directa del usuario.
  try {
    window.print();
  } catch (error) {
    console.error("Error al invocar impresión:", error);
  }
}
