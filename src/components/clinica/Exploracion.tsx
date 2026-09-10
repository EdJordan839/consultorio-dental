import { useState } from "react";
import { AreaTexto, Campo, CasillasMultiples, FilaOpciones, Seccion, Texto } from "./FormBits";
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
  const set = (k: string) => (v: string) => setCampos((c) => ({ ...c, [k]: v }));
  const val = (k: string) => campos[k] ?? "";

  const [diagnostico, setDiagnostico] = useState<string[]>([]);
  const [plan, setPlan] = useState<string[]>([]);
  const [subdivisionesProfilaxis, setSubdivisionesProfilaxis] = useState<string[]>([]);
  const [especialidadesInterconsulta, setEspecialidadesInterconsulta] = useState<string[]>([]);
  const [citas, setCitas] = useState<CitaItem[]>([{ id: "cita_1", texto: "" }]);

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
    const dientesConMultiplesHallazgos: Array<{ diente: string; codigos: string[] }> = [];

    Object.entries(estadoDientes).forEach(([diente, cod]) => {
      if (!cod || cod === "Sa") return;

      // Descomponer códigos múltiples (ej. "A, C" o "A+C")
      const codigos = cod
        .split(/[,+]/)
        .map((c) => c.trim())
        .filter((c) => c && c !== "Sa");

      if (codigos.length > 1) {
        dientesConMultiplesHallazgos.push({ diente, codigos });
      }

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

    // Resumen específico para piezas con diagnósticos compuestos (ej. Amalgama + Caries)
    if (dientesConMultiplesHallazgos.length > 0) {
      dientesConMultiplesHallazgos
        .sort((a, b) => Number(a.diente) - Number(b.diente))
        .forEach(({ diente, codigos }) => {
          const nombres = codigos.map((c) => {
            const opc = NOMENCLATURA_OPCIONES.find((o) => o.codigo === c);
            return opc ? opc.etiqueta : c;
          });
          lineasOdontograma.push(`• Diente [${diente}] hallazgo combinado: ${nombres.join(" + ")}`);
        });
    }

    // Auto-marcar diagnósticos asociados
    const diagnosticosParaMarcar: string[] = [];
    if (gruposPorCodigo["C"]?.length) diagnosticosParaMarcar.push("Caries");
    if (gruposPorCodigo["N/P"]?.length) diagnosticosParaMarcar.push("Anodoncia");
    if (gruposPorCodigo["Atr"]?.length || gruposPorCodigo["Desg"]?.length) {
      diagnosticosParaMarcar.push("Atrición");
      diagnosticosParaMarcar.push("Bruxismo");
    }
    if (gruposPorCodigo["Ging"]?.length) diagnosticosParaMarcar.push("Gingivitis");
    if (gruposPorCodigo["PC"]?.length) diagnosticosParaMarcar.push("Periodontitis crónica");
    if (gruposPorCodigo["PA"]?.length) diagnosticosParaMarcar.push("Periodontitis apical");
    if (gruposPorCodigo["Nec"]?.length) diagnosticosParaMarcar.push("Necrosis pulpar");
    if (gruposPorCodigo["PRev"]?.length) diagnosticosParaMarcar.push("Pulpitis reversible");
    if (gruposPorCodigo["PIrr"]?.length) diagnosticosParaMarcar.push("Pulpitis irreversible");
    if (gruposPorCodigo["Fr"]?.length) diagnosticosParaMarcar.push("Fractura dental");
    if (gruposPorCodigo["Sens"]?.length) diagnosticosParaMarcar.push("Sensibilidad dentinaria");
    if (gruposPorCodigo["Fis"]?.length) diagnosticosParaMarcar.push("Diente fisurado");
    if (gruposPorCodigo["Flu"]?.length) diagnosticosParaMarcar.push("Fluorosis");
    if (gruposPorCodigo["Imp"]?.length) diagnosticosParaMarcar.push("Implante dental");
    if (gruposPorCodigo["Prov"]?.length || gruposPorCodigo["RP"]?.length) {
      diagnosticosParaMarcar.push("Restauración provisional");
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
    if (gruposPorCodigo["Prof"]?.length) tratamientosAuto.push("Profilaxis");
    if (gruposPorCodigo["SIV"]?.length) tratamientosAuto.push("Sellador ionomero de vidrio");
    if (gruposPorCodigo["RIV"]?.length) tratamientosAuto.push("Restauración ionomero de vidrio");
    if (gruposPorCodigo["RF"]?.length) tratamientosAuto.push("Restauración resina fotocurable");
    if (gruposPorCodigo["AM"]?.length) tratamientosAuto.push("Restauración de amalgama");
    if (gruposPorCodigo["Endo"]?.length) {
      tratamientosAuto.push("Tratamiento de conductos (Endodoncia)");
    }
    if (gruposPorCodigo["ES"]?.length) tratamientosAuto.push("Extracción simple");
    if (gruposPorCodigo["EC"]?.length) tratamientosAuto.push("Extracción por cirugía");
    if (gruposPorCodigo["CZ"]?.length) tratamientosAuto.push("Corona zirconia");
    if (gruposPorCodigo["PZ"]?.length) tratamientosAuto.push("Puente de zirconia");
    if (gruposPorCodigo["Imp"]?.length) tratamientosAuto.push("Implante dental");
    if (gruposPorCodigo["Prov"]?.length || gruposPorCodigo["RP"]?.length) {
      tratamientosAuto.push("Restauración provisional");
    }
    if (gruposPorCodigo["G"]?.length) tratamientosAuto.push("Guarda oclusal");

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

  return (
    <div className="space-y-6 print:space-y-0">
      {/* ========================================================================= */}
      {/* ===================== HOJA 1: EXPLORACIÓN Y DIAGNÓSTICO ================= */}
      {/* ========================================================================= */}
      <div className="hoja-impresion hoja-1 space-y-2.5 print:space-y-1">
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
            <p>
              {CONSULTORIO_EXPLORACION.cedula} &nbsp; {CONSULTORIO_EXPLORACION.telefono}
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
              <div className="pt-1 print:pt-0.5">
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
              <div className="pt-1 print:pt-0.5">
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
              <div className="pt-1 print:pt-0.5">
                <Campo label="Anotaciones / Observaciones">
                  <Texto value={val("atm_obs")} onChange={(e) => set("atm_obs")(e.target.value)} />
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
              <div className="pt-1 print:pt-0.5">
                <Campo label="Anotaciones / Observaciones">
                  <Texto value={val("tb_obs")} onChange={(e) => set("tb_obs")(e.target.value)} />
                </Campo>
              </div>
            </Seccion>

            <Seccion titulo="Tejidos duros">
              {TEJIDOS_DUROS.map((f) => (
                <FilaOpciones
                  key={f.label}
                  label={f.label}
                  name={`td_${f.label}`}
                  options={f.options}
                  value={val(`td_${f.label}`)}
                  onChange={set(`td_${f.label}`)}
                />
              ))}
              <div className="pt-1 print:pt-0.5">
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

          <div className="pt-1.5 print:pt-0.5">
            <AreaTexto
              rows={2}
              placeholder=""
              value={val("diagnosticoTexto")}
              onChange={(e) => set("diagnosticoTexto")(e.target.value)}
            />
          </div>
        </Seccion>

        {/* Firma Hoja 1 */}
        <div className="pt-2 text-center print:pt-2 print:break-inside-avoid">
          <div className="h-8 print:h-9 espacio-firma" />
          <div className="mx-auto mb-1 max-w-sm border-t border-black print:mb-0.5 print:max-w-xs" />
          <p className="text-xs font-semibold text-foreground print:text-[7pt] print:leading-tight">
            {CONSULTORIO.firmaDoctor}
          </p>
          <p className="text-xs text-muted-foreground print:text-[6.2pt] print:leading-tight">
            {CONSULTORIO.firmaDoctorCed}
          </p>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ================== SALTO DE PÁGINA OBLIGATORIO PARA IMPRESIÓN ============ */}
      {/* ========================================================================= */}
      <div className="page-break print-page-break hidden print:block" />

      {/* ========================================================================= */}
      {/* ============ HOJA 2: TRATAMIENTOS Y PLANEACIÓN DE CITAS ================= */}
      {/* ========================================================================= */}
      <div className="hoja-impresion hoja-2 space-y-2.5 print:space-y-1">
        {/* Encabezado Hoja 2 */}
        <header className="rounded-md border border-border bg-card p-2.5 sm:p-3 shadow-xs print:rounded-none print:border-black print:p-1.5 print:break-inside-avoid print:shadow-none">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-foreground print:text-[9.5pt] print:leading-tight">
                Plan de Tratamiento y Planeación de Citas
              </h2>
              <p className="text-xs text-muted-foreground print:text-[6.5pt] print:leading-tight print:text-black">
                {CONSULTORIO_EXPLORACION.nombre} &nbsp;•&nbsp; {CONSULTORIO_EXPLORACION.cedula}
              </p>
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

          <div className="pt-1.5 print:pt-0.5">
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

        {/* Firma Hoja 2 */}
        <div className="pt-2 text-center print:pt-2 print:break-inside-avoid">
          <div className="h-8 print:h-9 espacio-firma" />
          <div className="mx-auto mb-1 max-w-sm border-t border-black print:mb-0.5 print:max-w-xs" />
          <p className="text-xs font-semibold text-foreground print:text-[7pt] print:leading-tight">
            {CONSULTORIO.firmaDoctor}
          </p>
          <p className="text-xs text-muted-foreground print:text-[6.2pt] print:leading-tight">
            {CONSULTORIO.firmaDoctorCed}
          </p>
        </div>
      </div>
    </div>
  );
}
