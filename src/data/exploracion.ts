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
  "ig_Asimetría facial": "Ausente",
  "ig_Lesiones en piel/labios": "Ausente",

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
  "Sa = Sano",
  "C = Caries",
  "S = Sellador",
  "R = Resina",
  "A = Amalgama",
  "Cr = Corona",
  "PU = Puente",
  "Ca = Carilla",
  "Fr = Fractura",
  "Atr = Atrición",
  "Sens = Sensibilidad",
  "Fis = Fisurado",
  "Flu = Fluorosis",
  "Imp = Implante",
  "Ging = Gingivitis",
  "PC = Periodontitis crónica",
  "PA = Periodontitis apical",
  "Nec = Necrosis",
  "PRev = Pulpitis reversible",
  "PIrr = Pulpitis irreversible",
  "Prov = Provisional / Rest. provisional",
  "Inc = Diente incluido",
  "Impac = Diente impactado",
  "Semi = Semierupcionado",
  "RR = Resto radicular",
  "Malo = Maloclusión",
  "Disc = Discromia",
  "N/P = Ausente",
  "A+C / R+C / Cr+C = Rest. con caries",
];

export const NOMENCLATURA_OPCIONES = [
  { codigo: "Sa", etiqueta: "Sa (Sano)" },
  { codigo: "C", etiqueta: "C (Caries)" },
  { codigo: "S", etiqueta: "S (Sellador)" },
  { codigo: "R", etiqueta: "R (Resina)" },
  { codigo: "A", etiqueta: "A (Amalgama)" },
  { codigo: "Cr", etiqueta: "Cr (Corona)" },
  { codigo: "PU", etiqueta: "PU (Puente)" },
  { codigo: "Ca", etiqueta: "Ca (Carilla)" },
  { codigo: "Fr", etiqueta: "Fr (Fractura)" },
  { codigo: "Atr", etiqueta: "Atr (Atrición)" },
  { codigo: "Sens", etiqueta: "Sens (Sensibilidad)" },
  { codigo: "Fis", etiqueta: "Fis (Fisurado)" },
  { codigo: "Flu", etiqueta: "Flu (Fluorosis)" },
  { codigo: "Imp", etiqueta: "Imp (Implante)" },
  { codigo: "Ging", etiqueta: "Ging (Gingivitis)" },
  { codigo: "PC", etiqueta: "PC (Periodontitis crónica)" },
  { codigo: "PA", etiqueta: "PA (Periodontitis apical)" },
  { codigo: "Nec", etiqueta: "Nec (Necrosis)" },
  { codigo: "PRev", etiqueta: "PRev (Pulpitis reversible)" },
  { codigo: "PIrr", etiqueta: "PIrr (Pulpitis irreversible)" },
  { codigo: "Prov", etiqueta: "Prov (Provisional / Rest. provisional)" },
  { codigo: "Inc", etiqueta: "Inc (Diente incluido)" },
  { codigo: "Impac", etiqueta: "Impac (Diente impactado)" },
  { codigo: "Semi", etiqueta: "Semi (Semierupcionado)" },
  { codigo: "RR", etiqueta: "RR (Resto radicular)" },
  { codigo: "Malo", etiqueta: "Malo (Maloclusión)" },
  { codigo: "Disc", etiqueta: "Disc (Discromia)" },
  { codigo: "N/P", etiqueta: "N/P (Ausente)" },
  { codigo: "A+C", etiqueta: "A+C (Amalgama con caries)" },
  { codigo: "R+C", etiqueta: "R+C (Resina con caries)" },
  { codigo: "S+C", etiqueta: "S+C (Sellador con caries)" },
  { codigo: "Cr+C", etiqueta: "Cr+C (Corona con caries)" },
];

export interface HallazgoIndividualConfig {
  codigo: string;
  etiqueta: string;
  descripcion: string;
  colorBadge: string;
}

