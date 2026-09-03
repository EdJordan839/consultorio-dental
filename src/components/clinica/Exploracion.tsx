import { useState } from "react";
import { AreaTexto, Campo, CasillasMultiples, FilaOpciones, Seccion, Texto } from "./FormBits";
import { Odontograma } from "./Odontograma";
import { RelojDispositivo } from "./RelojDispositivo";
import { CONSULTORIO } from "@/data/historiaClinica";
import {
  ATM,
  CONSULTORIO_EXPLORACION,
  DIAGNOSTICO_OPCIONES,
  EXPLORACION_TITULO,
  INSPECCION_GENERAL,
  NOMENCLATURA_OPCIONES,
  PALPACION,
  PLAN_TRATAMIENTO_OPCIONES,
  TEJIDOS_BLANDOS,
  TEJIDOS_DUROS,
} from "@/data/exploracion";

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
  const [campos, setCampos] = useState<Record<string, string>>({});
  const set = (k: string) => (v: string) => setCampos((c) => ({ ...c, [k]: v }));
  const val = (k: string) => campos[k] ?? "";
  const [diagnostico, setDiagnostico] = useState<string[]>([]);
  const [plan, setPlan] = useState<string[]>([]);
  const toggle = (list: string[], setList: (v: string[]) => void) => (o: string) =>
    setList(list.includes(o) ? list.filter((x) => x !== o) : [...list, o]);

  const handleSincronizarDiagnosticoDesdeOdontograma = (estadoDientes: Record<string, string>) => {
    // Agrupar dientes por código activo del odontograma (excluyendo vacíos y 'Sa' = Sano)
    const gruposPorCodigo: Record<string, string[]> = {};
    Object.entries(estadoDientes).forEach(([diente, cod]) => {
      if (!cod || cod === "Sa") return; // Sano o vacío no genera hallazgo patológico
      if (!gruposPorCodigo[cod]) {
        gruposPorCodigo[cod] = [];
      }
      gruposPorCodigo[cod].push(diente);
    });

    // Generar las líneas de hallazgos diagnósticos del odontograma en orden
    const lineasOdontograma: string[] = [];
    NOMENCLATURA_OPCIONES.forEach((opc) => {
      if (opc.codigo === "Sa") return;
      const dientes = gruposPorCodigo[opc.codigo];
      if (dientes && dientes.length > 0) {
        const dientesOrdenados = [...dientes].sort((a, b) => Number(a) - Number(b));
        lineasOdontograma.push(`• Dientes [${dientesOrdenados.join(", ")}]: ${opc.etiqueta}`);
      }
    });

    // Códigos que no estén en NOMENCLATURA_OPCIONES
    Object.entries(gruposPorCodigo).forEach(([cod, dientes]) => {
      if (
        cod !== "Sa" &&
        !NOMENCLATURA_OPCIONES.some((o) => o.codigo === cod) &&
        dientes.length > 0
      ) {
        const dientesOrdenados = [...dientes].sort((a, b) => Number(a) - Number(b));
        lineasOdontograma.push(`• Dientes [${dientesOrdenados.join(", ")}]: ${cod}`);
      }
    });

    // Diagnóstico: sincronizar automáticamente casillas según los hallazgos del odontograma
    // C -> Caries, N/P -> Anodoncia (ausencia dental)
    const tieneCaries = Boolean(gruposPorCodigo["C"] && gruposPorCodigo["C"].length > 0);
    const tieneAusentes = Boolean(gruposPorCodigo["N/P"] && gruposPorCodigo["N/P"].length > 0);

    setDiagnostico((prev) => {
      let actualizado = [...prev];
      if (tieneCaries && !actualizado.includes("Caries")) {
        actualizado.push("Caries");
      } else if (!tieneCaries) {
        actualizado = actualizado.filter((item) => item !== "Caries");
      }

      if (tieneAusentes && !actualizado.includes("Anodoncia")) {
        actualizado.push("Anodoncia");
      } else if (!tieneAusentes) {
        actualizado = actualizado.filter((item) => item !== "Anodoncia");
      }

      return actualizado;
    });

    // Actualizar texto del DIAGNÓSTICO conservando notas manuales adicionales del doctor
    setCampos((prevCampos) => {
      const actual = prevCampos["diagnosticoTexto"] || "";
      const lineasActuales = actual.split("\n");
      const notasManuales = lineasActuales
        .filter(
          (linea) =>
            !linea.trim().startsWith("• Dientes [") && !linea.trim().startsWith("Dientes ["),
        )
        .filter((l) => l.trim().length > 0);

      const todasLasLineas = [...lineasOdontograma, ...notasManuales];
      return {
        ...prevCampos,
        diagnosticoTexto: todasLasLineas.join("\n"),
      };
    });
  };

  return (
    <div className="space-y-2.5 print:space-y-1">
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
          <RelojDispositivo className="mt-0.5 print:mt-0" />
        </div>

        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-4 print:mt-1 print:grid-cols-4 print:gap-1.5">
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

      {/* Bloque de Exploración Física: 2 columnas (Izquierda: Inspección, Palpación, ATM. Derecha: Tejidos blandos, Tejidos duros) */}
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

      {/* Sección Odontograma */}
      <Seccion titulo="Odontograma">
        <Odontograma
          onSincronizarDiagnostico={handleSincronizarDiagnosticoDesdeOdontograma}
          onSincronizarTratamientos={handleSincronizarDiagnosticoDesdeOdontograma}
        />
      </Seccion>

      {/* Diagnóstico arriba y Plan de tratamiento abajo en filas completas */}
      <div className="space-y-2 print:space-y-1">
        <Seccion titulo="Diagnóstico">
          <CasillasMultiples
            options={DIAGNOSTICO_OPCIONES}
            values={diagnostico}
            onToggle={toggle(diagnostico, setDiagnostico)}
          />
          <div className="pt-1 print:pt-0.5">
            <AreaTexto
              rows={2}
              value={val("diagnosticoTexto")}
              onChange={(e) => set("diagnosticoTexto")(e.target.value)}
            />
          </div>
        </Seccion>

        <Seccion titulo="Plan de tratamiento">
          <CasillasMultiples
            options={PLAN_TRATAMIENTO_OPCIONES}
            values={plan}
            onToggle={toggle(plan, setPlan)}
          />
          <div className="pt-1 print:pt-0.5">
            <AreaTexto
              rows={2}
              value={val("planTexto")}
              onChange={(e) => set("planTexto")(e.target.value)}
            />
          </div>
        </Seccion>
      </div>

      <div className="pt-2.5 text-center print:pt-1.5 print:break-inside-avoid">
        <div className="mx-auto mb-1 max-w-sm border-t border-black print:mb-0.5 print:max-w-xs" />
        <p className="text-xs font-semibold text-foreground print:text-[7pt] print:leading-tight">
          {CONSULTORIO.firmaDoctor}
        </p>
        <p className="text-xs text-muted-foreground print:text-[6.2pt] print:leading-tight">
          {CONSULTORIO.firmaDoctorCed}
        </p>
      </div>
    </div>
  );
}
