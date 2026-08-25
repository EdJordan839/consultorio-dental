/** Abre la impresión; la maquetación carta se resuelve de forma estable en CSS. */
export function imprimirEnUnaHoja(el: HTMLElement | null) {
  if (!el) return;
  window.print();
}
