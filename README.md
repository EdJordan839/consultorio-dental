# Clinical Form Faithful

IMPORTANTE — EL ARCHIVO ADJUNTO ES LA FUENTE ÚNICA DE LOS FORMATOS

El archivo "Historia clinica.xlsx" que estoy adjuntando contiene los formatos reales que utiliza la clínica.

Debes analizar directamente ese archivo y construir los formularios web tomando como referencia EXACTA su contenido.

NO debes inventar, resumir, eliminar, combinar, cambiar ni sustituir campos.

Quiero que los formularios web contengan EXACTAMENTE la información que aparece en el documento original.

Esto significa respetar:

- Exactamente los textos de las preguntas.

- Exactamente los nombres de los campos.

- Exactamente las opciones de respuesta.

- Exactamente las casillas de selección.

- Exactamente las secciones.

- Exactamente los datos solicitados.

- El orden lógico en el que aparecen.

- Los encabezados y títulos.

- Las instrucciones que aparecen en el documento.

- Las opciones "Sí / No" u otras opciones exactamente como aparecen.

- Los campos de texto.

- Las fechas.

- Los datos personales solicitados.

- Las secciones correspondientes al paciente.

- Las secciones correspondientes al doctor.

NO quiero que hagas una versión "similar" de los formatos.

QUIERO UNA DIGITALIZACIÓN DE LOS FORMATOS EXISTENTES.

Si en el Excel existe una pregunta o campo, debe existir también en la aplicación.

Si en el Excel existen varias opciones para una pregunta, deben aparecer todas las opciones en la aplicación.

Si una sección tiene varios campos, deben mantenerse todos.

NO elimines campos simplemente porque parezcan repetitivos o poco importantes.

NO cambies la redacción de las preguntas.

NO sustituyas una pregunta por otra más corta.

NO agregues preguntas que no existan en el documento.

La apariencia puede adaptarse a una interfaz web moderna y responsiva, pero el CONTENIDO debe mantenerse fiel al documento original.

==================================================

REGLA PRIORITARIA

==================================================

Antes de comenzar a programar:

1. Lee y analiza COMPLETAMENTE el archivo "Historia clinica.xlsx".

2. Identifica todos los formatos, hojas, secciones, campos y opciones existentes.

3. Determina qué partes corresponden al paciente y cuáles corresponden al doctor.

4. Utiliza esa información para construir los formularios.

5. No continúes con una versión simplificada.

Si existe alguna duda sobre cómo convertir un elemento del Excel en un componente web, conserva el contenido original y adapta únicamente la forma de interacción.

Por ejemplo:

- Una casilla del documento → checkbox.

- Una opción única → radio button.

- Varias opciones → checkboxes.

- Un campo para escribir → input o textarea.

- Una fecha → selector de fecha.

- Una sección → sección claramente identificada.

- Un espacio para información → campo equivalente en pantalla.

Pero en todos los casos, el TEXTO y las opciones deben ser exactamente los del documento.

==================================================

VALIDACIÓN CONTRA EL DOCUMENTO

==================================================

Antes de considerar terminado el proyecto, realiza una revisión comparativa entre la aplicación y "Historia clinica.xlsx".

Verifica que:

- No falte ningún campo.

- No falte ninguna pregunta.

- No falte ninguna opción.

- No falte ninguna sección.

- No se haya cambiado ningún texto.

- No se hayan agregado campos que no existen.

- El orden y agrupación de la información sean coherentes con el documento original.

La prioridad absoluta es la fidelidad al documento proporcionado.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://verbatim-forms.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ea89e1de-c7fe-49ca-a2f7-af6e2eed4c19).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
