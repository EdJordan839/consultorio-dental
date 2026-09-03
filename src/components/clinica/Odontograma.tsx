import { useEffect, useRef, useState } from "react";
import odontoAsset from "@/assets/odontograma.jpeg.asset.json";
import {
  DIENTES_INFERIORES,
  DIENTES_SUPERIORES,
  NOMENCLATURA,
  NOMENCLATURA_OPCIONES,
} from "@/data/exploracion";
import {
  Pencil,
  Slash,
  X,
  Circle,
  Square,
  Triangle,
  Plus,
  ArrowRight,
  Equal,
  Eraser,
  Undo2,
  Trash2,
  Minus,
  Dot,
} from "lucide-react";

const COLORES = [
  { nombre: "Rojo (Por realizar)", valor: "#dc2626" },
  { nombre: "Azul (Existente)", valor: "#2563eb" },
  { nombre: "Verde", valor: "#16a34a" },
  { nombre: "Amarillo", valor: "#eab308" },
  { nombre: "Naranja", valor: "#ea580c" },
  { nombre: "Morado", valor: "#7c3aed" },
  { nombre: "Negro", valor: "#111111" },
];

export type TipoHerramienta =
  | "pincel"
  | "linea"
  | "diagonal"
  | "diagonal_inversa"
  | "cruz_x"
  | "circulo"
  | "circulo_relleno"
  | "triangulo"
  | "cruz_mas"
  | "cuadrado"
  | "doble_linea"
  | "flecha";

interface SimboloConfig {
  id: TipoHerramienta;
  nombre: string;
  descripcion: string;
  icono: React.ReactNode;
}

const HERRAMIENTAS_SIMBOLOS: SimboloConfig[] = [
  {
    id: "diagonal",
    nombre: "Diagonal ( / )",
    descripcion: "Indicación de extracción / Desgaste",
    icono: <Slash className="h-4 w-4" />,
  },
  {
    id: "diagonal_inversa",
    nombre: "Diagonal inv. ( \\ )",
    descripcion: "Sellador / Restauración parcial",
    icono: <Slash className="h-4 w-4 -scale-x-100 transform" />,
  },
  {
    id: "cruz_x",
    nombre: "Cruz ( X )",
    descripcion: "Extracción realizada / Diente ausente",
    icono: <X className="h-4 w-4" />,
  },
  {
    id: "circulo",
    nombre: "Círculo ( ○ )",
    descripcion: "Corona / Obturación / Cavidad",
    icono: <Circle className="h-4 w-4" />,
  },
  {
    id: "circulo_relleno",
    nombre: "Punto ( ● )",
    descripcion: "Caries oclusal / Punto específico",
    icono: <Dot className="h-4 w-4" />,
  },
  {
    id: "triangulo",
    nombre: "Triángulo ( △ )",
    descripcion: "Diente retenido / Impactado / Erupción",
    icono: <Triangle className="h-4 w-4" />,
  },
  {
    id: "cruz_mas",
    nombre: "Endodoncia ( + )",
    descripcion: "Tratamiento de conducto / Endodoncia",
    icono: <Plus className="h-4 w-4" />,
  },
  {
    id: "cuadrado",
    nombre: "Cuadrado ( ▢ )",
    descripcion: "Incrustación / Prótesis fija",
    icono: <Square className="h-4 w-4" />,
  },
  {
    id: "doble_linea",
    nombre: "Doble línea ( = )",
    descripcion: "Prótesis fija / Ferulización",
    icono: <Equal className="h-4 w-4" />,
  },
  {
    id: "flecha",
    nombre: "Flecha ( ➔ )",
    descripcion: "Migración / Versión / Erupción",
    icono: <ArrowRight className="h-4 w-4" />,
  },
];

interface OdontogramaProps {
  onSincronizarDiagnostico?: (estadoDientes: Record<string, string>) => void;
  onSincronizarTratamientos?: (estadoDientes: Record<string, string>) => void;
  onActualizarTratamiento?: (info: {
    dientes: string[];
    codigo: string;
    descripcion: string;
    accion: "aplicar" | "cambio_individual";
  }) => void;
}

