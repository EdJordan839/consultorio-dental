// Textos tomados literalmente de la hoja "Exploración fisica" del archivo original.

export const EXPLORACION_TITULO = "Formato de exploración intraoral y extraoral";

export const CONSULTORIO_EXPLORACION = {
  nombre: "Consultorio dental Dr. Saul David Porras Balderrama",
  domicilio: "Domicilio: Calle Ignacio Allende #3618 Linss 31020 Chihuahua, Chih.",
  cedula: "Cédula Profesional: 10890148",
  telefono: "Teléfono: 6141328041",
  responsable: "Responsable Sanitario: Dr. Saul David Porras Balderrama",
};

export const PRESENTE_AUSENTE = ["Presente", "Ausente"];
export const GANGLIOS = ["Normales", "Aumentados", "Dolores"];
export const APERTURA = ["Normal", "Limitado"];
export const RUIDOS = ["No", "Chasquidos", "Crepitación"];
export const SI_NO = ["Si", "No"];
export const TEJIDOS_BLANDOS_OPC = ["Normal", "Lesión", "Alteración"];
export const HIGIENE = ["Buena", "Regular", "Mala"];
export const ENCIA = ["Sana", "Eritematosa", "Edematosa", "Sangrante"];

export const INSPECCION_GENERAL = [
  { label: "Asimetría facial", options: PRESENTE_AUSENTE },
  { label: "Lesiones en piel/labios", options: PRESENTE_AUSENTE },
];

export const PALPACION = [
  { label: "Submandibulares", options: GANGLIOS },
  { label: "Cervicales", options: GANGLIOS },
];

export const ATM = [
  { label: "Rango de apertura", options: APERTURA },
  { label: "Ruidos articulares", options: RUIDOS },
  { label: "Dolor a la palpación", options: SI_NO },
];

export const TEJIDOS_BLANDOS = [
  { label: "Mucosa (carrillos/labios)", options: TEJIDOS_BLANDOS_OPC },
  { label: "Lengua/piso de boca", options: TEJIDOS_BLANDOS_OPC },
  { label: "Paladar", options: TEJIDOS_BLANDOS_OPC },
];

export const TEJIDOS_DUROS = [
  { label: "Higiene oral", options: HIGIENE },
  { label: "Presencia de placadentobacteriana/cálculo", options: SI_NO },
  { label: "Encia", options: ENCIA },
  { label: "Recesiones", options: SI_NO },
  { label: "Movilidad", options: SI_NO },
  { label: "Sensibilidad", options: SI_NO },
];

export const VALORES_PREDETERMINADOS_EXPLORACION: Record<string, string> = {
  // Inspección general
  "ig_Asimetría facial": "Presente",
  "ig_Lesiones en piel/labios": "Presente",

  // Palpación (Ganglios linfáticos)
  pa_Submandibulares: "Normales",
  pa_Cervicales: "Normales",

  // Articulación temporomandibular
  "atm_Rango de apertura": "Normal",
  "atm_Ruidos articulares": "No",
  "atm_Dolor a la palpación": "No",

  // Tejidos blandos
  "tb_Mucosa (carrillos/labios)": "Normal",
  "tb_Lengua/piso de boca": "Normal",
  tb_Paladar: "Normal",

  // Tejidos duros
  "td_Higiene oral": "Buena",
  "td_Presencia de placadentobacteriana/cálculo": "No",
  td_Encia: "Sana",
  td_Recesiones: "No",
  td_Movilidad: "No",
  td_Sensibilidad: "No",
  "td_Sensibilidad ": "No",
};

export const NOMENCLATURA = [
  "C = Caries",
  "S = Sellador",
  "R = Resina",
  "A = Amalgama",
  "N/P = Ausente",
  "Cr = Corona",
  "PU = Puente",
  "Ca = Carilla",
  "Sa = Sano",
];

export const NOMENCLATURA_OPCIONES = [
  { codigo: "Sa", etiqueta: "Sa (Sano)" },
  { codigo: "C", etiqueta: "C (Caries)" },
  { codigo: "S", etiqueta: "S (Sellador)" },
  { codigo: "R", etiqueta: "R (Resina)" },
  { codigo: "A", etiqueta: "A (Amalgama)" },
  { codigo: "N/P", etiqueta: "N/P (Ausente)" },
  { codigo: "Cr", etiqueta: "Cr (Corona)" },
  { codigo: "PU", etiqueta: "PU (Puente)" },
  { codigo: "Ca", etiqueta: "Ca (Carilla)" },
];

export const NOMENCLATURA_TRATAMIENTOS = [
  "Prof = Profilaxis",
  "SIV = Sellador",
  "RIV = Rest. ionómero",
  "RF = Resina",
  "AM = Amalgama",
  "ES = Extr. simple",
  "EC = Extr. cirugía",
  "CZ = Corona",
  "PZ = Puente",
  "Prot = Prótesis",
  "G = Guarda",
  "Sa = Sin tx / Sano",
];

export const NOMENCLATURA_TRATAMIENTOS_OPCIONES = [
  { codigo: "Sa", etiqueta: "Sa (Sin tx / Sano)" },
  { codigo: "Prof", etiqueta: "Prof (Profilaxis)" },
  { codigo: "SIV", etiqueta: "SIV (Sellador ionómero)" },
  { codigo: "RIV", etiqueta: "RIV (Restauración ionómero)" },
  { codigo: "RF", etiqueta: "RF (Resina fotocurable)" },
  { codigo: "AM", etiqueta: "AM (Amalgama)" },
  { codigo: "ES", etiqueta: "ES (Extracción simple)" },
  { codigo: "EC", etiqueta: "EC (Extracción quirúrgica)" },
  { codigo: "CZ", etiqueta: "CZ (Corona zirconia)" },
  { codigo: "PZ", etiqueta: "PZ (Puente zirconia)" },
  { codigo: "Prot", etiqueta: "Prot (Prótesis)" },
  { codigo: "G", etiqueta: "G (Guarda)" },
];

export const DIENTES_SUPERIORES = [
  "18",
  "17",
  "16",
  "15",
  "14",
  "13",
  "12",
  "11",
  "21",
  "22",
  "23",
  "24",
  "25",
  "26",
  "27",
  "28",
];

export const DIENTES_INFERIORES = [
  "48",
  "47",
  "46",
  "45",
  "44",
  "43",
  "42",
  "41",
  "31",
  "32",
  "33",
  "34",
  "35",
  "36",
  "37",
  "38",
];

export const DIAGNOSTICO_OPCIONES = [
  "Gingivitis",
  "Periodontitis crónica",
  "Caries",
  "Bruxismo",
  "Maloclusión",
  "Anodoncia",
  "Fractura coronaria",
  "Fluorosis",
  "Discromia",
];

export const PLAN_TRATAMIENTO_OPCIONES = [
  "Profilaxis",
  "Sellador ionomero de vidrio",
  "Restauración ionomero de vidrio",
  "Restauración resina fotocurable",
  "Restauración de amalgama",
  "Extracción simple",
  "Extracción por cirugía",
  "Corona zirconia",
  "Puente de zirconia",
  "Prótesis transicional superior",
  "Prótesis transicional inferior",
  "Prótesis parcial removible superior",
  "Prótesis parcial removible inferior",
  "Guarda",
];
