# Impresión en una sola hoja + aviso antes de imprimir

## Objetivo

1. Que cada paso (historia clínica y exploración) salga en **una sola página** al imprimir, viéndose igual que en pantalla, solo más compacto.
2. Que al pulsar "Imprimir" aparezca primero un **aviso**: si continúa, el formulario podría perderse si aún no está terminado.

## 1. Ajuste a una sola hoja

En lugar de fijar un tamaño de letra pequeño a ojo, el contenido se mide y se escala automáticamente:

- Antes de abrir el diálogo de impresión se mide la altura real del formulario y se compara con el alto útil de una hoja carta (con márgenes).
- Se calcula un factor de reducción y se aplica al bloque impreso mediante `transform: scale(...)` con `transform-origin: top left`, ajustando el ancho para que ocupe toda la hoja.
- Se desactiva el `break-inside: avoid` de secciones y los saltos internos durante la impresión, para que no se fuerce el corte de página.
- Márgenes de página más ajustados (10 mm) y compactación de espacios verticales solo en impresión (menos padding en secciones y filas), de modo que el factor de reducción sea moderado y el texto siga siendo legible.
- Se pone un límite mínimo de escala (aprox. 55%): si el contenido fuera excepcionalmente largo, se reduce hasta ese mínimo y se permite la segunda hoja antes que volver el texto ilegible.
- El odontograma (imagen + marcas) se escala junto con el resto, conservando su proporción.

## 2. Aviso antes de imprimir

- Al hacer clic en "Imprimir historia clínica" / "Imprimir exploración" se abre un cuadro de diálogo modal (no el `confirm` del navegador) con el texto de advertencia, por ejemplo:
  "Los datos capturados no se guardan. Si continúas con la impresión y después recargas o cierras la página, el formulario se borrará. ¿Deseas imprimir ahora?"
- Botones: "Cancelar" (vuelve al formulario) e "Imprimir de todos modos".
- El diálogo no se imprime (oculto en `@media print`).
- Mismo aviso en ambos pasos.

## Detalles técnicos

- Nuevo componente `src/components/clinica/DialogoImpresion.tsx` (modal accesible, con foco y cierre con Escape), reutilizando los estilos/tokens existentes.
- Nuevo hook o utilidad `src/lib/impresion.ts`: mide el contenedor a imprimir, calcula la escala y la escribe en una variable CSS (`--escala-impresion`) en `document.documentElement`; se limpia después de `afterprint`.
- `src/styles.css`: dentro de `@media print`, aplicar la escala al contenedor principal, reducir márgenes/paddings, quitar `break-inside: avoid` forzado y ocultar el modal.
- `src/routes/index.tsx`: el botón de imprimir abre el modal; al confirmar se calcula la escala y se llama a `window.print()`.
- Sin backend ni cambios en los datos capturados.
