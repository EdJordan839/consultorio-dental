import { esNavegadorIntegradoIOS } from "@/lib/dispositivo";

/** ¿La página está incrustada dentro de otra (iframe / vista previa)? */
export function estaEmbebida(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

/** ¿Es iPhone / iPad / iPod (incluye iPadOS que se anuncia como Mac táctil)? */
export function esIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || navigator.vendor || "";
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

/**
 * En iOS, Safari bloquea window.print() cuando la página está embebida
 * (iframe o navegador dentro de una app) mostrando el aviso
 * "Se impidió que este sitio imprima automáticamente".
 */
export function requiereAbrirPestanaCompleta(): boolean {
  return esIOS() && (estaEmbebida() || esNavegadorIntegradoIOS());
}

/** URL de nivel superior con el parámetro que activa el botón destacado. */
export function urlImpresionPestanaCompleta(): string {
  if (typeof window === "undefined") return "#";
  const url = new URL(window.location.href);
  url.searchParams.set("imprimir", "1");
  return url.toString();
}

export type ResultadoImpresion = "impreso" | "pestana-abierta" | "bloqueado";

/**
 * Abre la impresión síncronamente en respuesta directa al clic del usuario.
 * Si el contexto es iOS embebido, abre en su lugar una pestaña completa.
 */
export function imprimirEnUnaHoja(): ResultadoImpresion {
  if (typeof window === "undefined") return "bloqueado";

  if (requiereAbrirPestanaCompleta()) {
    const ventana = window.open(urlImpresionPestanaCompleta(), "_blank", "noopener");
    return ventana ? "pestana-abierta" : "bloqueado";
  }

  // LLAMADA SÍNCRONA DIRECTA: crucial para iOS Safari y escritorio; no retrasar
  // window.print() con timeouts ni alterar el DOM mientras se genera la vista.
  try {
    window.focus();
    window.print();
    return "impreso";
  } catch (error) {
    console.error("Error al invocar impresión:", error);
    return "bloqueado";
  }
}
