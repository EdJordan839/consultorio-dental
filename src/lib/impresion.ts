import { esIOSEmbebido } from "@/lib/dispositivo";

/** Abre la impresión síncronamente en respuesta directa al clic del usuario */
export function imprimirEnUnaHoja() {
  if (typeof window === "undefined") return;

  try {
    window.print();
  } catch (error) {
    console.error("Error al invocar impresión:", error);
  }
}

export type ResultadoImpresion =
  { tipo: "directo" } | { tipo: "abierto"; url: string } | { tipo: "bloqueado"; url: string };

/**
 * En iOS dentro de iframes o navegadores embebidos, Safari bloquea window.print()
 * mostrando "Se impidió que este sitio imprima automáticamente".
 * Esta función detecta ese caso y abre la página en una pestaña completa con ?imprimir=1.
 * En escritorio o Safari en pestaña completa, imprime directo de inmediato.
 */
export function gestionarImpresion({
  paso = 1,
  modo = "actual",
  nombre = "",
  fecha = "",
}: {
  paso?: number;
  modo?: "actual" | "ambos" | "ficha" | "consulta";
  nombre?: string;
  fecha?: string;
} = {}): ResultadoImpresion {
  if (typeof window === "undefined") return { tipo: "directo" };

  if (esIOSEmbebido()) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("imprimir", "1");
      url.searchParams.set("paso", String(paso));
      url.searchParams.set("modo", modo);
      if (nombre) url.searchParams.set("nombre", nombre);
      if (fecha) url.searchParams.set("fecha", fecha);

      const urlString = url.toString();
      const ventana = window.open(urlString, "_blank");
      if (ventana) {
        return { tipo: "abierto", url: urlString };
      }
      return { tipo: "bloqueado", url: urlString };
    } catch (e) {
      console.warn("Error al intentar abrir pestaña:", e);
    }
  }

  imprimirEnUnaHoja();
  return { tipo: "directo" };
}
