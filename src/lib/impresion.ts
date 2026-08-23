/** Utilidades para ajustar la impresión a una sola hoja carta. */

const PPP = 96; // píxeles CSS por pulgada
const MARGEN_MM = 8;
const MM_POR_PULGADA = 25.4;
const ESCALA_MINIMA = 0.4;

const margenPulgadas = MARGEN_MM / MM_POR_PULGADA;
export const ANCHO_HOJA_PX = Math.floor((8.5 - margenPulgadas * 2) * PPP);
const ALTO_HOJA_PX = Math.floor((11 - margenPulgadas * 2) * PPP);

/**
 * Busca (por bisección) el mayor factor de `zoom` con el que el contenido
 * sigue cabiendo en una sola hoja. Se usa `zoom` y no `scale` porque el
 * zoom sí refluye el contenido: el texto se reacomoda, se aprovecha todo
 * el ancho de la hoja y la altura real disminuye (con `scale` la altura
 * original se conserva y el navegador seguía generando páginas vacías).
 */
export function calcularEscalaImpresion(el: HTMLElement): number {
  const anchoPrevio = el.style.width;
  const zoomPrevio = el.style.zoom;

  const cabe = (z: number) => {
    el.style.width = `${ANCHO_HOJA_PX / z}px`;
    el.style.zoom = "1";
    const alto = el.scrollHeight * z;
    return alto <= ALTO_HOJA_PX;
  };

  let resultado = ESCALA_MINIMA;
  if (cabe(1)) {
    resultado = 1;
  } else {
    let bajo = ESCALA_MINIMA;
    let alto = 1;
    for (let i = 0; i < 12; i++) {
      const medio = (bajo + alto) / 2;
      if (cabe(medio)) bajo = medio;
      else alto = medio;
    }
    resultado = bajo;
  }

  el.style.width = anchoPrevio;
  el.style.zoom = zoomPrevio;
  return Number(resultado.toFixed(3));
}

/** Ajusta la escala, lanza la impresión y limpia al terminar. */
export function imprimirEnUnaHoja(el: HTMLElement | null) {
  const raiz = document.documentElement;
  if (el) {
    raiz.style.setProperty("--escala-impresion", String(calcularEscalaImpresion(el)));
  }
  const limpiar = () => {
    raiz.style.removeProperty("--escala-impresion");
    window.removeEventListener("afterprint", limpiar);
  };
  window.addEventListener("afterprint", limpiar);
  window.print();
  // Respaldo por si el navegador no dispara afterprint.
  window.setTimeout(limpiar, 2000);
}
