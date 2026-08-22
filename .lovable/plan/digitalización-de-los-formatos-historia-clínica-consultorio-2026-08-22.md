# Digitalización de los formatos "Historia clínica" — Consultorio Dr. Saúl David Porras Balderrama

Aplicación web que reproduce **exactamente** las dos hojas del Excel: `Historia clinica` y `Exploración fisica`. Los datos no se guardan en ninguna base de datos: se capturan, se imprimen y se descartan al recargar.

## Flujo

```text
Paso 1 (PACIENTE)  ->  Imprimir historia clínica  ->  [Continuar: sección del doctor]
Paso 2 (DOCTOR)    ->  Exploración + odontograma  ->  Imprimir exploración
```

Un solo formulario en pantalla dividido en dos pasos. Al terminar el paso 1 el paciente puede imprimir su hoja; un botón de transición abre el paso 2 (uso del doctor) conservando en pantalla el nombre y la fecha ya capturados.

## Paso 1 — Hoja "Historia clínica" (contenido literal)

Encabezado fijo: `HISTORIA CLINICA GENERAL`, datos del consultorio (domicilio, teléfono 6141328041, Cédula Profesional 10890148, Responsable Sanitario) y el recuadro `Alergias o consideraciones de importancia`.

Identificación: Nombres y apellidos · Fecha · Fecha de nacimiento · Sexo (M / F) · Domicilio · Estado civil (Soltero, Soltera, Casado, Casada, Viudo, Viuda, Divorciado, Divorciada, Unión libre) · Ocupación · Edad · Teléfono · Contacto en caso de emergencia + Teléfono · Motivo de consulta (Revisión, Dolor, Caries, Limpieza, Quiero brackets, Se me rompio un diente, Extracción, Dientes flojos) · Referido por.

ANTECEDENTES HEREDOFAMILIARES: Madre/Padre · Abuelos.

ANTECEDENTES PERSONALES NO PATOLÓGICOS: Inmunizaciones · Control de signos vitales y somatometría.

ANTECEDENTES PERSONALES PATOLÓGICOS (cada uno Si/No + su campo de OBSERVACIONES a la derecha): Hospitalizaciones en los últimos 2 años · Atención médica en los últimos 6 meses · Atención odontológica en los últimos 6 meses · Problemas durante la anestesia local · Problemas de coagulación · Tabaquismo/Alcoholismo/Farmacodependiente · Alergia a algún medicamento · Medicación en los últimos 6 meses · Ginecológico · Esta usted embarazada o lactando?

PADECIMIENTO DE ALGUNA DE LAS SIGUIENTES ENFERMEDADES? — las tres columnas completas, cada una Si/No:
Trastornos cardiacos, Infarto al miocardio, Soplo cardiaco, Hipertensión arterial, Hipotensión arterial, Sinusitis, Tratamiento psiquiátrico, Depresión, Lesión en columna · Asma, Dificultad respiratoria, Tuberculosis, Bronquitis, Hepatitis, Cirrosis, Anemia, Leucemia, Lesión en cadera · Diabetes, Epilepsia, Convulsiones, Hipertiroidismo, Hipotiroidismo, SIDA/VIH, Sifilis/Herpes, Otra:, Puede ser recostado.

Observaciones (texto libre) y bloque de firmas: `NOMBRE Y FIRMA DEL PACIENTE / RESPONSABLE O TUTOR` y `Saul David Porras Balderrama — Cirujano Dentista Ced. Prof. 10890148`.

## Paso 2 — Hoja "Exploración física" (contenido literal)

Encabezado `Formato de exploración intraoral y extraoral` con los mismos datos del consultorio, Nombres y apellidos y Fecha.

- Inspección general: Asimetría facial (Presente/Ausente) · Lesiones en piel/labios (Presente/Ausente)
- Palpación — Ganlios linfáticos: Submandibulares y Cervicales (Normales/Aumentados/Dolores)
- Articulación temporomandibular: Rango de apertura (Normal/Limitado) · Ruidos articulares (No/Chasquidos/Crepitación) · Dolor a la palpación (Si/No)
- Tejidos blandos: Mucosa (carrillos/labios), Lengua/piso de boca, Paladar (Normal/Lesión/Alteración)
- Tejidos duros: Higiene oral (Buena/Regular/Mala) · Presencia de placadentobacteriana/cálculo (Si/No) · Encia (Sana/Eritematosa/Edematosa/Sangrante) · Recesiones (Si/No) · Movilidad (Si/No) · Sensibilidad (Si/No)
- Odontograma con el diagrama dental del Excel: dos arcadas (superior e inferior, 16 casillas cada una) con la nomenclatura C= Caries, S= Sellador, R= Resina, A= Amalgama, N/P= Ausente, Cr = Corona, PU = Puente, Ca = Carilla. Además el doctor elige un color de una paleta y pinta sobre el diagrama la cara/zona del diente afectada; hay borrador y botón para limpiar el marcado.
- Diagnóstico (Gingivitis, Periodontitis crónica, Caries, Bruxismo, Maloclusión, Anodoncia, Fractura coronaria, Fluorosis, Discromia) — varias selecciones, como en el Excel que permite varias celdas.
- Plan de tratamiento (Profilaxis, Sellador ionomero de vidrio, Restauración ionomero de vidrio, Restauración resina fotocurable, Restauración de amalgama, Extracción simple, Extracción por cirugía, Corona zirconia, Puente de zirconia, Prótesis transicional superior, Prótesis transicional inferior, Prótesis parcial removible superior, Prótesis parcial removible inferior, Guarda) — varias selecciones.
- Firma: Saul David Porras Balderrama · Cirujano Dentista Ced. Prof. 10890148.

## Detalles técnicos

- Ruta única `/` (TanStack Start) con estado local React; sin backend, sin persistencia.
- Definición de todos los campos en módulos de datos (`src/data/historiaClinica.ts`, `src/data/exploracion.ts`) con los textos copiados literalmente del Excel, para poder auditar campo por campo contra el documento.
- Impresión con `window.print()` y hojas de estilo `@media print` (tamaño carta) que ocultan navegación y botones; el paso 1 y el paso 2 se imprimen por separado.
- Odontograma: la imagen del diagrama incluida en el Excel se extrae y se usa como fondo; encima, un `<canvas>` para el marcado con colores y las casillas de nomenclatura por diente.
- Diseño clínico sobrio y responsivo (tokens en `src/styles.css`), sin alterar ningún texto del formato.

## Validación final

Revisión campo por campo contra las hojas del Excel: ningún campo, pregunta, opción ni sección omitida, ningún texto modificado y ningún campo agregado.
