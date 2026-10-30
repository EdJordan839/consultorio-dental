// Textos tomados literalmente de la hoja "Historia clinica" del archivo original.

export const CONSULTORIO = {
  titulo: "HISTORIA CLINICA GENERAL",
  nombre: "Consultorio dental Dr. Saul David Porras Balderrama",
  domicilio: "Domicilio: Calle Ignacio Allende #3618 Linss 31020 Chihuahua, Chih.",
  cedula: "Cédula Profesional: 10890148",
  telefono: "Teléfono: 6141328041",
  responsable: "Responsable Sanitario: Dr. Saul David Porras Balderrama",
  alergiasTitulo: "Alergias o consideraciones de importancia",
  firmaPaciente: "NOMBRE Y FIRMA DEL PACIENTE / RESPONSABLE O TUTOR",
  firmaDoctor: "Saul David Porras Balderrama",
  firmaDoctorCed: "Cirujano Dentista Ced. Prof. 10890148",
};

export const SEXO = ["M", "F"];

export const ESTADO_CIVIL = [
  "Soltero",
  "Soltera",
  "Casado",
  "Casada",
  "Viudo",
  "Viuda",
  "Divorciado",
  "Divorciada",
  "Unión libre",
];

export const MOTIVO_CONSULTA = [
  "Revisión",
  "Dolor",
  "Caries",
  "Limpieza",
  "Quiero brackets",
  "Se me rompio un diente",
  "Extracción",
  "Dientes flojos",
  "Otro",
];

export const SI_NO = ["Si", "No"];

export const HEREDOFAMILIARES = [
  "Madre",
  "Padre",
  "Abuelo materno",
  "Abuela materna",
  "Abuelo paterno",
  "Abuela paterna",
];

export const NO_PATOLOGICOS = ["Inmunizaciones", "Control de signos vitales y somatometría"];

export interface SignoVitalDef {
  id: string;
  etiqueta: string;
  unidad: string;
  placeholder: string;
  ancho?: string;
  inputMode?: "numeric" | "decimal" | "text";
}

export const VALORES_PREDETERMINADOS_SIGNOS: Record<string, string> = {
  spo2: "98",
  ppm: "80",
  rpm: "18",
  mmhg: "120/80",
  temp: "36.5",
};

export const SIGNOS_VITALES: SignoVitalDef[] = [
  {
    id: "spo2",
    etiqueta: "SpO2",
    unidad: "SpO2",
    placeholder: "98",
    inputMode: "numeric",
    ancho: "w-14",
  },
  {
    id: "ppm",
    etiqueta: "Pulso",
    unidad: "ppm",
    placeholder: "80",
    inputMode: "numeric",
    ancho: "w-14",
  },
  {
    id: "rpm",
    etiqueta: "Resp.",
    unidad: "rpm",
    placeholder: "18",
    inputMode: "numeric",
    ancho: "w-14",
  },
  {
    id: "mmhg",
    etiqueta: "P.A.",
    unidad: "mmHg",
    placeholder: "120/80",
    inputMode: "numeric",
    ancho: "w-20",
  },
  {
    id: "temp",
    etiqueta: "Temp.",
    unidad: "°C",
    placeholder: "36.5",
    inputMode: "decimal",
    ancho: "w-14",
  },
  {
    id: "mts",
    etiqueta: "Talla",
    unidad: "mts",
    placeholder: "1.70",
    inputMode: "decimal",
    ancho: "w-14",
  },
  {
    id: "kg",
    etiqueta: "Peso",
    unidad: "kg",
    placeholder: "70",
    inputMode: "decimal",
    ancho: "w-14",
  },
];

export const PATOLOGICOS = [
  "Hospitalizaciones en los últimos 2 años",
  "Atención médica en los últimos 6 meses",
  "Atención odontológica en los últimos 6 meses",
  "Problemas durante la anestesia local",
  "Problemas de coagulación",
  "Tabaquismo/Alcoholismo/Farmacodependiente",
  "Alergia a algún medicamento",
  "Medicación en los últimos 6 meses",
];

export const GINECOLOGICO_TITULO = "Ginecológico";
export const GINECOLOGICO_PREGUNTA = "Esta usted embarazada o lactando?";

export const ENFERMEDADES_TITULO = "PADECIMIENTO DE ALGUNA DE LAS SIGUIENTES ENFERMEDADES?";

export const ENFERMEDADES_COL1 = [
  "Trastornos cardiacos",
  "Infarto al miocardio",
  "Soplo cardiaco",
  "Hipertensión arterial",
  "Hipotensión arterial",
  "Sinusitis",
  "Tratamiento psiquiátrico",
  "Depresión",
  "Lesión en columna",
];

export const ENFERMEDADES_COL2 = [
  "Asma",
  "Dificultad respiratoria",
  "Tuberculosis",
  "Bronquitis",
  "Hepatitis",
  "Cirrosis",
  "Anemia",
  "Leucemia",
  "Lesión en cadera",
];

export const ENFERMEDADES_COL3 = [
  "Diabetes",
  "Epilepsia",
  "Convulsiones",
  "Hipertiroidismo",
  "Hipotiroidismo",
  "SIDA/VIH",
  "Sifilis/Herpes",
];

export const OTRA_LABEL = "Otra:";
export const PUEDE_SER_RECOSTADO = "¿Puede ser recostado(a)?";
