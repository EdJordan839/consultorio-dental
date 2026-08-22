import { useEffect, useRef, useState } from "react";
import odontoAsset from "@/assets/odontograma.jpeg.asset.json";
import {
  DIENTES_INFERIORES,
  DIENTES_SUPERIORES,
  NOMENCLATURA,
  NOMENCLATURA_OPCIONES,
} from "@/data/exploracion";

const COLORES = [
  { nombre: "Rojo", valor: "#dc2626" },
  { nombre: "Azul", valor: "#2563eb" },
  { nombre: "Verde", valor: "#16a34a" },
  { nombre: "Amarillo", valor: "#eab308" },
  { nombre: "Naranja", valor: "#ea580c" },
  { nombre: "Morado", valor: "#7c3aed" },
  { nombre: "Negro", valor: "#111111" },
];

export function Odontograma() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [color, setColor] = useState<string>("#dc2626");
  const [grosor, setGrosor] = useState(6);
  const [borrador, setBorrador] = useState(false);
  const dibujando = useRef(false);
  const [superior, setSuperior] = useState<Record<string, string>>({});
  const [inferior, setInferior] = useState<Record<string, string>>({});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 1340;
    canvas.height = 1006;
  }, []);

  const punto = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  };

  const inicio = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dibujando.current = true;
    const ctx = canvasRef.current!.getContext("2d")!;
    const p = punto(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };

  const mover = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dibujando.current) return;
    const ctx = canvasRef.current!.getContext("2d")!;
    const p = punto(e);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = borrador ? grosor * 4 : grosor * 2;
    ctx.globalCompositeOperation = borrador ? "destination-out" : "source-over";
    ctx.strokeStyle = color;
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const fin = () => {
    dibujando.current = false;
  };

  const limpiar = () => {
    const canvas = canvasRef.current!;
    canvas.getContext("2d")!.clearRect(0, 0, canvas.width, canvas.height);
  };

  const fila = (
    dientes: string[],
    valores: Record<string, string>,
    setValores: (v: Record<string, string>) => void,
  ) => (
    <div className="grid grid-cols-16 gap-px" style={{ gridTemplateColumns: "repeat(16, minmax(0,1fr))" }}>
      {dientes.map((d) => (
        <div key={d} className="flex flex-col items-center gap-0.5">
          <span className="text-[10px] text-muted-foreground">{d}</span>
          <select
            value={valores[d] ?? ""}
            onChange={(e) => setValores({ ...valores, [d]: e.target.value })}
            className="w-full rounded border border-input bg-background px-0.5 py-1 text-center text-[11px] text-foreground"
          >
            <option value=""></option>
            {NOMENCLATURA_OPCIONES.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 rounded-md border border-border bg-secondary/50 p-2 print:hidden">
        <span className="text-xs font-medium text-muted-foreground">Color de marcado:</span>
        {COLORES.map((c) => (
          <button
            key={c.valor}
            type="button"
            title={c.nombre}
            onClick={() => {
              setColor(c.valor);
              setBorrador(false);
            }}
            className={`h-6 w-6 rounded-full border-2 ${
              color === c.valor && !borrador ? "border-foreground" : "border-transparent"
            }`}
            style={{ backgroundColor: c.valor }}
          />
        ))}
        <button
          type="button"
          onClick={() => setBorrador((b) => !b)}
          className={`rounded-md border border-border px-2 py-1 text-xs ${
            borrador ? "bg-primary text-primary-foreground" : "bg-background text-foreground"
          }`}
        >
          Borrador
        </button>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          Grosor
          <input
            type="range"
            min={2}
            max={14}
            value={grosor}
            onChange={(e) => setGrosor(Number(e.target.value))}
          />
        </label>
        <button
          type="button"
          onClick={limpiar}
          className="rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground"
        >
          Limpiar marcado
        </button>
      </div>

      {fila(DIENTES_SUPERIORES, superior, setSuperior)}

      <div className="relative w-full">
        <img
          src={odontoAsset.url}
          alt="Odontograma: arcadas superior e inferior con numeración dental"
          className="w-full select-none rounded-md border border-border"
          draggable={false}
        />
        <canvas
          ref={canvasRef}
          onPointerDown={inicio}
          onPointerMove={mover}
          onPointerUp={fin}
          onPointerLeave={fin}
          className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
        />
      </div>

      {fila(DIENTES_INFERIORES, inferior, setInferior)}

      <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-muted-foreground">
        {NOMENCLATURA.map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>
    </div>
  );
}