export const HALLAZGOS_INDIVIDUALES: HallazgoIndividualConfig[] = [
  {
    codigo: "C",
    etiqueta: "Caries",
    descripcion: "Caries activa / Lesión cariosa",
    colorBadge: "bg-red-100 text-red-700 border-red-300",
  },
  {
    codigo: "A",
    etiqueta: "Amalgama",
    descripcion: "Restauración de amalgama",
    colorBadge: "bg-slate-200 text-slate-800 border-slate-300",
  },
  {
    codigo: "R",
    etiqueta: "Resina",
    descripcion: "Restauración de resina",
    colorBadge: "bg-blue-100 text-blue-800 border-blue-300",
  },
  {
    codigo: "S",
    etiqueta: "Sellador",
    descripcion: "Sellador de fosetas y fisuras",
    colorBadge: "bg-emerald-100 text-emerald-800 border-emerald-300",
  },
  {
    codigo: "Cr",
    etiqueta: "Corona",
    descripcion: "Corona protésica definitiva",
    colorBadge: "bg-amber-100 text-amber-800 border-amber-300",
  },
  {
    codigo: "PU",
    etiqueta: "Puente",
    descripcion: "Póntico o pilar de puente",
    colorBadge: "bg-purple-100 text-purple-800 border-purple-300",
  },
  {
    codigo: "Ca",
    etiqueta: "Carilla",
    descripcion: "Carilla estética",
    colorBadge: "bg-pink-100 text-pink-800 border-pink-300",
  },
  {
    codigo: "Fr",
    etiqueta: "Fractura",
    descripcion: "Fractura dental o coronaria",
    colorBadge: "bg-rose-100 text-rose-800 border-rose-300",
  },
  {
    codigo: "Atr",
    etiqueta: "Atrición",
    descripcion: "Atrición dental",
    colorBadge: "bg-orange-100 text-orange-800 border-orange-300",
  },
  {
    codigo: "Sens",
    etiqueta: "Sensibilidad",
    descripcion: "Hipersensibilidad dentinaria",
    colorBadge: "bg-yellow-100 text-yellow-800 border-yellow-300",
  },
  {
    codigo: "Fis",
    etiqueta: "Fisurado",
    descripcion: "Diente fisurado / Grieta",
    colorBadge: "bg-violet-100 text-violet-800 border-violet-300",
  },
  {
    codigo: "Flu",
    etiqueta: "Fluorosis",
    descripcion: "Fluorosis / Hipomineralización",
    colorBadge: "bg-teal-100 text-teal-800 border-teal-300",
  },
  {
    codigo: "Imp",
    etiqueta: "Implante",
    descripcion: "Implante dental",
    colorBadge: "bg-cyan-100 text-cyan-800 border-cyan-300",
  },
  {
    codigo: "Ging",
    etiqueta: "Gingivitis",
    descripcion: "Inflamación gingival",
    colorBadge: "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300",
  },
  {
    codigo: "PC",
    etiqueta: "Periodontitis crónica",
    descripcion: "Pérdida de soporte / Bolsas",
    colorBadge: "bg-red-200 text-red-900 border-red-400",
  },
  {
    codigo: "PA",
    etiqueta: "Periodontitis apical",
    descripcion: "Lesión periapical / Dolor percusión",
    colorBadge: "bg-amber-200 text-amber-900 border-amber-400",
  },
  {
    codigo: "Nec",
    etiqueta: "Necrosis",
    descripcion: "Necrosis pulpar / No vital",
    colorBadge: "bg-zinc-800 text-zinc-100 border-zinc-900",
  },
  {
    codigo: "PRev",
    etiqueta: "Pulpitis reversible",
    descripcion: "Inflamación pulpar reversible",
    colorBadge: "bg-amber-100 text-amber-800 border-amber-300",
  },
  {
    codigo: "PIrr",
    etiqueta: "Pulpitis irreversible",
    descripcion: "Inflamación pulpar irreversible",
    colorBadge: "bg-rose-200 text-rose-900 border-rose-400",
  },
  {
    codigo: "Prov",
    etiqueta: "Provisional",
    descripcion: "Restauración provisional",
    colorBadge: "bg-lime-100 text-lime-800 border-lime-300",
  },
  {
    codigo: "Inc",
    etiqueta: "Diente incluido",
    descripcion: "Diente retenido dentro del hueso",
    colorBadge: "bg-indigo-100 text-indigo-800 border-indigo-300",
  },
  {
    codigo: "Impac",
    etiqueta: "Diente impactado",
    descripcion: "Diente impactado contra otra estructura",
    colorBadge: "bg-purple-100 text-purple-900 border-purple-300",
  },
  {
    codigo: "Semi",
    etiqueta: "Semierupcionado",
    descripcion: "Erupción incompleta o parcial",
    colorBadge: "bg-sky-100 text-sky-800 border-sky-300",
  },
  {
    codigo: "RR",
    etiqueta: "Resto radicular",
    descripcion: "Resto o fragmento radicular",
    colorBadge: "bg-stone-200 text-stone-800 border-stone-400",
  },
  {
    codigo: "Malo",
    etiqueta: "Maloclusión",
    descripcion: "Alteración de la oclusión / Posición",
    colorBadge: "bg-orange-100 text-orange-900 border-orange-300",
  },
  {
    codigo: "Disc",
    etiqueta: "Discromia",
    descripcion: "Cambio de coloración dental",
    colorBadge: "bg-amber-100 text-amber-900 border-amber-300",
  },
  {
    codigo: "N/P",
    etiqueta: "Ausente",
    descripcion: "Diente no presente / Perdido",
    colorBadge: "bg-gray-200 text-gray-700 border-gray-400",
  },
];

