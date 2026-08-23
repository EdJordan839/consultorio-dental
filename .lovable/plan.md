# Teclado numérico y modo día/noche

## 1. Teclado numérico en móviles y tablets

Los campos que solo reciben números abrirán el teclado numérico en celular/iPad, sin cambiar su apariencia ni permitir letras:

- Historia clínica (paso 1): Edad, Teléfono, Teléfono del contacto de emergencia.
- Cualquier campo numérico equivalente en la sección del doctor (por ejemplo signos vitales, si aplica).

Comportamiento: al tocar el campo aparece el teclado numérico; se sigue pudiendo escribir con teclado físico. La edad se limita a dígitos; el teléfono admite dígitos y separadores comunes.

## 2. Botón de modo día / noche

- Botón con icono de sol/luna en la barra superior, junto a los botones de impresión.
- Alterna entre tema claro y oscuro usando los colores ya definidos en el proyecto (mejor contraste para debilidad visual).
- La preferencia se recuerda en el navegador y arranca según la configuración del dispositivo.
- La impresión siempre sale en claro (fondo blanco, texto negro), aunque la pantalla esté en modo noche.
- El botón no aparece en la hoja impresa.

## Detalles técnicos

- `FormBits.tsx`: nueva variante numérica de `Texto` con `inputMode="numeric"` / `"tel"` y `pattern` adecuado; se aplica en `HistoriaClinica.tsx` a edad y teléfonos.
- Tema: hook `useTema` con `localStorage` + `prefers-color-scheme`, que agrega/quita la clase `dark` en `<html>`; aplicado sin parpadeo ni error de hidratación (se resuelve tras montar).
- `styles.css`: regla `@media print` que fuerza el esquema claro.
- Botón de tema en la barra de `src/routes/index.tsx`, con `aria-label` y `print:hidden`.
