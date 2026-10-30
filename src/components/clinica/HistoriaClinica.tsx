import { useEffect, useState } from "react";
import { CheckCheck, RotateCcw } from "lucide-react";
import {
  AreaTexto,
  AreaTextoCompacta,
  Campo,
  Lista,
  Seccion,
  SelectorFechaNacimiento,
  SelectorSiNo,
  SelectorSiNoNA,
  Texto,
  TextoNumerico,
} from "./FormBits";
import { RelojDispositivo } from "./RelojDispositivo";
import {
  CONSULTORIO,
  ENFERMEDADES_COL1,
  ENFERMEDADES_COL2,
  ENFERMEDADES_COL3,
  ENFERMEDADES_TITULO,
  ESTADO_CIVIL,
  GINECOLOGICO_PREGUNTA,
  GINECOLOGICO_TITULO,
  HEREDOFAMILIARES,
  MOTIVO_CONSULTA,
  NO_PATOLOGICOS,
  OTRA_LABEL,
  PATOLOGICOS,
  PUEDE_SER_RECOSTADO,
  SEXO,
  SIGNOS_VITALES,
  VALORES_PREDETERMINADOS_SIGNOS,
} from "@/data/historiaClinica";

type Str = Record<string, string>;

const TODAS_ENFERMEDADES = [...ENFERMEDADES_COL1, ...ENFERMEDADES_COL2, ...ENFERMEDADES_COL3];

function crearValoresIniciales(): Str {
  const init: Str = {
    recostado: "Si",
    gineco: "No",
    np_Inmunizaciones: "Completo",
    nacionalidad: "Mexicana",
    sv_unidad_mts: "mts",
    sv_unidad_kg: "kg",
  };
  for (const [id, defVal] of Object.entries(VALORES_PREDETERMINADOS_SIGNOS)) {
    init[`sv_${id}`] = defVal;
  }
  for (const pat of PATOLOGICOS) {
    init[`ap_${pat}`] = "No";
  }
  for (const enf of TODAS_ENFERMEDADES) {
    init[`enf_${enf}`] = "No";
  }

  // Generar resumen inicial sincronizado
  const resumenInicial = SIGNOS_VITALES.map((s) => {
    const v = VALORES_PREDETERMINADOS_SIGNOS[s.id];
    return v ? `${v} | ${s.unidad}` : "";
  })
    .filter(Boolean)
    .join(" | ");

  init["np_Control de signos vitales y somatometría"] = resumenInicial;

  return init;
}

function calcularConversionPeso(valorStr: string, unidad: "kg" | "lbs"): string {
  if (!valorStr) return "";
  const num = parseFloat(valorStr.replace(/[^\d.]/g, ""));
  if (isNaN(num) || num <= 0) return "";
  if (unidad === "kg") {
    const lbs = num * 2.20462;
    return `≈ ${lbs.toFixed(1).replace(/\.0$/, "")} lbs`;
  } else {
    const kg = num / 2.20462;
    return `≈ ${kg.toFixed(1).replace(/\.0$/, "")} kg`;
  }
}

