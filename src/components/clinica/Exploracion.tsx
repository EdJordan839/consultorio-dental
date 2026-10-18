import { useEffect, useState } from "react";
import {
  AreaTexto,
  Campo,
  CasillasMultiples,
  FilaOpciones,
  FilaOpcionesMultiples,
  Seccion,
  Texto,
} from "./FormBits";
import { Odontograma } from "./Odontograma";
import { PlaneacionCitas, CitaItem } from "./PlaneacionCitas";
import { PlanTratamientoCasillas } from "./PlanTratamientoCasillas";
import { RelojDispositivo } from "./RelojDispositivo";
import { CONSULTORIO } from "@/data/historiaClinica";
import {
  ATM,
  CONSULTORIO_EXPLORACION,
  DIAGNOSTICO_OPCIONES,
  EXPLORACION_TITULO,
  INSPECCION_GENERAL,
  NOMENCLATURA_OPCIONES,
  NOMENCLATURA_TRATAMIENTOS_OPCIONES,
  PALPACION,
  PLAN_TRATAMIENTO_OPCIONES,
  TEJIDOS_BLANDOS,
  TEJIDOS_DUROS,
  VALORES_PREDETERMINADOS_EXPLORACION,
} from "@/data/exploracion";
import { CheckCheck, RotateCcw } from "lucide-react";

