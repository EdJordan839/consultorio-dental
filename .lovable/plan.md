# Evitar el aviso "Se impidió que este sitio imprima automáticamente" en iPhone/iPad

## Qué está pasando

Safari en iOS/iPadOS bloquea la orden de impresión hecha desde JavaScript cuando la página está incrustada dentro de otra (por ejemplo, la vista previa de Lovable o un navegador dentro de una app como WhatsApp/Instagram). En ese caso muestra el aviso y no abre AirPrint, aunque el usuario haya pulsado el botón.

El código actual ya llama a la impresión de forma inmediata al pulsar el botón, así que el problema no es un retraso: es el contexto embebido.

## Solución propuesta

1. Detectar al cargar si la página está embebida (iframe o navegador dentro de app) y si el dispositivo es iOS/iPadOS.
2. En ese caso, el botón "Imprimir" ya no intenta imprimir directamente: abre la misma página en una pestaña completa de Safari (nivel superior) con un parámetro `?imprimir=1`, dentro del gesto del usuario.
3. Al abrir la página ya en pestaña completa con ese parámetro, se muestra un botón grande y destacado "Imprimir ahora" (no se dispara la impresión sola, porque Safari también bloquea la impresión automática al cargar). Un solo toque en ese botón abre AirPrint/PDF correctamente.
4. Fuera de iOS, o ya en pestaña completa, el comportamiento actual se mantiene sin cambios: un toque imprime directo.
5. Sustituir el mensaje informativo actual por uno más claro y solo cuando aplique: explicar en una línea que en iPhone/iPad la impresión se abre en pestaña completa.
6. Si la apertura de la pestaña queda bloqueada por el bloqueador de ventanas emergentes, se muestra un enlace visible para abrirla manualmente, más la instrucción de usar Compartir → Imprimir de Safari como último recurso.

## Lo que no cambia

- El formato de impresión en una sola hoja carta ya corregido.
- El aviso de borrado del formulario y el flujo del paso 1 / paso 2.

## Detalles técnicos

- `src/lib/impresion.ts`: añadir detección de contexto (`window.self !== window.top`, iOS/WKWebView reutilizando `src/lib/dispositivo.ts`) y una función que decide entre imprimir directo o abrir la URL de nivel superior con `?imprimir=1` mediante `window.open(..., "_blank")`.
- `src/routes/index.tsx`: leer el parámetro `imprimir` al montar para mostrar el botón destacado "Imprimir ahora", y ajustar el banner informativo a los casos reales.
- No se usa `setTimeout` antes de `window.print()` en ningún camino, para no perder el gesto del usuario.

## Verificación

- Probar en la vista previa embebida: el botón debe abrir pestaña nueva en lugar de mostrar el aviso de Safari.
- Probar en Safari a pantalla completa en iPhone/iPad: un toque abre AirPrint sin aviso.
- Confirmar en escritorio que la impresión sigue siendo de un solo toque y de una sola hoja carta.