function calcularConversionTalla(valorStr: string, unidad: "mts" | "ft"): string {
  const str = valorStr.trim();
  if (!str) return "";
  if (unidad === "mts") {
    const mts = parseFloat(str.replace(/[^\d.]/g, ""));
    if (isNaN(mts) || mts <= 0) return "";
    const totalPulgadas = mts * 39.3700787;
    const pies = Math.floor(totalPulgadas / 12);
    const pulgadas = Math.round(totalPulgadas % 12);
    const piesDecimal = (mts / 0.3048).toFixed(2);
    return `≈ ${piesDecimal} ft (${pies}'${pulgadas}")`;
  } else {
    let mts = 0;
    if (str.includes("'") || str.includes('"') || str.includes("ft") || str.includes("pie")) {
      const match = str.match(/(\d+)(?:'|\s*ft|\s*pies?)?\s*(\d+(?:\.\d+)?)?/);
      if (match) {
        const ft = parseFloat(match[1]) || 0;
        const inc = parseFloat(match[2]) || 0;
        mts = ft * 0.3048 + inc * 0.0254;
      }
    } else {
      const ft = parseFloat(str.replace(/[^\d.]/g, ""));
      if (!isNaN(ft) && ft > 0) {
        mts = ft * 0.3048;
      }
    }
    if (mts <= 0 || isNaN(mts)) return "";
    const mtsRedondeado = (Math.round(mts * 100) / 100).toFixed(2);
    return `≈ ${mtsRedondeado} m`;
  }
}

function extraerSignoAntiguo(texto: string, unidad: string): string {
  if (!texto) return "";
  const uEsc = unidad.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`([0-9]+(?:[./][0-9]+)?)\\s*\\|?\\s*${uEsc}`, "i");
  const m = texto.match(re);
  return m ? m[1] : "";
}

function formatearPresionArterial(raw: string, prev: string = ""): string {
  // Permite borrar la diagonal con backspace sin que se vuelva a agregar inmediatamente
  if (prev.endsWith("/") && raw === prev.slice(0, -1)) {
    return raw;
  }

  const limpio = raw.replace(/[^\d/]/g, "");
  if (!limpio) return "";

  if (limpio.includes("/")) {
    const partes = limpio.split("/");
    const sis = partes[0].slice(0, 3);
    const dia = partes.slice(1).join("").replace(/\D/g, "").slice(0, 3);
    if (limpio.endsWith("/") && !dia) {
      return `${sis}/`;
    }
    return dia ? `${sis}/${dia}` : `${sis}/`;
  }

  const digitos = limpio.replace(/\D/g, "");
  if (digitos.length <= 2) {
    return digitos;
  }

  // Si inicia con 1 o 2 (ej. sistólica habitual 100-260 mmHg)
  if (digitos.startsWith("1") || digitos.startsWith("2")) {
    if (digitos.length === 3) {
      return `${digitos}/`;
    }
    const sis = digitos.slice(0, 3);
    const dia = digitos.slice(3, 6);
    return dia ? `${sis}/${dia}` : `${sis}/`;
  }

  // Si inicia con 7, 8, 9 (ej. hipotensión 70-99 mmHg)
  if (digitos.length >= 3) {
    const sis = digitos.slice(0, 2);
    const dia = digitos.slice(2, 5);
    return dia ? `${sis}/${dia}` : `${sis}/`;
  }

  return digitos;
}

function formatearTemperatura(raw: string, prev: string = ""): string {
  if (prev.endsWith(".") && raw === prev.slice(0, -1)) {
    return raw;
  }

  const limpio = raw.replace(/[^\d.]/g, "");
  if (!limpio) return "";

  if (limpio.includes(".")) {
    const partes = limpio.split(".");
    const ent = partes[0].slice(0, 2);
    const dec = partes.slice(1).join("").replace(/\D/g, "").slice(0, 1);
    if (limpio.endsWith(".") && !dec) {
      return `${ent}.`;
    }
    return dec ? `${ent}.${dec}` : ent;
  }

  const digitos = limpio.replace(/\D/g, "");
  if (digitos.length <= 2) {
    return digitos;
  }

  // 3 dígitos sin punto: ej. 365 -> 36.5, 370 -> 37.0
  const ent = digitos.slice(0, 2);
  const dec = digitos.slice(2, 3);
  return `${ent}.${dec}`;
}

function formatearTalla(raw: string, prev: string = ""): string {
  if (prev.endsWith(".") && raw === prev.slice(0, -1)) {
    return raw;
  }

  const limpio = raw.replace(/[^\d.]/g, "");
  if (!limpio) return "";

  if (limpio.includes(".")) {
    const partes = limpio.split(".");
    const ent = partes[0].slice(0, 1);
    const dec = partes.slice(1).join("").replace(/\D/g, "").slice(0, 2);
    if (limpio.endsWith(".") && !dec) {
      return `${ent}.`;
    }
    return dec ? `${ent}.${dec}` : ent;
  }

  const digitos = limpio.replace(/\D/g, "");
  if (digitos.length <= 1) {
    return digitos;
  }

  // 2 dígitos: ej. 17 -> 1.7
  if (digitos.length === 2) {
    return `${digitos[0]}.${digitos[1]}`;
  }

  // 3 o más dígitos: ej. 170 -> 1.70, 165 -> 1.65
  const ent = digitos[0];
  const dec = digitos.slice(1, 3);
  return `${ent}.${dec}`;
}

function autoFormatearSigno(
  id: string,
  nuevo: string,
  anterior: string = "",
  unidad: string = "",
): string {
  if (id === "mmhg") return formatearPresionArterial(nuevo, anterior);
  if (id === "temp") return formatearTemperatura(nuevo, anterior);
  if (id === "mts" && unidad !== "ft") return formatearTalla(nuevo, anterior);
  return nuevo;
}

function normalizarSignoAlSalir(id: string, valor: string, unidad: string = ""): string {
  if (!valor) return "";
  if (id === "mts" && unidad !== "ft") {
    if (/^\d\.\d$/.test(valor)) {
      return `${valor}0`;
    }
    if (/^\d$/.test(valor)) {
      return `${valor}.00`;
    }
  }
  if (id === "temp") {
    if (valor.endsWith(".")) {
      return valor.slice(0, -1);
    }
  }
  if (id === "mmhg") {
    if (valor.endsWith("/")) {
      return valor.slice(0, -1);
    }
  }
  return valor;
}

export function HistoriaClinica({
  nombre,
  setNombre,
  fecha,
  setFecha,
}: {
  nombre: string;
  setNombre: (v: string) => void;
  fecha: string;
  setFecha: (v: string) => void;
}) {
  const [campos, setCampos] = useState<Str>(crearValoresIniciales);
  const [cargado, setCargado] = useState(false);

  useEffect(() => {
    try {
      const guardado = localStorage.getItem("clinica_hc_campos");
      if (guardado) {
        const parsed = JSON.parse(guardado);
        if (parsed && typeof parsed === "object") {
          // Asegurar que signos vitales predeterminados tengan su valor si no fueron asignados
          for (const [id, defVal] of Object.entries(VALORES_PREDETERMINADOS_SIGNOS)) {
            if (!parsed[`sv_${id}`]) {
              parsed[`sv_${id}`] = defVal;
            }
          }
          setCampos((prev) => ({ ...prev, ...parsed }));
        }
      }
    } catch (e) {
      console.warn("Error leyendo clinica_hc_campos:", e);
    }
    setCargado(true);
  }, []);

  useEffect(() => {
    if (!cargado) return;
    try {
      localStorage.setItem("clinica_hc_campos", JSON.stringify(campos));
    } catch (e) {
      console.warn("Error guardando clinica_hc_campos:", e);
    }
  }, [campos, cargado]);

  const set = (k: string) => (v: string) => setCampos((c) => ({ ...c, [k]: v }));
  const val = (k: string) => campos[k] ?? "";

  const marcarTodasEnfermedadesNo = () => {
    setCampos((c) => {
      const nuevo = { ...c };
      TODAS_ENFERMEDADES.forEach((enf) => {
        nuevo[`enf_${enf}`] = "No";
      });
      return nuevo;
    });
  };

  const limpiarTodasEnfermedades = () => {
    setCampos((c) => {
      const nuevo = { ...c };
      TODAS_ENFERMEDADES.forEach((enf) => {
        delete nuevo[`enf_${enf}`];
      });
      return nuevo;
    });
  };

  const marcarTodosPatologicosNo = () => {
    setCampos((c) => {
      const nuevo = { ...c };
      PATOLOGICOS.forEach((pat) => {
        nuevo[`ap_${pat}`] = "No";
      });
      nuevo["gineco"] = "No";
      return nuevo;
    });
  };

  const limpiarTodosPatologicos = () => {
    setCampos((c) => {
      const nuevo = { ...c };
      PATOLOGICOS.forEach((pat) => {
        delete nuevo[`ap_${pat}`];
      });
      return nuevo;
    });
  };

  const restablecerSignosPredeterminados = () => {
    setCampos((c) => {
      const actualizados = { ...c };
      for (const [id, defVal] of Object.entries(VALORES_PREDETERMINADOS_SIGNOS)) {
        actualizados[`sv_${id}`] = defVal;
      }
      const resumen = SIGNOS_VITALES.map((s) => {
        const unidadSigno =
          s.id === "mts"
            ? actualizados["sv_unidad_mts"] || "mts"
            : s.id === "kg"
              ? actualizados["sv_unidad_kg"] || "kg"
              : s.unidad;
        const v = actualizados[`sv_${s.id}`] || "";
        return v ? `${v} | ${unidadSigno}` : "";
      })
        .filter(Boolean)
        .join(" | ");
      return {
        ...actualizados,
        "np_Control de signos vitales y somatometría": resumen,
      };
    });
  };

  const enfermedadesConSi = TODAS_ENFERMEDADES.filter((enf) => val(`enf_${enf}`) === "Si");
  const enfermedadesConNo = TODAS_ENFERMEDADES.filter((enf) => val(`enf_${enf}`) === "No");
  const patologicosConSi = PATOLOGICOS.filter((pat) => val(`ap_${pat}`) === "Si");
  const patologicosConNo = PATOLOGICOS.filter((pat) => val(`ap_${pat}`) === "No");

  const valSigno = (id: string, unidad: string) => {
    if (`sv_${id}` in campos && campos[`sv_${id}`] !== undefined) {
      return campos[`sv_${id}`];
    }
    const antiguo = val("np_Control de signos vitales y somatometría");
    if (antiguo) {
      const extraido = extraerSignoAntiguo(antiguo, unidad);
      if (extraido) return extraido;
    }
    return VALORES_PREDETERMINADOS_SIGNOS[id] || "";
  };

  const actualizarSigno = (id: string, nuevoValor: string, unidadManual?: string) => {
    setCampos((c) => {
      const u =
        unidadManual ||
        (id === "mts" ? c["sv_unidad_mts"] || "mts" : id === "kg" ? c["sv_unidad_kg"] || "kg" : "");
      const valorAnterior = c[`sv_${id}`] || "";
      const valorFinal = autoFormatearSigno(id, nuevoValor, valorAnterior, u);
      const actualizados = { ...c, [`sv_${id}`]: valorFinal };
      const resumen = SIGNOS_VITALES.map((s) => {
        const unidadSigno =
          s.id === "mts"
            ? actualizados["sv_unidad_mts"] || "mts"
            : s.id === "kg"
              ? actualizados["sv_unidad_kg"] || "kg"
              : s.unidad;
        const v =
          s.id === id
            ? valorFinal
            : actualizados[`sv_${s.id}`] ||
              extraerSignoAntiguo(
                c["np_Control de signos vitales y somatometría"] || "",
                unidadSigno,
              ) ||
              VALORES_PREDETERMINADOS_SIGNOS[s.id] ||
              "";
        return v ? `${v} | ${unidadSigno}` : "";
      })
        .filter(Boolean)
        .join(" | ");
      return {
        ...actualizados,
        "np_Control de signos vitales y somatometría": resumen,
      };
    });
  };

  // Se transcribe al recuadro de alergias cuando se marca "Si" y se escribe el medicamento.
  const ALERGIA = "Alergia a algún medicamento";
  const alergiaMedicamento =
    val(`ap_${ALERGIA}`) === "Si" && val(`apObs_${ALERGIA}`).trim()
      ? `Alergia a medicamento: ${val(`apObs_${ALERGIA}`).trim()}`
      : "";

  // Detección de densidad para advertencias visuales y modo compacto de impresión
  const longitudObservaciones = val("observaciones")?.length || 0;
  const longitudMotivo = val("motivo")?.length || 0;
  const longitudAlergias = val("alergias")?.length || 0;
  const longitudObsPatologicos = Object.keys(campos)
    .filter((k) => k.startsWith("apObs_"))
    .reduce((acc, k) => acc + (campos[k]?.length || 0), 0);
  const totalScoreHC =
    longitudObservaciones + longitudMotivo + longitudAlergias + longitudObsPatologicos;
  const hcDensa = totalScoreHC > 280 || longitudObservaciones > 200;

  return (
    <div
      className={`hoja-impresion hoja-hc space-y-1.5 sm:space-y-2 print:space-y-[1px] ${
        hcDensa ? "modo-compacto" : ""
      }`}
    >
      {hcDensa && (
        <div className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-900 dark:text-amber-200 print:hidden">
          <span className="font-bold text-base leading-none text-amber-600 dark:text-amber-400">
            ⚠️
          </span>
          <div className="flex-1">
            <p className="font-semibold">Aviso de extensión en Historia Clínica</p>
            <p className="mt-0.5 text-[11px] leading-relaxed">
              Has ingresado observaciones o notas extensas ({totalScoreHC} caracteres). Se aplicará
              compactación automática de interlineado y padding para asegurar que todo quepa en una
              sola hoja Carta sin recortarse.
            </p>
          </div>
        </div>
      )}

      <header className="rounded-lg border border-border bg-card p-2.5 sm:p-3 print:rounded-none print:border-black print:p-1 print:break-inside-avoid">
        <h1 className="text-center text-lg font-bold tracking-wide text-foreground print:text-[11pt] print:leading-tight sm:text-xl">
          {CONSULTORIO.titulo}
        </h1>
        <div className="mt-1.5 grid gap-1.5 md:grid-cols-2 print:mt-0.5 print:gap-1">
          <div className="text-xs leading-4.5 text-muted-foreground print:text-[7pt] print:leading-tight print:text-black">
            <p className="font-semibold text-foreground print:text-black">{CONSULTORIO.nombre}</p>
            <p>{CONSULTORIO.domicilio}</p>
            <p suppressHydrationWarning>
              <span>{CONSULTORIO.cedula}</span> &nbsp;{" "}
              <span suppressHydrationWarning>{CONSULTORIO.telefono}</span>
            </p>
            <p>{CONSULTORIO.responsable}</p>
            <RelojDispositivo className="mt-0.5 print:mt-0" />
          </div>
          <div className="flex flex-col justify-between rounded-md border border-border p-2 print:rounded-none print:border-black/60 print:p-1">
            <p className="text-xs font-semibold text-foreground print:text-[7.5pt] print:leading-tight print:text-black">
              {CONSULTORIO.alergiasTitulo}
            </p>
            <AreaTexto
              rows={2}
              value={val("alergias")}
              onChange={(e) => set("alergias")(e.target.value)}
              className="mt-1 print:mt-0 print:min-h-[14px]"
            />
            {alergiaMedicamento && (
              <p className="mt-1 rounded bg-destructive/10 px-2 py-1 text-xs font-semibold text-destructive print:mt-0.5 print:bg-transparent print:p-0 print:text-[7.5pt] print:text-black">
                {alergiaMedicamento}
              </p>
            )}
          </div>
        </div>
      </header>

      {/* Fila 2: Cuerpo clínico con contención estricta de desborde y compresión interna */}
      <div className="cuerpo-clinico space-y-1.5 sm:space-y-2 print:space-y-[1px]">
        <Seccion titulo="Datos del paciente">
          <div className="grid grid-cols-1 gap-1.5 md:grid-cols-6 print:grid-cols-6 print:gap-x-1.5 print:gap-y-0.5">
            <Campo
              label="Nombres y apellidos"
              className="col-span-full md:col-span-6 print:col-span-6"
            >
              <Texto value={nombre} onChange={(e) => setNombre(e.target.value)} />
            </Campo>
            <Campo label="Fecha de nacimiento" className="md:col-span-2 print:col-span-2">
              <SelectorFechaNacimiento
                value={val("nacimiento")}
                onChange={(nuevaFecha, edadCalculada) => {
                  setCampos((c) => ({
                    ...c,
                    nacimiento: nuevaFecha,
                    ...(edadCalculada ? { edad: edadCalculada } : {}),
                  }));
                }}
              />
            </Campo>
            <Campo label="Edad" className="md:col-span-1 print:col-span-1">
              <TextoNumerico value={val("edad")} onChange={(e) => set("edad")(e.target.value)} />
            </Campo>
            <Campo label="Sexo" className="md:col-span-1 print:col-span-1">
              <Lista
                options={SEXO}
                value={val("sexo")}
                onChange={(nuevoSexo) => {
                  setCampos((c) => ({
                    ...c,
                    sexo: nuevoSexo,
                    ...(nuevoSexo === "M"
                      ? { gineco: "N/A" }
                      : nuevoSexo === "F" && c.gineco === "N/A"
                        ? { gineco: "No" }
                        : {}),
                  }));
                }}
              />
            </Campo>
            <Campo label="Estado civil" className="md:col-span-2 print:col-span-2">
              <Lista
                options={ESTADO_CIVIL}
                value={val("estadoCivil")}
                onChange={set("estadoCivil")}
              />
            </Campo>
            <Campo label="Nacionalidad" className="md:col-span-2 print:col-span-2">
              <Texto
                value={campos.nacionalidad !== undefined ? campos.nacionalidad : "Mexicana"}
                placeholder="Mexicana"
                onChange={(e) => set("nacionalidad")(e.target.value)}
              />
            </Campo>
            <Campo label="Lugar de nacimiento" className="md:col-span-2 print:col-span-2">
              <Texto
                value={val("lugarNacimiento")}
                placeholder="Ciudad, estado..."
                onChange={(e) => set("lugarNacimiento")(e.target.value)}
              />
            </Campo>
            <Campo label="Lugar de residencia" className="md:col-span-2 print:col-span-2">
              <Texto
                value={val("lugarResidencia")}
                placeholder="Ciudad, estado..."
                onChange={(e) => set("lugarResidencia")(e.target.value)}
              />
            </Campo>
            <Campo label="Domicilio" className="col-span-full md:col-span-6 print:col-span-6">
              <Texto
                value={val("domicilio")}
                placeholder="Calle, número, colonia o fraccionamiento, referencias..."
                onChange={(e) => set("domicilio")(e.target.value)}
              />
            </Campo>
            <Campo label="Ocupación" className="md:col-span-2 print:col-span-2">
              <Texto value={val("ocupacion")} onChange={(e) => set("ocupacion")(e.target.value)} />
            </Campo>
            <Campo label="Teléfono" className="md:col-span-2 print:col-span-2">
              <TextoNumerico
                tipo="telefono"
                value={val("telefono")}
                onChange={(e) => set("telefono")(e.target.value)}
              />
            </Campo>
            <Campo label="Recomendado por" className="md:col-span-2 print:col-span-2">
              <Texto
                value={val("referido")}
                placeholder=""
                onChange={(e) => set("referido")(e.target.value)}
              />
            </Campo>
            <Campo label="Contacto de emergencia" className="md:col-span-2 print:col-span-2">
              <Texto
                value={val("contacto")}
                placeholder="Nombre"
                onChange={(e) => set("contacto")(e.target.value)}
              />
            </Campo>
            <Campo label="Teléfono de contacto" className="md:col-span-2 print:col-span-2">
              <TextoNumerico
                tipo="telefono"
                value={val("telefonoContacto")}
                onChange={(e) => set("telefonoContacto")(e.target.value)}
              />
            </Campo>
            <Campo
              label="Motivo de consulta"
              className={
                val("motivoConsulta") === "Otro"
                  ? "col-span-full md:col-span-2 print:col-span-2"
                  : "col-span-full md:col-span-2 print:col-span-2"
              }
            >
              <Lista
                options={MOTIVO_CONSULTA}
                value={val("motivoConsulta")}
                onChange={set("motivoConsulta")}
                placeholder="-- Motivo --"
              />
            </Campo>
            {val("motivoConsulta") === "Otro" && (
              <Campo
                label="Especifique otro motivo"
                className="col-span-full md:col-span-3 print:col-span-3"
              >
                <Texto
                  value={val("motivoConsultaOtro")}
                  placeholder="Escriba el motivo de consulta..."
                  onChange={(e) => set("motivoConsultaOtro")(e.target.value)}
                />
              </Campo>
            )}
          </div>
        </Seccion>

        <Seccion titulo="ANTECEDENTES HEREDOFAMILIARES">
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 md:grid-cols-3 print:grid-cols-3 print:gap-x-1.5 print:gap-y-0.5">
            {HEREDOFAMILIARES.map((l) => (
              <Campo key={l} label={l}>
                <AreaTextoCompacta
                  placeholder="Negados"
                  mostrarPlaceholderEnImpresion
                  value={val(`hf_${l}`)}
                  onChange={(e) => set(`hf_${l}`)(e.target.value)}
                />
              </Campo>
            ))}
          </div>
        </Seccion>

        <Seccion titulo="ANTECEDENTES PERSONALES NO PATOLÓGICOS">
          <div className="grid grid-cols-1 gap-1.5 sm:gap-2 md:grid-cols-12 print:grid-cols-12 print:gap-x-2 print:gap-y-0.5">
            <div className="md:col-span-4 print:col-span-4">
              <Campo label="Inmunizaciones">
                <Texto
                  placeholder="Completo"
                  value={val("np_Inmunizaciones")}
                  onChange={(e) => set("np_Inmunizaciones")(e.target.value)}
                />
              </Campo>
            </div>

            <div className="flex flex-col gap-0.5 sm:gap-1 md:col-span-8 print:col-span-8 print:gap-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground print:text-[7pt] print:font-semibold print:leading-tight print:text-black">
                  Control de signos vitales y somatometría
                </span>
                <button
                  type="button"
                  onClick={restablecerSignosPredeterminados}
                  title="Restablecer valores normales predeterminados (Temp: 36.5°C, P.A.: 120/80, SpO2: 98, Pulso: 80, Resp: 18)"
                  className="text-[10px] font-semibold text-primary hover:underline print:hidden cursor-pointer"
                >
                  Restablecer valores normales
                </button>
              </div>

              {/* Vista en pantalla: cuadritos con unidades dinámicas y conversiones instantáneas */}
              <div className="flex flex-wrap items-start gap-1.5 sm:gap-2 pt-0.5 print:hidden">
                {SIGNOS_VITALES.map((s) => {
                  const esTalla = s.id === "mts";
                  const esPeso = s.id === "kg";

                  const unidadActual = esTalla
                    ? (campos["sv_unidad_mts"] as "mts" | "ft") || "mts"
                    : esPeso
                      ? (campos["sv_unidad_kg"] as "kg" | "lbs") || "kg"
                      : s.unidad;

                  const valor = valSigno(s.id, unidadActual);

                  const conversion = esTalla
                    ? calcularConversionTalla(valor, unidadActual as "mts" | "ft")
                    : esPeso
                      ? calcularConversionPeso(valor, unidadActual as "kg" | "lbs")
                      : "";

                  return (
                    <div key={s.id} className="flex flex-col gap-0.5">
                      <span className="text-[10px] font-semibold text-muted-foreground">
                        {s.etiqueta}
                      </span>
                      <div className="flex items-center rounded-md border border-input bg-background/90 shadow-2xs overflow-hidden focus-within:border-primary focus-within:ring-1 focus-within:ring-ring">
                        <input
                          type="text"
                          inputMode={s.inputMode || "text"}
                          value={valor}
                          placeholder={
                            esTalla
                              ? unidadActual === "mts"
                                ? "1.70"
                                : "5'7\""
                              : esPeso
                                ? unidadActual === "kg"
                                  ? "70"
                                  : "154"
                                : s.placeholder
                          }
                          onChange={(e) => actualizarSigno(s.id, e.target.value, unidadActual)}
                          onBlur={(e) => {
                            const normalizado = normalizarSignoAlSalir(
                              s.id,
                              e.target.value,
                              unidadActual,
                            );
                            if (normalizado !== e.target.value) {
                              actualizarSigno(s.id, normalizado, unidadActual);
                            }
                          }}
                          className={`h-8 ${
                            esTalla || esPeso ? "w-16" : s.ancho || "w-14"
                          } px-1.5 text-center text-xs font-semibold text-foreground bg-transparent focus:outline-none`}
                        />
                        {esTalla ? (
                          <select
                            value={unidadActual}
                            onChange={(e) => {
                              const nuevaU = e.target.value;
                              setCampos((c) => ({ ...c, sv_unidad_mts: nuevaU }));
                            }}
                            className="flex h-8 items-center border-l border-input bg-secondary/50 px-1 text-[11px] font-bold text-foreground cursor-pointer focus:outline-none select-none"
                            title="Seleccionar unidad (metros o pies)"
                          >
                            <option value="mts">mts</option>
                            <option value="ft">pies</option>
                          </select>
                        ) : esPeso ? (
                          <select
                            value={unidadActual}
                            onChange={(e) => {
                              const nuevaU = e.target.value;
                              setCampos((c) => ({ ...c, sv_unidad_kg: nuevaU }));
                            }}
                            className="flex h-8 items-center border-l border-input bg-secondary/50 px-1 text-[11px] font-bold text-foreground cursor-pointer focus:outline-none select-none"
                            title="Seleccionar unidad (kg o libras)"
                          >
                            <option value="kg">kg</option>
                            <option value="lbs">lbs</option>
                          </select>
                        ) : (
                          <span className="flex h-8 items-center border-l border-input bg-secondary/50 px-2 text-[11px] font-bold text-foreground select-none whitespace-nowrap">
                            {s.unidad}
                          </span>
                        )}
                      </div>
                      {/* Subetiqueta con la conversión en tiempo real: más clara y legible */}
                      <span className="min-h-[14px] text-[10.5px] font-bold text-primary text-center truncate max-w-[125px] leading-tight tracking-tight">
                        {conversion || "\u00A0"}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Vista de impresión: renglón profesional con valores y conversiones nítidas y legibles */}
              <div className="hidden min-h-[16px] w-full border-b border-black/80 px-0.5 py-0 text-[7.8pt] leading-tight text-black print:flex print:flex-wrap print:items-center print:gap-x-2.5 print:gap-y-0.5">
                {SIGNOS_VITALES.map((s, idx) => {
                  const esTalla = s.id === "mts";
                  const esPeso = s.id === "kg";
                  const unidadActual = esTalla
                    ? (campos["sv_unidad_mts"] as "mts" | "ft") || "mts"
                    : esPeso
                      ? (campos["sv_unidad_kg"] as "kg" | "lbs") || "kg"
                      : s.unidad;
                  const rawValor = valSigno(s.id, unidadActual);
                  const valor = rawValor || VALORES_PREDETERMINADOS_SIGNOS[s.id] || "";
                  const conversion = esTalla
                    ? calcularConversionTalla(valor, unidadActual as "mts" | "ft")
                    : esPeso
                      ? calcularConversionPeso(valor, unidadActual as "kg" | "lbs")
                      : "";

                  return (
                    <span key={s.id} className="inline-flex items-baseline gap-0.5">
                      <span className="min-w-[14px] border-b border-black text-center font-bold px-0.5">
                        {valor || "—"}
                      </span>
                      <span className="font-bold text-black">{unidadActual}</span>
                      {conversion && (
                        <span className="text-[7.8pt] text-black font-semibold ml-0.5">
                          ({conversion.replace("≈ ", "")})
                        </span>
                      )}
                      {idx < SIGNOS_VITALES.length - 1 && (
                        <span className="text-black/40 ml-1">|</span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </Seccion>

        <Seccion titulo="ANTECEDENTES PERSONALES PATOLÓGICOS">
          {/* Barra de acción rápida para Antecedentes Personales Patológicos */}
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-border/70 bg-secondary/30 px-2.5 py-1.5 text-xs print:hidden">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-foreground">Acción rápida:</span>
              {patologicosConSi.length > 0 ? (
                <span className="rounded bg-amber-500/15 px-2 py-0.5 font-bold text-amber-700 dark:text-amber-400">
                  {patologicosConSi.length} con Sí
                </span>
              ) : patologicosConNo.length === PATOLOGICOS.length ? (
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-400">
                  ✓ Todos en "No"
                </span>
              ) : (
                <span className="text-muted-foreground">
                  {patologicosConNo.length} de {PATOLOGICOS.length} en "No"
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={marcarTodosPatologicosNo}
                className="inline-flex cursor-pointer items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white shadow-xs transition-all hover:bg-emerald-700 active:scale-95"
                title="Pone todos los antecedentes personales en 'No'"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Todos "No"</span>
              </button>
              <button
                type="button"
                onClick={limpiarTodosPatologicos}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-input bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground shadow-xs transition-all hover:bg-accent hover:text-foreground active:scale-95"
                title="Quitar selecciones de antecedentes personales"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Limpiar</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 print:grid-cols-2 print:gap-x-1.5 print:gap-y-0">
            {[...PATOLOGICOS].map((l) => {
              const esSi = val(`ap_${l}`) === "Si";
              const obs = val(`apObs_${l}`);
              return (
                <div
                  key={l}
                  className={`flex flex-col justify-between rounded-md border p-2 text-xs transition-colors print:rounded-none print:border-none print:border-b print:border-black/20 print:p-0.5 ${
                    esSi
                      ? "border-primary/40 bg-primary/5"
                      : "border-border/60 bg-secondary/15 hover:border-border"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-medium leading-tight text-foreground print:text-[6.4pt] print:leading-tight print:text-black">
                      {l}
                    </span>
                    <SelectorSiNo value={val(`ap_${l}`)} onChange={set(`ap_${l}`)} />
                  </div>
                  <div className={`mt-1.5 print:mt-0 ${!obs ? "print:hidden" : ""}`}>
                    <AreaTextoCompacta
                      value={obs}
                      placeholder="Observaciones / medicamentos..."
                      onChange={(e) => set(`apObs_${l}`)(e.target.value)}
                      className="min-h-[28px] bg-background px-2 py-1 text-xs print:min-h-0 print:py-0 print:text-[6.4pt]"
                    />
                  </div>
                </div>
              );
            })}

            {/* Ginecológico */}
            <div
              className={`flex flex-col justify-between rounded-md border p-2 text-xs transition-colors print:rounded-none print:border-none print:border-b print:border-black/20 print:p-0.5 ${
                (val("gineco") || (val("sexo") === "M" ? "N/A" : "No")) === "Si"
                  ? "border-primary/40 bg-primary/5"
                  : "border-border/60 bg-secondary/15 hover:border-border"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5 sm:flex-nowrap">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground print:text-[5.8pt]">
                    {GINECOLOGICO_TITULO}
                  </span>
                  <span className="text-xs font-medium leading-tight text-foreground print:text-[6.4pt] print:leading-tight print:text-black">
                    {GINECOLOGICO_PREGUNTA}
                  </span>
                </div>
                <SelectorSiNoNA
                  value={val("gineco") || (val("sexo") === "M" ? "N/A" : "No")}
                  onChange={(nuevo) => {
                    if (!nuevo) return;
                    set("gineco")(nuevo);
                  }}
                />
              </div>
              <div className={`mt-1.5 print:mt-0 ${!val("ginecoObs") ? "print:hidden" : ""}`}>
                <AreaTextoCompacta
                  value={val("ginecoObs")}
                  placeholder="Observaciones..."
                  onChange={(e) => set("ginecoObs")(e.target.value)}
                  className="min-h-[28px] bg-background px-2 py-1 text-xs print:min-h-0 print:py-0 print:text-[6.4pt]"
                />
              </div>
            </div>
          </div>
        </Seccion>

        <Seccion titulo={ENFERMEDADES_TITULO}>
          {/* Barra de multiselección / acción masiva para Enfermedades */}
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-primary/20 bg-primary/5 px-2.5 py-1.5 text-xs print:hidden">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-foreground">Multiselección:</span>
              {enfermedadesConSi.length > 0 ? (
                <span className="rounded bg-amber-500/15 px-2 py-0.5 font-bold text-amber-700 dark:text-amber-400">
                  {enfermedadesConSi.length} con Sí ({enfermedadesConSi.slice(0, 2).join(", ")}
                  {enfermedadesConSi.length > 2 ? ` +${enfermedadesConSi.length - 2}` : ""})
                </span>
              ) : enfermedadesConNo.length === TODAS_ENFERMEDADES.length ? (
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-400">
                  ✓ Todas en "No" (por defecto)
                </span>
              ) : (
                <span className="text-muted-foreground">
                  {enfermedadesConNo.length} de {TODAS_ENFERMEDADES.length} en "No"
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={marcarTodasEnfermedadesNo}
                className="inline-flex cursor-pointer items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white shadow-xs transition-all hover:bg-emerald-700 active:scale-95"
                title="Pone todas las enfermedades en 'No' con un solo toque"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Todas "No"</span>
              </button>
              <button
                type="button"
                onClick={limpiarTodasEnfermedades}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-input bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground shadow-xs transition-all hover:bg-accent hover:text-foreground active:scale-95"
                title="Quitar selecciones de enfermedades"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Limpiar</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 md:grid-cols-3 md:divide-x md:divide-border/60 print:grid-cols-3 print:gap-0 print:divide-x print:divide-black/20">
            {[ENFERMEDADES_COL1, ENFERMEDADES_COL2, ENFERMEDADES_COL3].map((col, i) => (
              <div
                key={i}
                className={`flex flex-col gap-1 print:gap-0 ${
                  i === 0
                    ? "md:pr-3 print:pr-1"
                    : i === 1
                      ? "md:px-3 print:px-1"
                      : "md:pl-3 print:pl-1"
                }`}
              >
                {col.map((l) => {
                  const esSi = val(`enf_${l}`) === "Si";
                  return (
                    <div
                      key={l}
                      className={`flex items-center justify-between gap-1 rounded-md border px-2 py-0.5 text-xs transition-colors print:rounded-none print:border-none print:border-b print:border-black/20 print:px-0.5 print:py-[0.5px] ${
                        esSi
                          ? "border-primary/40 bg-primary/5"
                          : "border-border/60 bg-secondary/10 hover:border-border"
                      }`}
                    >
                      <span className="text-xs font-medium leading-tight text-foreground print:text-[5.9pt] print:leading-tight print:text-black">
                        {l}
                      </span>
                      <SelectorSiNo value={val(`enf_${l}`)} onChange={set(`enf_${l}`)} />
                    </div>
                  );
                })}
                {i === 2 && (
                  <>
                    <div className="flex items-center gap-1.5 rounded-md border border-border/60 bg-secondary/10 px-2 py-0.5 text-xs print:rounded-none print:border-none print:border-b print:border-black/20 print:px-0.5 print:py-[0.5px]">
                      <span className="text-xs font-medium leading-tight text-foreground print:text-[5.9pt] print:shrink-0 print:leading-tight print:text-black">
                        {OTRA_LABEL}
                      </span>
                      <Texto
                        value={val("otra")}
                        placeholder="Especifique..."
                        onChange={(e) => set("otra")(e.target.value)}
                        className="h-7 text-xs print:h-auto print:text-[5.9pt]"
                      />
                    </div>
                    <div
                      className={`flex items-center justify-between gap-1 rounded-md border px-2 py-0.5 text-xs transition-colors print:rounded-none print:border-none print:border-b print:border-black/20 print:px-0.5 print:py-[0.5px] ${
                        (val("recostado") || "Si") === "No"
                          ? "border-red-500/50 bg-red-500/10 font-semibold"
                          : "border-border/60 bg-secondary/10 hover:border-border"
                      }`}
                    >
                      <span className="text-xs font-medium leading-tight text-foreground print:text-[5.9pt] print:leading-tight print:text-black">
                        {PUEDE_SER_RECOSTADO}
                      </span>
                      <SelectorSiNo
                        value={val("recostado") || "Si"}
                        colorSi="bg-emerald-600 text-white font-bold shadow-xs hover:bg-emerald-700"
                        colorNo="bg-red-600 text-white font-bold shadow-xs hover:bg-red-700"
                        onChange={(nuevo) => {
                          if (!nuevo) return;
                          set("recostado")(nuevo);
                        }}
                      />
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </Seccion>
      </div>

      {/* Fila 3: Cuadro de Observaciones con tamaño controlado */}
      <div className="seccion-observaciones print:break-inside-avoid">
        <Seccion titulo="Observaciones">
          <AreaTextoCompacta
            rows={3}
            value={val("observaciones")}
            onChange={(e) => set("observaciones")(e.target.value)}
            limiteSugerido={350}
            placeholder="Observaciones generales, notas clínicas adicionales o indicaciones especiales..."
            className="seccion-observaciones-texto min-h-[64px] sm:min-h-[72px] print:min-h-[22px]"
          />
        </Seccion>
      </div>

      {/* Fila 4: Área de firmas con separación amplia y estricta en Fila 4 de Grid */}
      <div className="firma-footer grid grid-cols-2 gap-8 pt-6 sm:pt-8 md:pt-10 print:grid-cols-2 print:gap-8 print:break-inside-avoid print:shrink-0">
        <div className="flex flex-col text-center">
          <div className="h-12 sm:h-14 print:h-12 espacio-firma" />
          <div className="mx-auto mb-1.5 w-4/5 border-t border-black print:mb-0.5 print:w-5/6" />
          <p className="text-xs font-medium text-foreground print:text-[8pt] print:leading-tight">
            {CONSULTORIO.firmaPaciente}
          </p>
          <p
            className="invisible select-none text-xs print:text-[7pt] print:leading-tight"
            aria-hidden="true"
          >
            &nbsp;
          </p>
        </div>
        <div className="flex flex-col text-center">
          <div className="h-12 sm:h-14 print:h-12 espacio-firma" />
          <div className="mx-auto mb-1.5 w-4/5 border-t border-black print:mb-0.5 print:w-5/6" />
          <p className="text-xs font-semibold text-foreground print:text-[8pt] print:leading-tight">
            {CONSULTORIO.firmaDoctor}
          </p>
          <p className="text-xs text-muted-foreground print:text-[7pt] print:leading-tight">
            {CONSULTORIO.firmaDoctorCed}
          </p>
        </div>
      </div>
    </div>
  );
}
