# Corregir la impresión de Historia Clínica a una hoja carta

## Objetivo

Conservar el formato completo y legible, usando el ancho disponible de una hoja tamaño carta y eliminando la segunda hoja vacía.

## Cambios

1. Sustituir el escalado con `zoom`, que en la vista previa reduce el contenido pero conserva una paginación incorrecta.
2. Aplicar la escala al contenido interior mediante `transform`, compensando explícitamente en el contenedor la altura final ya escalada para que el navegador solo contabilice una página.
3. Medir el formulario con los estilos compactos de impresión activos antes de abrir el diálogo del sistema, calculando el mayor tamaño que cabe tanto en el ancho como en el alto imprimible de carta.
4. Fijar el área de impresión a las dimensiones útiles de la hoja, ocultar cualquier desbordamiento residual y evitar cortes o saltos generados por márgenes del documento.
5. Limpiar todos los estilos temporales al cerrar la vista de impresión.

## Verificación

- Abrir la impresión de **Historia clínica general** en Chromium con papel carta y escala predeterminada.
- Confirmar que indica **1 hoja de papel**.
- Revisar que el formulario use prácticamente todo el ancho, que las firmas permanezcan dentro de la hoja y que ningún campo sea omitido o cortado.
- Confirmar que la vista normal y la impresión del paso del doctor no sufran cambios inesperados.

## Detalles técnicos

La corrección separará el marco paginado del contenido escalado: el marco tendrá la altura física útil de carta y el contenido tendrá una transformación visual cuyo alto de flujo será compensado. Esto evita el comportamiento observado en la captura, donde `zoom` achica el formulario pero Chromium todavía crea una página adicional.
