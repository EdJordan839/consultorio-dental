# Fecha/hora automática y alergias enlazadas

Ambas funciones son 100% posibles sin backend: todo ocurre en el navegador del dispositivo, sin guardar nada.

## 1. Fecha y hora del dispositivo

- Al abrir el formulario, el campo **Fecha** se llena solo con la fecha actual del dispositivo (el doctor o el paciente puede cambiarla si quiere).
- En el encabezado de las dos hojas se muestra la **fecha y hora actual** (por ejemplo `22/08/2026 22:39 h`), actualizándose cada minuto mientras la página está abierta.
- Esa fecha y hora también aparece al imprimir, para que quede constancia del momento del llenado.

## 2. Alergias que se transcriben solas

En **Antecedentes personales patológicos**, el renglón `Alergia a algún medicamento`:

- Si se marca **Si** y se escribe el medicamento en OBSERVACIONES, ese texto aparece automáticamente en el recuadro superior **Alergias o consideraciones de importancia**.
- El texto se agrega con el prefijo `Alergia a medicamento: X` para que se entienda de dónde viene.
- Si se cambia el medicamento escrito, la línea de arriba se actualiza; si se marca **No** o se borra el texto, la línea desaparece del recuadro.
- Lo que el paciente haya escrito a mano en el recuadro de alergias **nunca se borra**: la línea automática se mantiene aparte y solo se suma a lo escrito manualmente.

## Detalles técnicos

- `src/components/clinica/HistoriaClinica.tsx`: la fecha inicial se toma con `new Date()` dentro de un `useEffect` (evita desajuste de hidratación en SSR); un pequeño `useState` + `setInterval` mantiene el reloj del encabezado.
- El recuadro de alergias pasa a mostrar el valor manual (`alergias`) más una línea derivada de `ap_Alergia a algún medicamento` y `apObs_Alergia a algún medicamento`, calculada en render; el textarea sigue editando solo la parte manual, y la línea automática se muestra debajo, marcada visualmente y también visible al imprimir.
- Sin persistencia, sin base de datos: al recargar se pierde todo, tal como está definido hoy.
