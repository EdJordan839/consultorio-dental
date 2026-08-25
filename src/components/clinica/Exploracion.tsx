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

  const handleActualizarTratamientoDesdeOdontograma = ({
    dientes,
    codigo,
    descripcion,
  }: {
    dientes: string[];
    codigo: string;
    descripcion: string;
    accion: "aplicar" | "cambio_individual";
  }) => {
    if (dientes.length === 0 || !codigo) return;

    // Mapear código odontológico a opciones de checkboxes del plan si coincide
    const mapeoPlan: Record<string, string> = {
      S: "Sellador ionomero de vidrio",
      R: "Restauración resina fotocurable",
      A: "Restauración de amalgama",
      "N/P": "Extracción simple",
      Cr: "Corona zirconia",
      PU: "Puente de zirconia",
    };

    const opcionCheck = mapeoPlan[codigo];
    if (opcionCheck) {
      setPlan((prev) => (prev.includes(opcionCheck) ? prev : [...prev, opcionCheck]));
    }

    // Si es caries (C), también marcar en diagnóstico si aún no está
    if (codigo === "C") {
      setDiagnostico((prev) => (prev.includes("Caries") ? prev : [...prev, "Caries"]));
    }

    // Agregar o complementar línea en el área de texto del Plan de Tratamiento
    setCampos((prevCampos) => {
      const actual = prevCampos["planTexto"] || "";
      const listaDientesStr = dientes.join(", ");
      const nuevaLinea = `• Dientes [${listaDientesStr}]: ${descripcion}`;

      // Si ya contiene exactamente esta línea, no duplicar
      if (actual.includes(`Dientes [${listaDientesStr}]: ${descripcion}`)) {
        return prevCampos;
      }

      const actualizado = actual ? `${actual}\n${nuevaLinea}` : nuevaLinea;
      return {
        ...prevCampos,
        planTexto: actualizado,
      };
    });
  };

  return (
    <div className="space-y-4">
      <header className="rounded-lg border border-border bg-card p-4 print:break-inside-avoid">
        <h1 className="text-center text-xl font-bold tracking-wide text-foreground">
          {EXPLORACION_TITULO}
        </h1>
        <div className="mt-3 text-xs leading-5 text-muted-foreground">
          <p className="font-semibold text-foreground">{CONSULTORIO_EXPLORACION.nombre}</p>
          <p>
            {CONSULTORIO_EXPLORACION.domicilio1}
            {CONSULTORIO_EXPLORACION.telefono}
          </p>
          <p>
            {CONSULTORIO_EXPLORACION.domicilio2}
            {CONSULTORIO_EXPLORACION.cedula}
          </p>
          <p>{CONSULTORIO_EXPLORACION.responsable}</p>
          <RelojDispositivo className="mt-1" />
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <Campo label="Nombres y apellidos" className="md:col-span-2">
            <Texto value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </Campo>
          <Campo label="Fecha">
            <Texto type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </Campo>
        </div>
      </header>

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
        <div className="pt-2">
          <Campo label="Anotaciones / Observaciones de inspección general">
            <Texto
              placeholder="Observaciones de asimetría facial, lesiones en piel/labios..."
              value={val("ig_obs")}
              onChange={(e) => set("ig_obs")(e.target.value)}
            />
          </Campo>
        </div>
      </Seccion>

      <Seccion titulo="Palpación">
        <p className="text-sm font-semibold text-foreground">Ganglios linfáticos</p>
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
        <div className="pt-2">
          <Campo label="Anotaciones / Observaciones de palpación">
            <Texto
              placeholder="Observaciones sobre ganglios submandibulares, cervicales..."
              value={val("pa_obs")}
              onChange={(e) => set("pa_obs")(e.target.value)}
            />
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
        <div className="pt-2">
          <Campo label="Anotaciones / Observaciones de ATM">
            <Texto
              placeholder="Observaciones de apertura, ruidos o dolor articular..."
              value={val("atm_obs")}
              onChange={(e) => set("atm_obs")(e.target.value)}
            />
          </Campo>
        </div>
      </Seccion>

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
        <div className="pt-2">
          <Campo label="Anotaciones / Observaciones de tejidos blandos">
            <Texto
              placeholder="Observaciones de mucosa, carrillos, labios, lengua, piso o paladar..."
              value={val("tb_obs")}
              onChange={(e) => set("tb_obs")(e.target.value)}
            />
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
        <div className="pt-2">
          <Campo label="Anotaciones / Observaciones de tejidos duros">
            <Texto
              placeholder="Observaciones de higiene, placa/cálculo, encía, recesiones, movilidad, sensibilidad..."
              value={val("td_obs")}
              onChange={(e) => set("td_obs")(e.target.value)}
            />
          </Campo>
        </div>
        <div className="pt-3">
          <Odontograma onActualizarTratamiento={handleActualizarTratamientoDesdeOdontograma} />
        </div>
      </Seccion>

      <Seccion titulo="Diagnóstico">
        <CasillasMultiples
          options={DIAGNOSTICO_OPCIONES}
          values={diagnostico}
          onToggle={toggle(diagnostico, setDiagnostico)}
        />
        <AreaTexto
          rows={2}
          value={val("diagnosticoTexto")}
          onChange={(e) => set("diagnosticoTexto")(e.target.value)}
        />
      </Seccion>

      <Seccion titulo="Plan de tratamiento">
        <CasillasMultiples
          options={PLAN_TRATAMIENTO_OPCIONES}
          values={plan}
          onToggle={toggle(plan, setPlan)}
        />
        <AreaTexto
          rows={2}
          value={val("planTexto")}
          onChange={(e) => set("planTexto")(e.target.value)}
        />
      </Seccion>

      <div className="pt-8 text-center print:break-inside-avoid">
        <div className="mx-auto mb-2 max-w-sm border-t border-foreground" />
        <p className="text-xs font-semibold text-foreground">{CONSULTORIO.firmaDoctor}</p>
        <p className="text-xs text-muted-foreground">{CONSULTORIO.firmaDoctorCed}</p>
      </div>
    </div>
  );
}