export function Odontograma({
  onSincronizarDiagnostico,
  onSincronizarTratamientos,
  onActualizarTratamiento,
}: OdontogramaProps = {}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [herramienta, setHerramienta] = useState<TipoHerramienta>("diagonal");
  const [color, setColor] = useState<string>("#dc2626");
  const [grosor, setGrosor] = useState(5);
  const [tamanoSimbolo, setTamanoSimbolo] = useState(24);
  const [borrador, setBorrador] = useState(false);
  const [superior, setSuperior] = useState<Record<string, string>>({});
  const [inferior, setInferior] = useState<Record<string, string>>({});
  const [historial, setHistorial] = useState<ImageData[]>([]);

  // Selección múltiple y aplicación masiva
  const [dientesSeleccionados, setDientesSeleccionados] = useState<string[]>([]);
  const [modoSeleccion, setModoSeleccion] = useState<"todos" | "superior" | "inferior" | "libre">(
    "libre",
  );
  const [valorMasivo, setValorMasivo] = useState<string>("C");
  const [pasarAPlanAuto, setPasarAPlanAuto] = useState<boolean>(true);

  const dibujando = useRef(false);
  const puntoInicio = useRef<{ x: number; y: number } | null>(null);
  const snapshotRef = useRef<ImageData | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 1340;
    canvas.height = 1006;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      setHistorial([ctx.getImageData(0, 0, canvas.width, canvas.height)]);
    }
  }, []);

  const guardarSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistorial((prev) => [...prev.slice(-20), data]);
  };

  const deshacer = () => {
    const canvas = canvasRef.current;
    if (!canvas || historial.length <= 1) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const nuevoHistorial = [...historial];
    nuevoHistorial.pop(); // Quitar estado actual
    const anterior = nuevoHistorial[nuevoHistorial.length - 1];
    if (anterior) {
      ctx.putImageData(anterior, 0, 0);
      setHistorial(nuevoHistorial);
    }
  };

  const punto = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  };

  // Dibuja una forma o símbolo específico en las coordenadas dadas
  const dibujarSimbolo = (
    ctx: CanvasRenderingContext2D,
    tipo: TipoHerramienta,
    x: number,
    y: number,
    tam: number,
    colorTrazo: string,
    grosorTrazo: number,
  ) => {
    ctx.save();
    ctx.strokeStyle = colorTrazo;
    ctx.fillStyle = colorTrazo;
    ctx.lineWidth = grosorTrazo;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const r = tam;

    ctx.beginPath();
    switch (tipo) {
      case "diagonal":
        // Línea diagonal /
        ctx.moveTo(x - r, y + r);
        ctx.lineTo(x + r, y - r);
        ctx.stroke();
        break;

      case "diagonal_inversa":
        // Línea diagonal inversa \
        ctx.moveTo(x - r, y - r);
        ctx.lineTo(x + r, y + r);
        ctx.stroke();
        break;

      case "cruz_x":
        // Cruz X
        ctx.moveTo(x - r, y - r);
        ctx.lineTo(x + r, y + r);
        ctx.moveTo(x + r, y - r);
        ctx.lineTo(x - r, y + r);
        ctx.stroke();
        break;

      case "circulo":
        // Círculo hueco ○
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
        break;

      case "circulo_relleno":
        // Punto o círculo relleno ●
        ctx.arc(x, y, r * 0.75, 0, Math.PI * 2);
        ctx.fill();
        break;

      case "triangulo":
        // Triángulo △
        ctx.moveTo(x, y - r * 1.2);
        ctx.lineTo(x + r, y + r * 0.8);
        ctx.lineTo(x - r, y + r * 0.8);
        ctx.closePath();
        ctx.stroke();
        break;

      case "cruz_mas":
        // Cruz griega + (Endodoncia)
        ctx.moveTo(x, y - r * 1.2);
        ctx.lineTo(x, y + r * 1.2);
        ctx.moveTo(x - r, y);
        ctx.lineTo(x + r, y);
        ctx.stroke();
        break;

      case "cuadrado":
        // Cuadrado ▢
        ctx.strokeRect(x - r, y - r, r * 2, r * 2);
        break;

      case "doble_linea":
        // Doble línea =
        ctx.moveTo(x - r * 1.2, y - r * 0.4);
        ctx.lineTo(x + r * 1.2, y - r * 0.4);
        ctx.moveTo(x - r * 1.2, y + r * 0.4);
        ctx.lineTo(x + r * 1.2, y + r * 0.4);
        ctx.stroke();
        break;

      case "flecha":
        // Flecha ➔
        ctx.moveTo(x - r * 1.2, y);
        ctx.lineTo(x + r * 1.2, y);
        ctx.lineTo(x + r * 0.5, y - r * 0.6);
        ctx.moveTo(x + r * 1.2, y);
        ctx.lineTo(x + r * 0.5, y + r * 0.6);
        ctx.stroke();
        break;

      default:
        break;
    }
    ctx.restore();
  };

  const inicio = (e: React.PointerEvent<HTMLCanvasElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignorar si el navegador no permite captura directa de puntero
    }
    dibujando.current = true;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const p = punto(e);
    puntoInicio.current = p;

    if (borrador) {
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      return;
    }

    if (herramienta === "pincel") {
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    } else if (herramienta === "linea") {
      snapshotRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
    }
  };

  const mover = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dibujando.current) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const p = punto(e);

    if (borrador) {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = grosor * 5;
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      return;
    }

    ctx.globalCompositeOperation = "source-over";

    if (herramienta === "pincel") {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = grosor;
      ctx.strokeStyle = color;
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    } else if (herramienta === "linea" && snapshotRef.current && puntoInicio.current) {
      ctx.putImageData(snapshotRef.current, 0, 0);
      ctx.beginPath();
      ctx.lineCap = "round";
      ctx.lineWidth = grosor;
      ctx.strokeStyle = color;
      ctx.moveTo(puntoInicio.current.x, puntoInicio.current.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
  };

  const fin = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dibujando.current) return;
    dibujando.current = false;
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignorar
    }
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const p = punto(e);

    if (!borrador && herramienta !== "pincel" && herramienta !== "linea") {
      // Estampar el símbolo en la posición del click/tap
      ctx.globalCompositeOperation = "source-over";
      dibujarSimbolo(ctx, herramienta, p.x, p.y, tamanoSimbolo, color, grosor);
    }

    snapshotRef.current = null;
    puntoInicio.current = null;
    guardarSnapshot();
  };

  const limpiar = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    guardarSnapshot();
  };

  const toggleSeleccionDiente = (diente: string) => {
    setModoSeleccion("libre");
    setDientesSeleccionados((prev) =>
      prev.includes(diente) ? prev.filter((d) => d !== diente) : [...prev, diente],
    );
  };

  const seleccionarTodos = () => {
    const todos = [...DIENTES_SUPERIORES, ...DIENTES_INFERIORES];
    const todosSeleccionados =
      dientesSeleccionados.length === todos.length &&
      todos.every((d) => dientesSeleccionados.includes(d));

    if (todosSeleccionados) {
      setDientesSeleccionados([]);
      setModoSeleccion("libre");
    } else {
      setDientesSeleccionados(todos);
      setModoSeleccion("todos");
    }
  };

  const seleccionarArcadaSuperior = () => {
    const todosSup =
      dientesSeleccionados.length === DIENTES_SUPERIORES.length &&
      DIENTES_SUPERIORES.every((d) => dientesSeleccionados.includes(d));
    if (todosSup) {
      setDientesSeleccionados([]);
      setModoSeleccion("libre");
    } else {
      setDientesSeleccionados(DIENTES_SUPERIORES);
      setModoSeleccion("superior");
    }
  };

  const seleccionarArcadaInferior = () => {
    const todosInf =
      dientesSeleccionados.length === DIENTES_INFERIORES.length &&
      DIENTES_INFERIORES.every((d) => dientesSeleccionados.includes(d));
    if (todosInf) {
      setDientesSeleccionados([]);
      setModoSeleccion("libre");
    } else {
      setDientesSeleccionados(DIENTES_INFERIORES);
      setModoSeleccion("inferior");
    }
  };

  const seleccionLibre = () => {
    setModoSeleccion("libre");
  };

  const deseleccionarTodos = () => {
    setDientesSeleccionados([]);
    setModoSeleccion("libre");
  };

  const aplicarValorMasivo = (valor: string = valorMasivo) => {
    if (dientesSeleccionados.length === 0) return;

    const seleccionActual = [...dientesSeleccionados];
    const nuevoSuperior = { ...superior };
    const nuevoInferior = { ...inferior };

    seleccionActual.forEach((diente) => {
      if (DIENTES_SUPERIORES.includes(diente)) {
        nuevoSuperior[diente] = valor;
      } else if (DIENTES_INFERIORES.includes(diente)) {
        nuevoInferior[diente] = valor;
      }
    });

    setSuperior(nuevoSuperior);
    setInferior(nuevoInferior);

    // Limpiar selección automáticamente al aplicar para que no queden pegados los dientes seleccionados
    setDientesSeleccionados([]);
    setModoSeleccion("libre");

    if (pasarAPlanAuto) {
      const estadoCompleto = { ...nuevoSuperior, ...nuevoInferior };
      if (onSincronizarDiagnostico) {
        onSincronizarDiagnostico(estadoCompleto);
      }
      if (onSincronizarTratamientos) {
        onSincronizarTratamientos(estadoCompleto);
      }
      if (valor && onActualizarTratamiento) {
        const opcion = NOMENCLATURA_OPCIONES.find((o) => o.codigo === valor);
        const desc = opcion ? opcion.etiqueta : valor;
        onActualizarTratamiento({
          dientes: [...seleccionActual].sort((a, b) => Number(a) - Number(b)),
          codigo: valor,
          descripcion: desc,
          accion: "aplicar",
        });
      }
    }
  };

  const cambioIndividual = (
    diente: string,
    nuevoValor: string,
    valoresActuales: Record<string, string>,
    setValores: (v: Record<string, string>) => void,
    esSuperior: boolean,
  ) => {
    const nuevosValores = { ...valoresActuales, [diente]: nuevoValor };
    setValores(nuevosValores);

    if (pasarAPlanAuto) {
      const estadoCompleto = esSuperior
        ? { ...inferior, ...nuevosValores }
        : { ...superior, ...nuevosValores };

      if (onSincronizarDiagnostico) {
        onSincronizarDiagnostico(estadoCompleto);
      }
      if (onSincronizarTratamientos) {
        onSincronizarTratamientos(estadoCompleto);
      }
      if (nuevoValor && onActualizarTratamiento) {
        const opcion = NOMENCLATURA_OPCIONES.find((o) => o.codigo === nuevoValor);
        const desc = opcion ? opcion.etiqueta : nuevoValor;
        onActualizarTratamiento({
          dientes: [diente],
          codigo: nuevoValor,
          descripcion: desc,
          accion: "cambio_individual",
        });
      }
    }
  };

  const fila = (
    dientes: string[],
    valores: Record<string, string>,
    setValores: (v: Record<string, string>) => void,
    esSuperior: boolean,
  ) => (
    <div
      className="grid grid-cols-16 gap-1 print:gap-0.5"
      style={{ gridTemplateColumns: "repeat(16, minmax(0,1fr))" }}
    >
      {dientes.map((d) => {
        const estaSeleccionado = dientesSeleccionados.includes(d);
        const tieneValor = Boolean(valores[d]);
        return (
          <div
            key={d}
            className={`flex flex-col items-center gap-0.5 rounded p-0.5 transition-colors print:p-0 print:gap-0 ${
              estaSeleccionado
                ? "bg-primary/15 ring-1 ring-primary print:bg-transparent print:ring-0"
                : ""
            }`}
          >
            {esSuperior ? (
              <>
                <button
                  type="button"
                  onClick={() => toggleSeleccionDiente(d)}
                  title={`Clic para seleccionar diente ${d}`}
                  className={`w-full rounded border px-0.5 py-1 text-xs font-bold transition-all print:border-none print:bg-transparent print:p-0 print:text-[9pt] print:font-black print:leading-none print:shadow-none ${
                    estaSeleccionado
                      ? "border-primary bg-primary text-primary-foreground shadow-sm ring-1 ring-primary"
                      : "border-border/80 bg-background text-foreground hover:border-primary/50 hover:bg-accent shadow-[0_1px_1px_rgba(0,0,0,0.03)]"
                  }`}
                >
                  {d}
                </button>
                <select
                  value={valores[d] ?? ""}
                  onChange={(e) =>
                    cambioIndividual(d, e.target.value, valores, setValores, esSuperior)
                  }
                  className={`w-full rounded border px-0.5 py-1 text-center text-xs font-semibold transition-colors print:hidden ${
                    valores[d]
                      ? "border-primary/50 bg-primary/5 text-foreground"
                      : "border-input bg-background text-foreground"
                  }`}
                >
                  <option value=""></option>
                  {NOMENCLATURA_OPCIONES.map((o) => (
                    <option key={o.codigo} value={o.codigo}>
                      {o.codigo}
                    </option>
                  ))}
                </select>
                <div
                  className={`hidden w-full text-center text-[9pt] font-black border-b border-black print:block print:leading-none print:py-0.5 ${
                    tieneValor ? "text-black" : "text-black/60"
                  }`}
                >
                  {valores[d] || "-"}
                </div>
              </>
            ) : (
              <>
                <div
                  className={`hidden w-full text-center text-[9pt] font-black border-t border-black print:block print:leading-none print:py-0.5 ${
                    tieneValor ? "text-black" : "text-black/60"
                  }`}
                >
                  {valores[d] || "-"}
                </div>
                <select
                  value={valores[d] ?? ""}
                  onChange={(e) =>
                    cambioIndividual(d, e.target.value, valores, setValores, esSuperior)
                  }
                  className={`w-full rounded border px-0.5 py-1 text-center text-xs font-semibold transition-colors print:hidden ${
                    valores[d]
                      ? "border-primary/50 bg-primary/5 text-foreground"
                      : "border-input bg-background text-foreground"
                  }`}
                >
                  <option value=""></option>
                  {NOMENCLATURA_OPCIONES.map((o) => (
                    <option key={o.codigo} value={o.codigo}>
                      {o.codigo}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => toggleSeleccionDiente(d)}
                  title={`Clic para seleccionar diente ${d}`}
                  className={`w-full rounded border px-0.5 py-1 text-xs font-bold transition-all print:border-none print:bg-transparent print:p-0 print:text-[9pt] print:font-black print:leading-none print:shadow-none ${
                    estaSeleccionado
                      ? "border-primary bg-primary text-primary-foreground shadow-sm ring-1 ring-primary"
                      : "border-border/80 bg-background text-foreground hover:border-primary/50 hover:bg-accent shadow-[0_1px_1px_rgba(0,0,0,0.03)]"
                  }`}
                >
                  {d}
                </button>
              </>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-3 print:space-y-0.5">
      {/* Barra de herramientas odontológicas */}
      <div className="space-y-2.5 rounded-lg border border-border bg-secondary/40 p-3 print:hidden">
        {/* Selector de modo y símbolos */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-foreground">Símbolos y marcas:</span>

          <div className="flex flex-wrap items-center gap-1">
            {HERRAMIENTAS_SIMBOLOS.map((simbolo) => {
              const activo = !borrador && herramienta === simbolo.id;
              return (
                <button
                  key={simbolo.id}
                  type="button"
                  title={`${simbolo.nombre} - ${simbolo.descripcion}`}
                  onClick={() => {
                    setHerramienta(simbolo.id);
                    setBorrador(false);
                  }}
                  className={`flex h-8 w-8 items-center justify-center rounded-md text-xs font-medium transition-all ${
                    activo
                      ? "bg-primary text-primary-foreground shadow-sm ring-1 ring-primary"
                      : "bg-background text-foreground hover:bg-accent hover:text-accent-foreground border border-border"
                  }`}
                >
                  {simbolo.icono}
                </button>
              );
            })}
          </div>

          <div className="h-4 w-px bg-border hidden sm:block" />

          {/* Herramientas de dibujo libre y línea */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              title="Lápiz / Trazo libre"
              onClick={() => {
                setHerramienta("pincel");
                setBorrador(false);
              }}
              className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium ${
                !borrador && herramienta === "pincel"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-background text-foreground hover:bg-accent border border-border"
              }`}
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Trazo libre</span>
            </button>

            <button
              type="button"
              title="Línea recta"
              onClick={() => {
                setHerramienta("linea");
                setBorrador(false);
              }}
              className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium ${
                !borrador && herramienta === "linea"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-background text-foreground hover:bg-accent border border-border"
              }`}
            >
              <Minus className="h-3.5 w-3.5" />
              <span>Línea recta</span>
            </button>

            <button
              type="button"
              title="Borrador"
              onClick={() => setBorrador((b) => !b)}
              className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium ${
                borrador
                  ? "bg-destructive text-destructive-foreground shadow-sm"
                  : "bg-background text-foreground hover:bg-accent border border-border"
              }`}
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>Borrador</span>
            </button>
          </div>
        </div>

        {/* Selector de color, tamaño y acciones */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-2">
          {/* Paleta de colores */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-medium">Color:</span>
            <div className="flex items-center gap-1.5">
              {COLORES.map((c) => (
                <button
                  key={c.valor}
                  type="button"
                  title={c.nombre}
                  onClick={() => {
                    setColor(c.valor);
                    setBorrador(false);
                  }}
                  className={`h-6 w-6 rounded-full border-2 transition-transform hover:scale-110 ${
                    color === c.valor && !borrador
                      ? "border-foreground ring-2 ring-primary/40 scale-105"
                      : "border-border/60"
                  }`}
                  style={{ backgroundColor: c.valor }}
                />
              ))}
            </div>
          </div>

          {/* Ajustes de tamaño y grosor */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            {!borrador && herramienta !== "pincel" && herramienta !== "linea" && (
              <label className="flex items-center gap-1.5">
                <span>Tamaño símbolo:</span>
                <input
                  type="range"
                  min={12}
                  max={45}
                  value={tamanoSimbolo}
                  onChange={(e) => setTamanoSimbolo(Number(e.target.value))}
                  className="h-1.5 w-20 cursor-pointer accent-primary"
                />
                <span className="w-5 text-foreground font-mono">{tamanoSimbolo}</span>
              </label>
            )}

            <label className="flex items-center gap-1.5">
              <span>Grosor de trazo:</span>
              <input
                type="range"
                min={2}
                max={12}
                value={grosor}
                onChange={(e) => setGrosor(Number(e.target.value))}
                className="h-1.5 w-20 cursor-pointer accent-primary"
              />
              <span className="w-4 text-foreground font-mono">{grosor}</span>
            </label>
          </div>

          {/* Deshacer y Limpiar */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              title="Deshacer última marca"
              onClick={deshacer}
              disabled={historial.length <= 1}
              className="flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs text-foreground hover:bg-accent disabled:opacity-40 disabled:pointer-events-none"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>Deshacer</span>
            </button>

            <button
              type="button"
              title="Limpiar todo el odontograma"
              onClick={limpiar}
              className="flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs text-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Limpiar todo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Barra de acción masiva / múltiple selección de dientes */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-primary/20 bg-primary/5 p-2.5 text-xs print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-foreground">
            Aplicación múltiple a varios dientes:
          </span>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">
            {dientesSeleccionados.length}{" "}
            {dientesSeleccionados.length === 1 ? "diente seleccionado" : "dientes seleccionados"}
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={seleccionarTodos}
              className={`rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                modoSeleccion === "todos" && dientesSeleccionados.length === 32
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-accent"
              }`}
            >
              Todos (32)
            </button>
            <button
              type="button"
              onClick={seleccionarArcadaSuperior}
              className={`rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                modoSeleccion === "superior" &&
                dientesSeleccionados.length === 16 &&
                DIENTES_SUPERIORES.every((d) => dientesSeleccionados.includes(d))
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-accent"
              }`}
            >
              Arcada superior
            </button>
            <button
              type="button"
              onClick={seleccionarArcadaInferior}
              className={`rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                modoSeleccion === "inferior" &&
                dientesSeleccionados.length === 16 &&
                DIENTES_INFERIORES.every((d) => dientesSeleccionados.includes(d))
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-accent"
              }`}
            >
              Arcada inferior
            </button>
            <button
              type="button"
              onClick={seleccionLibre}
              title="Selecciona o deselecciona manualmente haciendo clic en los números de los dientes"
              className={`rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                modoSeleccion === "libre"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-accent"
              }`}
            >
              Selección libre
            </button>
            {dientesSeleccionados.length > 0 && (
              <button
                type="button"
                onClick={deseleccionarTodos}
                className="rounded border border-border bg-background px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground"
              >
                Limpiar selección
              </button>
            )}
          </div>
        </div>

        {/* Selector de condición masiva */}
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">Valor a aplicar:</span>
          <select
            value={valorMasivo}
            onChange={(e) => {
              setValorMasivo(e.target.value);
              // Al cambiar el valor a aplicar, limpiar selección para que no queden seleccionados los dientes anteriores
              setDientesSeleccionados([]);
              setModoSeleccion("libre");
            }}
            className="rounded border border-input bg-background px-2 py-1 text-xs font-semibold text-foreground"
          >
            {NOMENCLATURA_OPCIONES.map((o) => (
              <option key={o.codigo} value={o.codigo}>
                {o.etiqueta}
              </option>
            ))}
            <option value="">Vacío (Borrar)</option>
          </select>
          <button
            type="button"
            onClick={() => aplicarValorMasivo()}
            disabled={dientesSeleccionados.length === 0}
            className="rounded bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-40 disabled:pointer-events-none"
          >
            Aplicar a seleccionados
            {dientesSeleccionados.length > 0 ? ` (${dientesSeleccionados.length})` : ""}
          </button>
        </div>

        {/* Checkbox para sincronizar automáticamente a Diagnóstico */}
        <div className="flex w-full items-center justify-end gap-1.5 border-t border-primary/10 pt-1.5 text-[11px] text-muted-foreground">
          <label className="flex cursor-pointer items-center gap-1.5 hover:text-foreground">
            <input
              type="checkbox"
              checked={pasarAPlanAuto}
              onChange={(e) => {
                const activo = e.target.checked;
                setPasarAPlanAuto(activo);
                if (activo) {
                  const estado = { ...superior, ...inferior };
                  if (onSincronizarDiagnostico) onSincronizarDiagnostico(estado);
                  if (onSincronizarTratamientos) onSincronizarTratamientos(estado);
                }
              }}
              className="h-3.5 w-3.5 rounded border-primary accent-primary"
            />
            <span>
              Transferir automáticamente los hallazgos del odontograma a{" "}
              <strong className="font-semibold text-foreground">Diagnóstico</strong>
            </span>
          </label>
        </div>
      </div>

      {fila(DIENTES_SUPERIORES, superior, setSuperior, true)}

      <div className="relative w-full overflow-hidden rounded-md border border-border bg-white print:rounded-none print:border-black">
        <img
          src={odontoAsset.url}
          alt="Odontograma: arcadas superior e inferior con numeración dental"
          className="block w-full select-none"
          draggable={false}
          referrerPolicy="no-referrer"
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

      {fila(DIENTES_INFERIORES, inferior, setInferior, false)}

      {/* Convenciones y nomenclatura */}
      <div className="rounded-md border border-border/70 bg-card p-2.5 print:rounded-none print:border-black print:p-1 print:bg-transparent">
        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground print:text-[7pt] print:leading-tight print:text-black print:gap-x-2.5">
          <span className="font-semibold text-foreground print:text-black">
            Nomenclatura clínica:
          </span>
          {NOMENCLATURA.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