export const NOMENCLATURA_TRATAMIENTOS = [
  "Prof = Profilaxis",
  "SIV = Sellador",
  "RIV = Rest. ionómero",
  "RF = Resina",
  "AM = Amalgama",
  "Endo = Endodoncia",
  "ES = Extr. simple",
  "EC = Extr. cirugía",
  "CZ = Corona",
  "PZ = Puente",
  "Imp = Implante",
  "Prov = Provisional",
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
  { codigo: "Endo", etiqueta: "Endo (Endodoncia / Tx conductos)" },
  { codigo: "ES", etiqueta: "ES (Extracción simple)" },
  { codigo: "EC", etiqueta: "EC (Extracción quirúrgica)" },
  { codigo: "CZ", etiqueta: "CZ (Corona zirconia)" },
  { codigo: "PZ", etiqueta: "PZ (Puente zirconia)" },
  { codigo: "Imp", etiqueta: "Imp (Implante dental)" },
  { codigo: "Prov", etiqueta: "Prov (Restauración provisional)" },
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
  "Caries",
  "Gingivitis",
  "Periodontitis crónica",
  "Periodontitis apical",
  "Necrosis pulpar",
  "Pulpitis reversible",
  "Pulpitis irreversible",
  "Fractura dental",
  "Atrición",
  "Sensibilidad dentinaria",
  "Diente fisurado",
  "Abfracción",
  "Abrasión",
  "Erosión",
  "Absceso periapical con fístula",
  "Absceso periapical sin fístula",
  "Absceso gingival",
  "Fluorosis",
  "Implante dental",
  "Restauración provisional",
  "Bruxismo",
  "Maloclusión",
  "Anodoncia",
  "Discromia",
  "Diente incluido",
  "Diente impactado",
  "Semierupcionado",
  "Resto radicular",
];

export const SUBDIVISIONES_PROFILAXIS = [
  "Cuadrante I",
  "Cuadrante II",
  "Cuadrante III",
  "Cuadrante IV",
  "Superior",
  "Inferior",
];

export const ESPECIALIDADES_INTERCONSULTA = [
  "Endodoncia",
  "Cirugía Maxilofacial",
  "Ortodoncia",
  "Periodoncia",
  "Odontopediatría",
  "Cirugía bucal",
  "Rehabilitador oral",
];

export const PLAN_TRATAMIENTO_OPCIONES = [
  "Profilaxis",
  "Profilaxis bajo anestesia local por cuadrante",
  "Sellador ionomero de vidrio",
  "Restauración ionomero de vidrio",
  "Restauración resina fotocurable",
  "Restauración de amalgama",
  "Reconstrucción",
  "Curación temporal",
  "Retiro de caries previo a la endodoncia",
  "Tratamiento de conductos (Endodoncia)",
  "Retratamiento endodoncia",
  "Poste de fibra de vidrio",
  "Poste metálico colado",
  "Corona zirconia",
  "Alargamiento de corona",
  "Puente de zirconia",
  "Retiro de prótesis fija",
  "Retiro de prótesis provisional",
  "Provisional de acrílico autocurable",
  "Provisional de acrílico termocurable",
  "Restauración provisional",
  "Prótesis flexible",
  "Prótesis transicional superior",
  "Prótesis transicional inferior",
  "Prótesis parcial removible superior",
  "Prótesis parcial removible inferior",
  "Reparación de prótesis",
  "Extracción simple",
  "Extracción por cirugía",
  "Operculectomia",
  "Drenado de absceso",
  "Implante dental",
  "Desgaste selectivo",
  "Barniz desensibilizante",
  "Desmanchado",
  "Blanqueamiento",
  "Guarda oclusal",
  "Interconsulta con especialista",
];