export function Exploracion({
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
  const [campos, setCampos] = useState<Record<string, string>>(() => ({
    ...VALORES_PREDETERMINADOS_EXPLORACION,
  }));
  const [diagnostico, setDiagnostico] = useState<string[]>([]);
  const [plan, setPlan] = useState<string[]>([]);
  const [subdivisionesProfilaxis, setSubdivisionesProfilaxis] = useState<string[]>([]);
  const [especialidadesInterconsulta, setEspecialidadesInterconsulta] = useState<string[]>([]);
  const [citas, setCitas] = useState<CitaItem[]>([
    {
      id: "cita_1",
      texto: "Historia clínica, diagnóstico, plan de tratamiento, presupuesto ",
    },
  ]);
  const [cargado, setCargado] = useState(false);

  useEffect(() => {
    try {
      const rawCampos = localStorage.getItem("clinica_exp_campos");
      if (rawCampos) {
        const parsed = JSON.parse(rawCampos);
        if (parsed && typeof parsed === "object") {
          const valPlaca = parsed["td_Presencia de placadentobacteriana/cálculo"];
          if (typeof valPlaca === "string" && valPlaca.includes(",")) {
            parsed["td_Presencia de placadentobacteriana/cálculo"] = valPlaca.includes("Si")
              ? "Si"
              : "No";
          }
          setCampos((prev) => ({ ...prev, ...parsed }));
        }
      }
      const rawDiag = localStorage.getItem("clinica_exp_diag");
      if (rawDiag) setDiagnostico(JSON.parse(rawDiag));

      const rawPlan = localStorage.getItem("clinica_exp_plan");
      if (rawPlan) setPlan(JSON.parse(rawPlan));

      const rawSub = localStorage.getItem("clinica_exp_sub_prof");
      if (rawSub) setSubdivisionesProfilaxis(JSON.parse(rawSub));

      const rawEsp = localStorage.getItem("clinica_exp_esp_inter");
      if (rawEsp) setEspecialidadesInterconsulta(JSON.parse(rawEsp));

      const rawCitas = localStorage.getItem("clinica_exp_citas");
      if (rawCitas) {
        const parsedCitas = JSON.parse(rawCitas);
        if (Array.isArray(parsedCitas) && parsedCitas.length > 0) {
          if (parsedCitas.length === 1 && !parsedCitas[0].texto) {
            parsedCitas[0].texto =
              "Historia clínica, diagnóstico, plan de tratamiento, presupuesto ";
          }
          setCitas(parsedCitas);
        }
      }
    } catch (e) {
      console.warn("Error leyendo datos de exploracion desde localStorage:", e);
    }
    setCargado(true);
  }, []);

  useEffect(() => {
    if (!cargado) return;
    try {
      localStorage.setItem("clinica_exp_campos", JSON.stringify(campos));
    } catch (e) {
      console.warn(e);
    }
  }, [campos, cargado]);

  useEffect(() => {
    if (!cargado) return;
    try {
      localStorage.setItem("clinica_exp_diag", JSON.stringify(diagnostico));
    } catch (e) {
      console.warn(e);
    }
  }, [diagnostico, cargado]);

  useEffect(() => {
    if (!cargado) return;
    try {
      localStorage.setItem("clinica_exp_plan", JSON.stringify(plan));
    } catch (e) {
      console.warn(e);
    }
  }, [plan, cargado]);

  useEffect(() => {
    if (!cargado) return;
    try {
      localStorage.setItem("clinica_exp_sub_prof", JSON.stringify(subdivisionesProfilaxis));
    } catch (e) {
      console.warn(e);
    }
  }, [subdivisionesProfilaxis, cargado]);

  useEffect(() => {
    if (!cargado) return;
    try {
      localStorage.setItem("clinica_exp_esp_inter", JSON.stringify(especialidadesInterconsulta));
    } catch (e) {
      console.warn(e);
    }
  }, [especialidadesInterconsulta, cargado]);

  useEffect(() => {
    if (!cargado) return;
    try {
      localStorage.setItem("clinica_exp_citas", JSON.stringify(citas));
    } catch (e) {
      console.warn(e);
    }
  }, [citas, cargado]);

  const set = (k: string) => (v: string) => setCampos((c) => ({ ...c, [k]: v }));
  const val = (k: string) => campos[k] ?? "";

  const toggle = (list: string[], setList: (v: string[]) => void) => (o: string) =>
    setList(list.includes(o) ? list.filter((x) => x !== o) : [...list, o]);

  const toggleSubdivisionProfilaxis = (sub: string) => {
    setSubdivisionesProfilaxis((prev) =>
      prev.includes(sub) ? prev.filter((x) => x !== sub) : [...prev, sub],
    );
  };

  const toggleEspecialidadInterconsulta = (esp: string) => {
    setEspecialidadesInterconsulta((prev) =>
      prev.includes(esp) ? prev.filter((x) => x !== esp) : [...prev, esp],
    );
  };

  const handleLimpiarPlan = () => {
    setPlan([]);
    setSubdivisionesProfilaxis([]);
    setEspecialidadesInterconsulta([]);
  };

  // Sincronización desde el Odontograma de Diagnóstico
  const handleSincronizarDiagnosticoDesdeOdontograma = (estadoDientes: Record<string, string>) => {
    const gruposPorCodigo: Record<string, string[]> = {};

    Object.entries(estadoDientes).forEach(([diente, cod]) => {
      if (!cod || cod === "Sa") return;

      // Descomponer códigos múltiples (ej. "A, C" o "A+C")
      const codigos = cod
        .split(/[,+]/)
        .map((c) => c.trim())
        .filter((c) => c && c !== "Sa");

      codigos.forEach((c) => {
        if (!gruposPorCodigo[c]) {
          gruposPorCodigo[c] = [];
        }
        if (!gruposPorCodigo[c].includes(diente)) {
          gruposPorCodigo[c].push(diente);
        }
      });
    });

    const lineasOdontograma: string[] = [];

    // Desglose por patología o hallazgo individual
    NOMENCLATURA_OPCIONES.forEach((opc) => {
      if (opc.codigo === "Sa" || opc.codigo.includes("+")) return;
      const dientes = gruposPorCodigo[opc.codigo];
      if (dientes && dientes.length > 0) {
        const dientesOrdenados = [...dientes].sort((a, b) => Number(a) - Number(b));
        lineasOdontograma.push(`• Dientes [${dientesOrdenados.join(", ")}]: ${opc.etiqueta}`);
      }
    });

    // Diagnósticos o códigos no contemplados en NOMENCLATURA_OPCIONES estándar
    Object.entries(gruposPorCodigo).forEach(([cod, dientes]) => {
      if (
        cod !== "Sa" &&
        !cod.includes("+") &&
        !NOMENCLATURA_OPCIONES.some((o) => o.codigo === cod) &&
        dientes.length > 0
      ) {
        const dientesOrdenados = [...dientes].sort((a, b) => Number(a) - Number(b));
        lineasOdontograma.push(`• Dientes [${dientesOrdenados.join(", ")}]: ${cod}`);
      }
    });

    // Auto-marcar diagnósticos asociados
    const diagnosticosParaMarcar: string[] = [];
    if (gruposPorCodigo["C"]?.length) diagnosticosParaMarcar.push("C = Caries");
    if (gruposPorCodigo["Ging"]?.length) diagnosticosParaMarcar.push("Ging = Gingivitis");
    if (gruposPorCodigo["PC"]?.length) diagnosticosParaMarcar.push("PC = Periodontitis crónica");
    if (gruposPorCodigo["PA"]?.length) diagnosticosParaMarcar.push("PA = Periodontitis apical");
    if (gruposPorCodigo["AG"]?.length) diagnosticosParaMarcar.push("AG = Absceso gingival");
    if (gruposPorCodigo["FC"]?.length || gruposPorCodigo["Fr"]?.length) {
      diagnosticosParaMarcar.push("FC = Fractura coronaria");
    }
    if (gruposPorCodigo["Atr"]?.length || gruposPorCodigo["Desg"]?.length) {
      diagnosticosParaMarcar.push("Atr = Atrición");
    }
    if (gruposPorCodigo["Brux"]?.length) {
      diagnosticosParaMarcar.push("Brux = Bruxismo");
    }
    if (gruposPorCodigo["Abf"]?.length) diagnosticosParaMarcar.push("Abf = Abfracción");
    if (gruposPorCodigo["Abr"]?.length) diagnosticosParaMarcar.push("Abr = Abrasión");
    if (gruposPorCodigo["Ero"]?.length) diagnosticosParaMarcar.push("Ero = Erosión");
    if (gruposPorCodigo["Sens"]?.length) diagnosticosParaMarcar.push("Sens = Sensibilidad");
    if (gruposPorCodigo["Fis"]?.length) diagnosticosParaMarcar.push("Fis = Fisurado");
    if (gruposPorCodigo["Nec"]?.length) diagnosticosParaMarcar.push("Nec = Necrosis");
    if (gruposPorCodigo["PRev"]?.length) diagnosticosParaMarcar.push("PRev = Pulpitis reversible");
    if (gruposPorCodigo["PIrr"]?.length)
      diagnosticosParaMarcar.push("PIrr = Pulpitis irreversible");
    if (gruposPorCodigo["APcF"]?.length) {
      diagnosticosParaMarcar.push("APcF = Absceso periapical con fistula");
    }
    if (gruposPorCodigo["APsF"]?.length) {
      diagnosticosParaMarcar.push("APsF = Absceso periapical sin fistula");
    }
    if (gruposPorCodigo["Impac"]?.length) diagnosticosParaMarcar.push("Impac = Diente impactado");
    if (gruposPorCodigo["Inc"]?.length) diagnosticosParaMarcar.push("Inc = Diente incluido");
    if (gruposPorCodigo["Semi"]?.length) diagnosticosParaMarcar.push("Semi = Semierupcionado");
    if (gruposPorCodigo["RR"]?.length) diagnosticosParaMarcar.push("RR = Resto radicular");
    if (gruposPorCodigo["Extr"]?.length) diagnosticosParaMarcar.push("Extr = Diente extruido");
    if (gruposPorCodigo["Mes"]?.length) diagnosticosParaMarcar.push("Mes = Mesializado");
    if (gruposPorCodigo["Dist"]?.length) diagnosticosParaMarcar.push("Dist = Distalizado");
    if (gruposPorCodigo["Vest"]?.length) diagnosticosParaMarcar.push("Vest = Vestibularizado");
    if (gruposPorCodigo["Pal"]?.length) diagnosticosParaMarcar.push("Pal = Palatinizado");
    if (gruposPorCodigo["Ling"]?.length) diagnosticosParaMarcar.push("Ling = Lingualizado");
    if (gruposPorCodigo["Gir"]?.length) diagnosticosParaMarcar.push("Gir = Giroversión");
    if (gruposPorCodigo["Malo"]?.length) diagnosticosParaMarcar.push("Malo = Maloclusión");
    if (gruposPorCodigo["N/P"]?.length || gruposPorCodigo["Ano"]?.length) {
      diagnosticosParaMarcar.push("Ano = Anodoncia");
    }
    if (gruposPorCodigo["Disc"]?.length) diagnosticosParaMarcar.push("Disc = Discromia");
    if (gruposPorCodigo["Hipo"]?.length) diagnosticosParaMarcar.push("Hipo = Hipoplasia");
    if (gruposPorCodigo["Flu"]?.length) diagnosticosParaMarcar.push("Flu = Fluorosis");
    if (
      gruposPorCodigo["RC"]?.length ||
      gruposPorCodigo["A+C"]?.length ||
      gruposPorCodigo["R+C"]?.length ||
      gruposPorCodigo["Cr+C"]?.length ||
      gruposPorCodigo["S+C"]?.length
    ) {
      diagnosticosParaMarcar.push("A+C / R+C / Cr+C = Rest. con caries");
    }
    if (gruposPorCodigo["CrD"]?.length) diagnosticosParaMarcar.push("CrD = Corona desajustada");
    if (gruposPorCodigo["Imp"]?.length) diagnosticosParaMarcar.push("Imp = Implante dental");
    if (
      gruposPorCodigo["Prov"]?.length ||
      gruposPorCodigo["RProv"]?.length ||
      gruposPorCodigo["RP"]?.length
    ) {
      diagnosticosParaMarcar.push("RProv = Restauración provisional");
    }
    if (gruposPorCodigo["Peri"]?.length || gruposPorCodigo["Perico"]?.length) {
      diagnosticosParaMarcar.push("Peri = Pericoronitis");
    }
    if (
      gruposPorCodigo["IV"]?.length ||
      gruposPorCodigo["RIV"]?.length ||
      gruposPorCodigo["SIV"]?.length
    ) {
      diagnosticosParaMarcar.push("IV = Ionómero de vidrio");
    }
    if (
      gruposPorCodigo["IV+C"]?.length ||
      (gruposPorCodigo["IV"]?.length && gruposPorCodigo["C"]?.length)
    ) {
      diagnosticosParaMarcar.push("IV+C = Ionómero de vidrio con caries");
    }
    if (gruposPorCodigo["EndoF"]?.length) {
      diagnosticosParaMarcar.push("EndoF = Endodoncia filtrada");
    }
    if (gruposPorCodigo["Mov"]?.length) {
      diagnosticosParaMarcar.push("Mov = Movilidad");
    }
    if (gruposPorCodigo["PPR"]?.length) {
      diagnosticosParaMarcar.push("PPR = Prótesis parcial removible");
    }
    if (gruposPorCodigo["PT"]?.length) {
      diagnosticosParaMarcar.push("PT = Prótesis transicional");
    }

    setDiagnostico((prev) => {
      const actualizado = new Set([...prev, ...diagnosticosParaMarcar]);
      return Array.from(actualizado);
    });

    setCampos((prevCampos) => {
      const actual = prevCampos["diagnosticoTexto"] || "";
      const lineasActuales = actual.split("\n");
      const notasManuales = lineasActuales
        .filter(
          (linea) =>
            !linea.trim().startsWith("• Dientes [") &&
            !linea.trim().startsWith("Dientes [") &&
            !linea.trim().startsWith("• Diente ["),
        )
        .filter((l) => l.trim().length > 0);

      const todasLasLineas = [...lineasOdontograma, ...notasManuales];
      return {
        ...prevCampos,
        diagnosticoTexto: todasLasLineas.join("\n"),
      };
    });
  };

  // Sincronización desde el Odontograma de Tratamiento
  const handleSincronizarTratamientosDesdeOdontograma = (estadoDientes: Record<string, string>) => {
    const gruposPorCodigo: Record<string, string[]> = {};
    Object.entries(estadoDientes).forEach(([diente, cod]) => {
      if (!cod || cod === "Sa") return;
      const codigos = cod
        .split(/[,+]/)
        .map((c) => c.trim())
        .filter((c) => c && c !== "Sa");

      codigos.forEach((c) => {
        if (!gruposPorCodigo[c]) {
          gruposPorCodigo[c] = [];
        }
        if (!gruposPorCodigo[c].includes(diente)) {
          gruposPorCodigo[c].push(diente);
        }
      });
    });

    const lineasTratamiento: string[] = [];
    NOMENCLATURA_TRATAMIENTOS_OPCIONES.forEach((opc) => {
      if (opc.codigo === "Sa") return;
      const dientes = gruposPorCodigo[opc.codigo];
      if (dientes && dientes.length > 0) {
        const dientesOrdenados = [...dientes].sort((a, b) => Number(a) - Number(b));
        lineasTratamiento.push(`• Dientes [${dientesOrdenados.join(", ")}]: ${opc.etiqueta}`);
      }
    });

    // Mapeo automático de tratamientos a casillas del plan
    const tratamientosAuto: string[] = [];
    if (gruposPorCodigo["SIV"]?.length) {
      tratamientosAuto.push("SIV = Sellador ionomero de vidrio");
    }
    if (gruposPorCodigo["RIV"]?.length) {
      tratamientosAuto.push("RIV = Restauración ionomero de vidrio");
    }
    if (gruposPorCodigo["RF"]?.length) {
      tratamientosAuto.push("RF = Restauración resina fotocurable");
    }
    if (gruposPorCodigo["RA"]?.length || gruposPorCodigo["AM"]?.length) {
      tratamientosAuto.push("RA = Restauración amalgama");
    }
    if (gruposPorCodigo["Recon"]?.length) {
      tratamientosAuto.push("Recon = Reconstrucción");
    }
    if (gruposPorCodigo["CT"]?.length) {
      tratamientosAuto.push("CT = Curación temporal");
    }
    if (gruposPorCodigo["RCPE"]?.length) {
      tratamientosAuto.push("RCPE = Retiro de caries previo a la endodoncia");
    }
    if (gruposPorCodigo["Endo"]?.length) {
      tratamientosAuto.push("Endo = Endodoncia");
    }
    if (gruposPorCodigo["REndo"]?.length) {
      tratamientosAuto.push("REndo = Retratamiento endodoncia");
    }
    if (gruposPorCodigo["PFV"]?.length) {
      tratamientosAuto.push("PFV = Poste de fibra de vidrio");
    }
    if (gruposPorCodigo["PMC"]?.length) {
      tratamientosAuto.push("PMC = Poste metálico colado");
    }
    if (gruposPorCodigo["BD"]?.length) {
      tratamientosAuto.push("BD = Barniz desensibilizante");
    }
    if (gruposPorCodigo["DS"]?.length) {
      tratamientosAuto.push("DS = Desgaste selectivo");
    }
    if (gruposPorCodigo["PAC"]?.length) {
      tratamientosAuto.push("PAC = Provisional de acrílico autocurable");
    }
    if (gruposPorCodigo["PTC"]?.length) {
      tratamientosAuto.push("PTC = Provisional de acrílico termocurable");
    }
    if (gruposPorCodigo["CZ"]?.length) {
      tratamientosAuto.push("CZ = Corona zirconia");
    }
    if (gruposPorCodigo["PZ"]?.length) {
      tratamientosAuto.push("PZ = Puente zirconia");
    }
    if (gruposPorCodigo["Imp"]?.length) {
      tratamientosAuto.push("Imp = Implante");
    }
    if (gruposPorCodigo["RPF"]?.length) {
      tratamientosAuto.push("RPF = Retiro de prótesis fija");
    }
    if (gruposPorCodigo["RPP"]?.length) {
      tratamientosAuto.push("RPP = Retiro de prótesis provisional");
    }
    if (gruposPorCodigo["ES"]?.length) {
      tratamientosAuto.push("ES = Extracción simple");
    }
    if (gruposPorCodigo["EQ"]?.length || gruposPorCodigo["EC"]?.length) {
      tratamientosAuto.push("EQ = Extracción quirúrgica");
    }
    if (gruposPorCodigo["Micro"]?.length) {
      tratamientosAuto.push("Micro = Microabrasión");
    }
    if (gruposPorCodigo["Blanq"]?.length) {
      tratamientosAuto.push("Blanq = Blanqueamiento");
    }
    if (gruposPorCodigo["CR"]?.length) {
      tratamientosAuto.push("CR = Carilla de resina");
    }
    if (gruposPorCodigo["PT"]?.length) {
      tratamientosAuto.push("PT = Prótesis transicional");
    }
    if (gruposPorCodigo["PPR"]?.length) {
      tratamientosAuto.push("PPR = Prótesis parcial removible");
    }

    setPlan((prev) => {
      const nuevo = new Set([...prev, ...tratamientosAuto]);
      return Array.from(nuevo);
    });

    setCampos((prevCampos) => {
      const actual = prevCampos["planTexto"] || "";
      const lineasActuales = actual.split("\n");
      const notasManuales = lineasActuales
        .filter(
          (linea) =>
            !linea.trim().startsWith("• Dientes [") &&
            !linea.trim().startsWith("Dientes [") &&
            !linea.trim().startsWith("• Diente ["),
        )
        .filter((l) => l.trim().length > 0);

      const todasLasLineas = [...lineasTratamiento, ...notasManuales];
      return {
        ...prevCampos,
        planTexto: todasLasLineas.join("\n"),
      };
    });
  };

  // Cálculo de densidad de contenido para advertencias visuales y modo compacto de impresión
  const longitudDiagTexto = val("diagnosticoTexto")?.length || 0;
  const longitudNotasExploracion =
    (val("tb_obs")?.length || 0) + (val("td_obs")?.length || 0) + (val("atm_obs")?.length || 0);
  const totalScoreHoja1 = diagnostico.length * 18 + longitudDiagTexto + longitudNotasExploracion;
  const hoja1Densa = totalScoreHoja1 > 280 || longitudDiagTexto > 200 || diagnostico.length > 7;

  const longitudPlanTexto = val("planTexto")?.length || 0;
  const totalScoreHoja2 = plan.length * 20 + longitudPlanTexto + citas.length * 40;
  const hoja2Densa = totalScoreHoja2 > 280 || longitudPlanTexto > 200 || citas.length > 3;

  return (
    <div className="space-y-6 print:space-y-0">
      {/* ========================================================================= */}
      {/* ===================== HOJA 1: EXPLORACIÓN Y DIAGNÓSTICO ================= */}
      {/* ========================================================================= */}
      <div
        className={`hoja-impresion hoja-1 space-y-2.5 print:space-y-1 ${
          hoja1Densa ? "modo-compacto" : ""
        }`}
      >
        {hoja1Densa && (
          <div className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-900 dark:text-amber-200 print:hidden">
            <span className="font-bold text-base leading-none text-amber-600 dark:text-amber-400">
              ⚠️
            </span>
            <div className="flex-1">
              <p className="font-semibold">
                Aviso de extensión en Hoja 1 (Exploración y Diagnóstico)
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed">
                Has registrado suficiente contenido (
                {diagnostico.length > 0 ? `${diagnostico.length} diagnósticos` : ""}
                {longitudDiagTexto > 0 ? ` y ${longitudDiagTexto} caracteres en notas` : ""}). Al
                imprimir se aplicará compactación automática de interlineado y padding para que
                quepa en 1 sola hoja Carta sin recortarse. Te sugerimos resumir si deseas mayor
                holgura visual.
              </p>
            </div>
          </div>
        )}

        {/* Encabezado Hoja 1 */}
        <header className="rounded-md border border-border bg-card p-2.5 sm:p-3 shadow-xs print:rounded-none print:border-black print:p-1.5 print:break-inside-avoid print:shadow-none">
          <h1 className="text-center text-lg sm:text-xl font-bold tracking-wide text-foreground print:text-[10pt] print:leading-tight">
            {EXPLORACION_TITULO}
          </h1>
          <div className="mt-1.5 text-xs leading-4 text-muted-foreground print:mt-1 print:text-[6.8pt] print:leading-tight print:text-black">
            <p className="font-semibold text-foreground print:text-black">
              {CONSULTORIO_EXPLORACION.nombre}
            </p>
            <p>{CONSULTORIO_EXPLORACION.domicilio}</p>
            <p suppressHydrationWarning>
              <span>{CONSULTORIO_EXPLORACION.cedula}</span> &nbsp;{" "}
              <span suppressHydrationWarning>{CONSULTORIO_EXPLORACION.telefono}</span>
            </p>
            <p>{CONSULTORIO_EXPLORACION.responsable}</p>
            <RelojDispositivo className="mt-0.5 print:mt-0.5" />
          </div>

          <div className="mt-2.5 border-t border-border/50 pt-2 grid grid-cols-1 gap-2 sm:grid-cols-4 print:mt-1.5 print:pt-1 print:border-t print:border-black/30 print:grid-cols-4 print:gap-2">
            <div className="sm:col-span-3 print:col-span-3">
              <Campo label="Nombres y apellidos">
                <Texto value={nombre} onChange={(e) => setNombre(e.target.value)} />
              </Campo>
            </div>
            <div className="sm:col-span-1 print:col-span-1">
              <Campo label="Fecha">
                <Texto type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
              </Campo>
            </div>
          </div>
        </header>

        {/* Fila 2: Cuerpo clínico Hoja 1 */}
        <div className="cuerpo-clinico space-y-2.5 print:space-y-1">
          {/* Bloque de Exploración Física: 2 columnas */}
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2 print:grid-cols-2 print:gap-1.5">
            <div className="space-y-2 print:space-y-1">
              <Seccion titulo="Inspección general">
                {INSPECCION_GENERAL.map((f) => (
                  <FilaOpciones
                    key={f.label}
                    label={f.label}
                    name={`ig_${f.label}`}
                    options={f.options}
                    value={val(`ig_${f.label}`)}
                    onChange={set(`ig_${f.label}`)}
                  />
                ))}
                <div className={`pt-1 print:pt-0.5 ${!val("ig_obs") ? "print:hidden" : ""}`}>
                  <Campo label="Anotaciones / Observaciones">
                    <Texto value={val("ig_obs")} onChange={(e) => set("ig_obs")(e.target.value)} />
                  </Campo>
                </div>
              </Seccion>

              <Seccion titulo="Palpación">
                <p className="text-xs sm:text-sm font-semibold text-foreground print:text-[6.8pt] print:leading-tight">
                  Ganglios linfáticos
                </p>
                {PALPACION.map((f) => (
                  <FilaOpciones
                    key={f.label}
                    label={f.label}
                    name={`pa_${f.label}`}
                    options={f.options}
                    value={val(`pa_${f.label}`)}
                    onChange={set(`pa_${f.label}`)}
                  />
                ))}
                <div className={`pt-1 print:pt-0.5 ${!val("pa_obs") ? "print:hidden" : ""}`}>
                  <Campo label="Anotaciones / Observaciones">
                    <Texto value={val("pa_obs")} onChange={(e) => set("pa_obs")(e.target.value)} />
                  </Campo>
                </div>
              </Seccion>

              <Seccion titulo="Articulación temporomandibular">
                {ATM.map((f) => (
                  <FilaOpciones
                    key={f.label}
                    label={f.label}
                    name={`atm_${f.label}`}
                    options={f.options}
                    value={val(`atm_${f.label}`)}
                    onChange={set(`atm_${f.label}`)}
                  />
                ))}
                <div className={`pt-1 print:pt-0.5 ${!val("atm_obs") ? "print:hidden" : ""}`}>
                  <Campo label="Anotaciones / Observaciones">
                    <Texto
                      value={val("atm_obs")}
                      onChange={(e) => set("atm_obs")(e.target.value)}
                    />
                  </Campo>
                </div>
              </Seccion>
            </div>

            <div className="space-y-2 print:space-y-1">
              <Seccion titulo="Tejidos blandos">
                {TEJIDOS_BLANDOS.map((f) => (
                  <FilaOpciones
                    key={f.label}
                    label={f.label}
                    name={`tb_${f.label}`}
                    options={f.options}
                    value={val(`tb_${f.label}`)}
                    onChange={set(`tb_${f.label}`)}
                  />
                ))}
                <div className={`pt-1 print:pt-0.5 ${!val("tb_obs") ? "print:hidden" : ""}`}>
                  <Campo label="Anotaciones / Observaciones">
                    <Texto value={val("tb_obs")} onChange={(e) => set("tb_obs")(e.target.value)} />
                  </Campo>
                </div>
              </Seccion>

              <Seccion titulo="Tejidos duros">
                {TEJIDOS_DUROS.map((f) => {
                  const esEncia =
                    f.label.trim().toLowerCase() === "encia" ||
                    f.label.trim().toLowerCase() === "encía";

                  if (esEncia) {
                    const valoresEncia = (val(`td_${f.label}`) || "")
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean);

                    return (
                      <FilaOpcionesMultiples
                        key={f.label}
                        label={f.label}
                        options={f.options}
                        values={valoresEncia}
                        onChange={(nuevos) => {
                          const teniaSana = valoresEncia.includes("Sana");
                          const tieneSana = nuevos.includes("Sana");
                          let resultado = nuevos;

                          if (!teniaSana && tieneSana) {
                            // Se seleccionó "Sana", se remueven las patológicas
                            resultado = ["Sana"];
                          } else if (tieneSana && nuevos.length > 1) {
                            // Tenía "Sana" y se seleccionó alguna patológica, se remueve "Sana"
                            resultado = nuevos.filter((x) => x !== "Sana");
                          }

                          set(`td_${f.label}`)(resultado.join(", "));
                        }}
                      />
                    );
                  }

                  const rawVal = val(`td_${f.label}`);
                  const valorSeguro =
                    f.label.includes("Presencia de placadentobacteriana") && rawVal.includes(",")
                      ? rawVal.includes("Si")
                        ? "Si"
                        : "No"
                      : rawVal;

                  return (
                    <FilaOpciones
                      key={f.label}
                      label={f.label}
                      name={`td_${f.label}`}
                      options={f.options}
                      value={valorSeguro}
                      onChange={set(`td_${f.label}`)}
                    />
                  );
                })}
                <div className={`pt-1 print:pt-0.5 ${!val("td_obs") ? "print:hidden" : ""}`}>
                  <Campo label="Anotaciones / Observaciones">
                    <Texto value={val("td_obs")} onChange={(e) => set("td_obs")(e.target.value)} />
                  </Campo>
                </div>
              </Seccion>
            </div>
          </div>

          {/* Odontograma de Diagnóstico */}
          <Seccion titulo="Odontograma de diagnóstico">
            <Odontograma
              tipo="diagnostico"
              onSincronizarDiagnostico={handleSincronizarDiagnosticoDesdeOdontograma}
            />
          </Seccion>

          {/* Diagnóstico (En pantalla: selector con toolbar; En impresión: SOLO SELECCIONADOS) */}
          <Seccion titulo="Diagnóstico">
            <div className="mb-1 flex items-center justify-between gap-2 border-b border-border/40 pb-1 print:hidden">
              <span className="text-xs font-medium text-muted-foreground">
                {diagnostico.length > 0 ? `${diagnostico.length} seleccionados` : ""}
              </span>
              <div className="flex items-center gap-1.5">
                {diagnostico.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setDiagnostico([])}
                    className="inline-flex cursor-pointer items-center gap-1 rounded border border-input bg-background px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Limpiar</span>
                  </button>
                )}
              </div>
            </div>

            <CasillasMultiples
              options={DIAGNOSTICO_OPCIONES}
              values={diagnostico}
              onToggle={toggle(diagnostico, setDiagnostico)}
              soloSeleccionadosEnImpresion={true}
            />

            <div
              className={`pt-1.5 print:pt-0.5 ${!val("diagnosticoTexto") ? "print:hidden" : ""}`}
            >
              <AreaTexto
                rows={2}
                placeholder=""
                value={val("diagnosticoTexto")}
                onChange={(e) => set("diagnosticoTexto")(e.target.value)}
              />
            </div>
          </Seccion>
        </div>

        {/* Firma Hoja 1 */}
        <div className="firma-footer pt-2 text-center print:pt-0.5 print:break-inside-avoid">
          <div className="h-8 print:h-8 espacio-firma" />
          <div className="mx-auto mb-1 max-w-sm border-t border-black print:mb-0.5 print:max-w-xs" />
          <p className="text-xs font-semibold text-foreground print:text-[8pt] print:leading-tight">
            {CONSULTORIO.firmaDoctor}
          </p>
          <p className="text-xs text-muted-foreground print:text-[7pt] print:leading-tight">
            {CONSULTORIO.firmaDoctorCed}
          </p>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ============ HOJA 2: TRATAMIENTOS Y PLANEACIÓN DE CITAS ================= */}
      {/* ========================================================================= */}
      <div
        className={`hoja-impresion hoja-2 space-y-2.5 print:space-y-1 ${
          hoja2Densa ? "modo-compacto" : ""
        }`}
      >
        {hoja2Densa && (
          <div className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-900 dark:text-amber-200 print:hidden">
            <span className="font-bold text-base leading-none text-amber-600 dark:text-amber-400">
              ⚠️
            </span>
            <div className="flex-1">
              <p className="font-semibold">
                Aviso de extensión en Hoja 2 (Plan de Tratamiento y Citas)
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed">
                Has seleccionado {plan.length > 0 ? `${plan.length} tratamientos` : ""}
                {citas.length > 0 ? ` y ${citas.length} citas programadas` : ""}
                {longitudPlanTexto > 0 ? ` con ${longitudPlanTexto} caracteres en notas` : ""}. Se
                aplicará compactación automática de interlineado y padding para que todo quepa sin
                desbordar la hoja Carta.
              </p>
            </div>
          </div>
        )}

        {/* Encabezado Hoja 2 */}
        <header className="rounded-md border border-border bg-card p-2.5 sm:p-3 shadow-xs print:rounded-none print:border-black print:p-1.5 print:break-inside-avoid print:shadow-none">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-foreground print:text-[9.5pt] print:leading-tight">
                Plan de Tratamiento y Planeación de Citas
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-foreground print:text-[7pt] print:text-black">
              <span>
                <strong>Paciente:</strong> {nombre || "____________________"}
              </span>
              <span>
                <strong>Fecha:</strong> {fecha || "____/____/________"}
              </span>
            </div>
          </div>
        </header>

        {/* Fila 2: Cuerpo clínico Hoja 2 */}
        <div className="cuerpo-clinico space-y-2.5 print:space-y-1">
          {/* Odontograma de Plan de Tratamiento */}
          <Seccion titulo="Odontograma de plan de tratamiento">
            <Odontograma
              tipo="tratamiento"
              onSincronizarTratamientos={handleSincronizarTratamientosDesdeOdontograma}
            />
          </Seccion>

          {/* Plan de tratamiento (En pantalla: selector con toolbar; En impresión: SOLO SELECCIONADOS) */}
          <Seccion titulo="Plan de tratamiento">
            <div className="mb-1 flex items-center justify-between gap-2 border-b border-border/40 pb-1 print:hidden">
              <span className="text-xs font-medium text-muted-foreground">
                {plan.length > 0 ? `${plan.length} seleccionados` : ""}
              </span>
              <div className="flex items-center gap-1.5">
                {plan.length > 0 && (
                  <button
                    type="button"
                    onClick={handleLimpiarPlan}
                    className="inline-flex cursor-pointer items-center gap-1 rounded border border-input bg-background px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Limpiar</span>
                  </button>
                )}
              </div>
            </div>

            <PlanTratamientoCasillas
              options={PLAN_TRATAMIENTO_OPCIONES}
              values={plan}
              onToggle={toggle(plan, setPlan)}
              subdivisionesProfilaxis={subdivisionesProfilaxis}
              onToggleSubdivisionProfilaxis={toggleSubdivisionProfilaxis}
              onSetSubdivisionesProfilaxis={setSubdivisionesProfilaxis}
              especialidadesInterconsulta={especialidadesInterconsulta}
              onToggleEspecialidadInterconsulta={toggleEspecialidadInterconsulta}
              onSetEspecialidadesInterconsulta={setEspecialidadesInterconsulta}
              soloSeleccionadosEnImpresion={true}
            />

            <div className={`pt-1.5 print:pt-0.5 ${!val("planTexto") ? "print:hidden" : ""}`}>
              <AreaTexto
                rows={2}
                placeholder=""
                value={val("planTexto")}
                onChange={(e) => set("planTexto")(e.target.value)}
              />
            </div>
          </Seccion>

          {/* Planeación de Citas */}
          <PlaneacionCitas citas={citas} setCitas={setCitas} />
        </div>

        {/* Firma Hoja 2 */}
        <div className="firma-footer pt-2 text-center print:pt-0.5 print:break-inside-avoid print:shrink-0">
          <div className="h-8 print:h-8 espacio-firma" />
          <div className="mx-auto mb-1 max-w-sm border-t border-black print:mb-0.5 print:max-w-xs" />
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
