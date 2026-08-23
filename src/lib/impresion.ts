/** Utilidades para ajustar la impresión a una sola hoja carta. */

const PPP = 96; // píxeles CSS por pulgada
const MARGEN_MM = 10;
const MM_POR_PULGADA = 25.4;
const ESCALA_MINIMA = 0.55;

const margenPulgadas = MARGEN_MM / MM_POR_PULGADA;
export const ANCHO_HOJA_PX = Math.floor((8.5 - margenPulgadas * 2) * PPP);
const ALTO_HOJA_PX = Math.floor((11 - margenPulgadas * 2) * PPP);

/**
 * Mide el contenedor al ancho real de la hoja y calcula el factor de
 * reducción necesario para que quepa en una sola página.
 */
export function calcularEscalaImpresion(el: HTMLElement): number {
  const anchoPrevio = el.style.width;
  el.style.width = `${ANCHO_HOJA_PX}px`;
  const alto = el.scrollHeight;
  el.style.width = anchoPrevio;
  if (!alto) return 1;
  const escala = ALTO_HOJA_PX / alto;
  return Math.min(1, Math.max(ESCALA_MINIMA, Number(escala.toFixed(3))));
}

/** Ajusta la escala, lanza la impresión y limpia al terminar. */
export function imprimirEnUnaHoja(el: HTMLElement | null) {
  const raiz = document.documentElement;
  if (el) {
    raiz.style.setProperty("--escala-impresion", String(calcularEscalaImpresion(el)));
    raiz.style.setProperty("--ancho-impresion", `${ANCHO_HOJA_PX}px`);
  }
  const limpiar = () => {
    raiz.style.removeProperty("--escala-impresion");
    raiz.style.removeProperty("--ancho-impresion");
    window.removeEventListener("afterprint", limpiar);
  };
  window.addEventListener("afterprint", limpiar);
  window.print();
  // Respaldo por si el navegador no dispara afterprint.
  window.setTimeout(limpiar, 2000);
}
