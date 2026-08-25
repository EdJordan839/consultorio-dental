/** Utilidades para ajustar la impresión a una sola hoja carta. */

const PPP = 96; // píxeles CSS por pulgada
const MARGEN_MM = 8;
const MM_POR_PULGADA = 25.4;
const ESCALA_MINIMA = 0.4;

const margenPulgadas = MARGEN_MM / MM_POR_PULGADA;
export const ANCHO_HOJA_PX = Math.floor((8.5 - margenPulgadas * 2) * PPP);
const ALTO_HOJA_PX = Math.floor((11 - margenPulgadas * 2) * PPP);

/**
 * Busca el mayor factor que cabe en la zona útil de una hoja carta.
 * Esta función se ejecuta desde `beforeprint`, cuando el navegador ya está
 * aplicando los estilos compactos de impresión y la medición es fiable.
 */
export function calcularEscalaImpresion(el: HTMLElement): {
  escala: number;
  ancho: number;
  alto: number;
} {
  const cabe = (escala: number) => {
    el.style.width = `${ANCHO_HOJA_PX / escala}px`;
    el.style.height = "auto";
    el.style.transform = "none";
    el.style.overflow = "visible";
    return el.scrollHeight * escala <= ALTO_HOJA_PX;
  };

  let escala = ESCALA_MINIMA;
  if (cabe(1)) {
    escala = 1;
  } else {
    let bajo = ESCALA_MINIMA;
    let alto = 1;
    for (let i = 0; i < 12; i++) {
      const medio = (bajo + alto) / 2;
      if (cabe(medio)) bajo = medio;
      else alto = medio;
    }
    escala = bajo;
  }

  escala = Number(escala.toFixed(3));
  const ancho = ANCHO_HOJA_PX / escala;
  el.style.width = `${ancho}px`;
  const alto = Math.min(ALTO_HOJA_PX, Math.ceil(el.scrollHeight * escala));

  return { escala, ancho, alto };
}

/** Ajusta el área paginada, lanza la impresión y limpia al terminar. */
export function imprimirEnUnaHoja(el: HTMLElement | null) {
  if (!el) return;

  const marco = el.parentElement;
  if (!marco) return;

  const estilosPrevios = el.getAttribute("style");
  const estilosMarcoPrevios = marco.getAttribute("style");

  const preparar = () => {
    const { escala, ancho, alto } = calcularEscalaImpresion(el);
    el.style.width = `${ancho}px`;
    el.style.height = "auto";
    el.style.transform = `scale(${escala})`;
    el.style.transformOrigin = "top left";
    el.style.overflow = "visible";
    marco.style.width = `${ANCHO_HOJA_PX}px`;
    marco.style.height = `${alto}px`;
    marco.style.overflow = "visible";
  };

  const limpiar = () => {
    if (estilosPrevios === null) el.removeAttribute("style");
    else el.setAttribute("style", estilosPrevios);
    if (estilosMarcoPrevios === null) marco.removeAttribute("style");
    else marco.setAttribute("style", estilosMarcoPrevios);
    window.removeEventListener("beforeprint", preparar);
    window.removeEventListener("afterprint", limpiar);
  };

  window.addEventListener("beforeprint", preparar);
  window.addEventListener("afterprint", limpiar);
  window.print();

  // Respaldo por si el navegador no dispara afterprint.
  window.setTimeout(limpiar, 3000);
}
