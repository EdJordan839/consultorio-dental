import { useState } from "react";
import {
  AreaTexto,
  Campo,
  CasillasMultiples,
  FilaOpciones,
  Lista,
  Seccion,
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
  SI_NO,
} from "@/data/historiaClinica";

type Str = Record<string, string>;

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
  const [campos, setCampos] = useState<Str>({});
  const set = (k: string) => (v: string) => setCampos((c) => ({ ...c, [k]: v }));
  const val = (k: string) => campos[k] ?? "";
  const [motivos, setMotivos] = useState<string[]>([]);

  // Se transcribe al recuadro de alergias cuando se marca "Si" y se escribe el medicamento.
  const ALERGIA = "Alergia a algún medicamento";
  const alergiaMedicamento =
    val(`ap_${ALERGIA}`) === "Si" && val(`apObs_${ALERGIA}`).trim()
      ? `Alergia a medicamento: ${val(`apObs_${ALERGIA}`).trim()}`
      : "";

  return (
    <div className="space-y-4">
      <header className="rounded-lg border border-border bg-card p-4 print:break-inside-avoid">
        <h1 className="text-center text-xl font-bold tracking-wide text-foreground">
          {CONSULTORIO.titulo}
        </h1>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div className="text-xs leading-5 text-muted-foreground">
            <p className="font-semibold text-foreground">{CONSULTORIO.nombre}</p>
            <p>
              {CONSULTORIO.domicilio1}
              {CONSULTORIO.telefono}
            </p>
            <p>
              {CONSULTORIO.domicilio2}
              {CONSULTORIO.cedula}
            </p>
            <p>{CONSULTORIO.responsable}</p>
            <RelojDispositivo className="mt-1" />
          </div>
          <div className="rounded-md border border-border p-2">
            <p className="text-xs font-semibold text-foreground">{CONSULTORIO.alergiasTitulo}</p>
            <AreaTexto
              rows={2}
              value={val("alergias")}
              onChange={(e) => set("alergias")(e.target.value)}
            />
            {alergiaMedicamento && (
              <p className="mt-1 rounded bg-destructive/10 px-2 py-1 text-xs font-semibold text-destructive">
                {alergiaMedicamento}
              </p>
            )}
          </div>
        </div>
      </header>

      <Seccion titulo="Datos del paciente">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 print:grid-cols-3">
          <Campo label="Nombres y apellidos" className="md:col-span-2 print:col-span-2">
            <Texto value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </Campo>
          <Campo label="Fecha" className="md:col-span-1 print:col-span-1">
            <Texto type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </Campo>
          <Campo label="Domicilio" className="col-span-full md:col-span-3 print:col-span-3">
            <Texto
              value={val("domicilio")}
              placeholder="Calle, número, colonia o fraccionamiento, referencias..."
              onChange={(e) => set("domicilio")(e.target.value)}
            />
          </Campo>
          <Campo label="Fecha de nacimiento" className="md:col-span-1 print:col-span-1">
            <Texto
              type="date"
              value={val("nacimiento")}
              onChange={(e) => set("nacimiento")(e.target.value)}
            />
          </Campo>
          <Campo label="Edad" className="md:col-span-1 print:col-span-1">
            <TextoNumerico value={val("edad")} onChange={(e) => set("edad")(e.target.value)} />
          </Campo>
          <Campo label="Sexo" className="md:col-span-1 print:col-span-1">
            <Lista options={SEXO} value={val("sexo")} onChange={set("sexo")} />
          </Campo>
          <Campo label="Estado civil" className="md:col-span-1 print:col-span-1">
            <Lista
              options={ESTADO_CIVIL}
              value={val("estadoCivil")}
              onChange={set("estadoCivil")}
            />
          </Campo>
          <Campo label="Ocupación" className="md:col-span-1 print:col-span-1">
            <Texto value={val("ocupacion")} onChange={(e) => set("ocupacion")(e.target.value)} />
          </Campo>
          <Campo label="Teléfono" className="md:col-span-1 print:col-span-1">
            <TextoNumerico
              tipo="telefono"
              value={val("telefono")}
              onChange={(e) => set("telefono")(e.target.value)}
            />
          </Campo>
          <Campo label="Contacto en caso de emergencia" className="md:col-span-1 print:col-span-1">
            <Texto
              value={val("contacto")}
              placeholder="Nombre del contacto"
              onChange={(e) => set("contacto")(e.target.value)}
            />
          </Campo>
          <Campo label="Teléfono de contacto" className="md:col-span-1 print:col-span-1">
            <TextoNumerico
              tipo="telefono"
              value={val("telefonoContacto")}
              onChange={(e) => set("telefonoContacto")(e.target.value)}
            />
          </Campo>
          <Campo label="Referido por" className="md:col-span-1 print:col-span-1">
            <Texto
              value={val("referido")}
              placeholder="Ej. Facebook, recomendación..."
              onChange={(e) => set("referido")(e.target.value)}
            />
          </Campo>
        </div>
        <div>
          <p className="mb-1 text-xs font-medium text-muted-foreground">Motivo de consulta</p>
          <CasillasMultiples
            options={MOTIVO_CONSULTA}
            values={motivos}
            onToggle={(o) =>
              setMotivos((m) => (m.includes(o) ? m.filter((x) => x !== o) : [...m, o]))
            }
          />
        </div>
      </Seccion>

      <div className="grid gap-4 md:grid-cols-2">
        <Seccion titulo="ANTECEDENTES HEREDOFAMILIARES">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {HEREDOFAMILIARES.map((l) => (
              <Campo key={l} label={l}>
                <Texto
                  placeholder="Enfermedades o antecedentes..."
                  value={val(`hf_${l}`)}
                  onChange={(e) => set(`hf_${l}`)(e.target.value)}
                />
              </Campo>
            ))}
          </div>
        </Seccion>

        <Seccion titulo="ANTECEDENTES PERSONALES NO PATOLÓGICOS">
          {NO_PATOLOGICOS.map((l) => (
            <Campo key={l} label={l}>
              <Texto value={val(`np_${l}`)} onChange={(e) => set(`np_${l}`)(e.target.value)} />
            </Campo>
          ))}
        </Seccion>
      </div>

      <Seccion titulo="ANTECEDENTES PERSONALES PATOLÓGICOS">
        <div className="hidden grid-cols-[minmax(0,1fr)_120px_minmax(0,1fr)] gap-3 text-xs font-semibold uppercase text-muted-foreground sm:grid">
          <span />
          <span />
          <span>OBSERVACIONES</span>
        </div>
        {[...PATOLOGICOS].map((l) => (
          <div
            key={l}
            className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[minmax(0,1fr)_120px_minmax(0,1fr)] sm:gap-3"
          >
            <span className="text-sm text-foreground">{l}</span>
            <Lista options={SI_NO} value={val(`ap_${l}`)} onChange={set(`ap_${l}`)} />
            <Texto value={val(`apObs_${l}`)} onChange={(e) => set(`apObs_${l}`)(e.target.value)} />
          </div>
        ))}
        <p className="pt-2 text-sm font-semibold text-foreground">{GINECOLOGICO_TITULO}</p>
        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[minmax(0,1fr)_120px_minmax(0,1fr)] sm:gap-3">
          <span className="text-sm text-foreground">{GINECOLOGICO_PREGUNTA}</span>
          <Lista options={SI_NO} value={val("gineco")} onChange={set("gineco")} />
          <Texto value={val("ginecoObs")} onChange={(e) => set("ginecoObs")(e.target.value)} />
        </div>
      </Seccion>

      <Seccion titulo={ENFERMEDADES_TITULO}>
        <div className="grid gap-x-8 md:grid-cols-3">
          {[ENFERMEDADES_COL1, ENFERMEDADES_COL2, ENFERMEDADES_COL3].map((col, i) => (
            <div key={i}>
              {col.map((l) => (
                <FilaOpciones
                  key={l}
                  label={l}
                  name={`enf_${l}`}
                  options={SI_NO}
                  value={val(`enf_${l}`)}
                  onChange={set(`enf_${l}`)}
                />
              ))}
              {i === 2 && (
                <>
                  <div className="flex items-center gap-2 border-b border-border/60 py-1.5">
                    <span className="text-sm text-foreground">{OTRA_LABEL}</span>
                    <Texto value={val("otra")} onChange={(e) => set("otra")(e.target.value)} />
                  </div>
                  <FilaOpciones
                    label={PUEDE_SER_RECOSTADO}
                    name="recostado"
                    options={SI_NO}
                    value={val("recostado")}
                    onChange={set("recostado")}
                  />
                </>
              )}
            </div>
          ))}
        </div>
      </Seccion>

      <Seccion titulo="Observaciones">
        <AreaTexto
          rows={4}
          value={val("observaciones")}
          onChange={(e) => set("observaciones")(e.target.value)}
        />
      </Seccion>

      <div className="grid gap-8 pt-8 md:grid-cols-2 print:break-inside-avoid">
        <div className="text-center">
          <div className="mx-auto mb-2 border-t border-foreground" />
          <p className="text-xs text-foreground">{CONSULTORIO.firmaPaciente}</p>
        </div>
        <div className="text-center">
          <div className="mx-auto mb-2 border-t border-foreground" />
          <p className="text-xs font-semibold text-foreground">{CONSULTORIO.firmaDoctor}</p>
          <p className="text-xs text-muted-foreground">{CONSULTORIO.firmaDoctorCed}</p>
        </div>
      </div>
    </div>
  );
}
