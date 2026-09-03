import jsPDF from "jspdf";
import html2canvas from "html2canvas";

/**
 * Genera y descarga un PDF de alta fidelidad ajustado a 1 hoja tamaño Carta.
 * En iOS (iPhone / iPad) esto abre el documento nativo sin alertas ni bloqueos de Safari.
 */
export async function exportarAPDF(
  elemento: HTMLElement,
  nombreArchivo: string = "documento-clinico.pdf",
): Promise<void> {
  // Captura optimizada del elemento con soporte de alta densidad y fondo blanco
  const canvas = await html2canvas(elemento, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: "#ffffff",
    ignoreElements: (element) => {
      // Ignorar botones y controles marcados como ocultos en impresión
      return element.classList.contains("print:hidden");
    },
  });

  const imgData = canvas.toDataURL("image/jpeg", 0.95);

  // Formato Carta en milímetros: 215.9 x 279.4 mm
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "letter",
  });

  const anchoPagina = 215.9;
  const altoPagina = 279.4;
  const margenX = 5;
  const margenY = 4;

  const anchoDisponible = anchoPagina - margenX * 2;
  const altoDisponible = altoPagina - margenY * 2;

  // Calcular proporciones para encajar exactamente en una sola hoja
  let anchoRender = anchoDisponible;
  let altoRender = (canvas.height * anchoRender) / canvas.width;

  if (altoRender > altoDisponible) {
    altoRender = altoDisponible;
    anchoRender = (canvas.width * altoRender) / canvas.height;
  }

  const posX = margenX + (anchoDisponible - anchoRender) / 2;
  const posY = margenY;

  pdf.addImage(imgData, "JPEG", posX, posY, anchoRender, altoRender, undefined, "FAST");

  // Guardar archivo
  pdf.save(nombreArchivo);
}
