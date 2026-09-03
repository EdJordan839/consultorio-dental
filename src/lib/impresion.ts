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
  return esIOS();
}

/** URL de nivel superior con el parámetro que activa el botón destacado. */
export function urlImpresionPestanaCompleta(): string {
  if (typeof window === "undefined") return "#";
  const url = new URL(window.location.href);
  url.searchParams.set("imprimir", "1");
  return url.toString();
}

export type ResultadoImpresion = "impreso" | "copia-abierta" | "bloqueado";

function crearCopiaImprimible(): string {
  const copia = document.documentElement.cloneNode(true) as HTMLElement;
  const controlesOriginales = document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
    "input, textarea, select",
  );
  const controlesCopia = copia.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
    "input, textarea, select",
  );

  controlesOriginales.forEach((control, indice) => {
    const duplicado = controlesCopia.item(indice);
    if (!duplicado) return;

    if (control instanceof HTMLInputElement) {
      duplicado.setAttribute("value", control.value);
      if (control.checked) duplicado.setAttribute("checked", "checked");
      else duplicado.removeAttribute("checked");
      return;
    }

    if (control instanceof HTMLTextAreaElement) {
      duplicado.textContent = control.value;
      return;
    }

    Array.from(duplicado.options).forEach((opcion, opcionIndice) => {
      if (opcionIndice === control.selectedIndex) opcion.setAttribute("selected", "selected");
      else opcion.removeAttribute("selected");
    });
  });

  const lienzosOriginales = document.querySelectorAll("canvas");
  const lienzosCopia = copia.querySelectorAll("canvas");
  lienzosOriginales.forEach((lienzo, indice) => {
    const duplicado = lienzosCopia.item(indice);
    if (!duplicado) return;
    try {
      const imagen = document.createElement("img");
      imagen.src = lienzo.toDataURL("image/png");
      imagen.alt = "Marcas del odontograma";
      imagen.className = duplicado.className;
      duplicado.replaceWith(imagen);
    } catch {
      // Si el navegador no permite exportar el lienzo, se conserva el resto del formulario.
    }
  });

  copia.querySelectorAll("script").forEach((script) => script.remove());
  copia.querySelector("head")?.insertAdjacentHTML(
    "afterbegin",
    `<base href="${window.location.origin}/">`,
  );
  copia.querySelector("body")?.insertAdjacentHTML(
    "afterbegin",
    '<div class="print:hidden border-b border-primary/20 bg-primary/10 px-4 py-4 text-center text-sm text-foreground"><strong>Documento listo.</strong> Toca el botón Compartir de Safari y selecciona <strong>Imprimir</strong>. Esta copia conserva los datos capturados.</div>',
  );

  return `<!doctype html>${copia.outerHTML}`;
}

function abrirCopiaImprimibleIOS(): ResultadoImpresion {
  const ventana = window.open("about:blank", "_blank");
  if (!ventana) return "bloqueado";

  ventana.document.open();
  ventana.document.write(crearCopiaImprimible());
  ventana.document.close();
  ventana.opener = null;
  return "copia-abierta";
}

/**
 * Abre la impresión síncronamente en respuesta directa al clic del usuario.
 * En iOS nunca invoca window.print(): abre una copia estática con los valores
 * capturados para evitar el bloqueo de impresión automática de Safari.
 */
export function imprimirEnUnaHoja(): ResultadoImpresion {
  if (typeof window === "undefined") return "bloqueado";

  if (esIOS()) return abrirCopiaImprimibleIOS();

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
