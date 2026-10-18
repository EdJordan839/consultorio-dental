import { useEffect, useRef, useState } from "react";
import odontoAsset from "@/assets/odontograma.jpeg.asset.json";
import {
  DIENTES_INFERIORES,
  DIENTES_SUPERIORES,
  HALLAZGOS_INDIVIDUALES,
  NOMENCLATURA,
  NOMENCLATURA_OPCIONES,
  NOMENCLATURA_TRATAMIENTOS,
  NOMENCLATURA_TRATAMIENTOS_OPCIONES,
  TRATAMIENTOS_INDIVIDUALES,
} from "@/data/exploracion";
import {
  Hand,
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
  Layers,
  Sparkles,
  Check,
  Search,
  ChevronDown,
} from "lucide-react";

const COLORES = [
  { nombre: "Rojo (Por realizar / Caries)", valor: "#dc2626" },
  { nombre: "Azul (Existente / Terminado)", valor: "#2563eb" },
  { nombre: "Verde (Preventivo / Sano)", valor: "#16a34a" },
  { nombre: "Amarillo", valor: "#eab308" },
  { nombre: "Naranja", valor: "#ea580c" },
  { nombre: "Morado", valor: "#7c3aed" },
  { nombre: "Negro", valor: "#111111" },
];

export type TipoHerramienta =
  | "ninguno"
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
    descripcion: "Indicación de extracción / Atrición",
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
  tipo?: "diagnostico" | "tratamiento";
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
  tipo = "diagnostico",
  onSincronizarDiagnostico,
  onSincronizarTratamientos,
  onActualizarTratamiento,
}: OdontogramaProps = {}) {
  const esTratamiento = tipo === "tratamiento";
  const nomenclaturaLista = esTratamiento ? NOMENCLATURA_TRATAMIENTOS : NOMENCLATURA;
  const opcionesNomenclatura = esTratamiento
    ? NOMENCLATURA_TRATAMIENTOS_OPCIONES
    : NOMENCLATURA_OPCIONES;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // Por defecto 'ninguno' para permitir desplazarse en móviles sin rayar accidentalmente
  const [herramienta, setHerramienta] = useState<TipoHerramienta>("ninguno");
  const [color, setColor] = useState<string>(esTratamiento ? "#2563eb" : "#dc2626");
  const [grosor, setGrosor] = useState(5);
  const [tamanoSimbolo, setTamanoSimbolo] = useState(24);
  const [borrador, setBorrador] = useState(false);
  const [superior, setSuperior] = useState<Record<string, string>>({});
  const [inferior, setInferior] = useState<Record<string, string>>({});
  const [historial, setHistorial] = useState<ImageData[]>([]);

  // Selección múltiple y aplicación masiva
  const [dientesSeleccionados, setDientesSeleccionados] = useState<string[]>([]);
  const [modoSeleccion, setModoSeleccion] = useState<
    "todos" | "superior" | "inferior" | "libre" | "ninguno"
  >("ninguno");
  const [modoAplicacionMasiva, setModoAplicacionMasiva] = useState<"anadir" | "reemplazar">(
    "anadir",
  );
  const [valorMasivo, setValorMasivo] = useState<string>("");
  const [pasarAPlanAuto, setPasarAPlanAuto] = useState<boolean>(true);

  // Estados de buscadores en listas desplegables y modal
  const [filtroModal, setFiltroModal] = useState<string>("");
  const [mostrarDropdownMasivo, setMostrarDropdownMasivo] = useState<boolean>(false);
  const [filtroMasivo, setFiltroMasivo] = useState<string>("");
  const dropdownMasivoRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickAfuera = (e: MouseEvent) => {
      if (dropdownMasivoRef.current && !dropdownMasivoRef.current.contains(e.target as Node)) {
        setMostrarDropdownMasivo(false);
      }
    };
    if (mostrarDropdownMasivo) {
      document.addEventListener("mousedown", handleClickAfuera);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickAfuera);
    };
  }, [mostrarDropdownMasivo]);

  // El modo de dibujo activo solo opera si el usuario eligió conscientemente un lápiz, símbolo o borrador
  const modoDibujoActivo = borrador || herramienta !== "ninguno";

  // Modal para edición detallada de múltiples hallazgos en un diente específico
  const [dienteModal, setDienteModal] = useState<{ diente: string; esSuperior: boolean } | null>(
    null,
  );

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
    if (!modoDibujoActivo) return;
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
    if (!modoDibujoActivo || !dibujando.current) return;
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
    if (!modoDibujoActivo || !dibujando.current) return;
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

    if (
      !borrador &&
      herramienta !== "pincel" &&
      herramienta !== "linea" &&
      herramienta !== "ninguno"
    ) {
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
    setDientesSeleccionados((prev) => {
      const nuevo = prev.includes(diente) ? prev.filter((d) => d !== diente) : [...prev, diente];
      setModoSeleccion(nuevo.length > 0 ? "libre" : "ninguno");
      return nuevo;
    });
  };

  const seleccionarTodos = () => {
    const todos = [...DIENTES_SUPERIORES, ...DIENTES_INFERIORES];
    const todosSeleccionados =
      dientesSeleccionados.length === todos.length &&
      todos.every((d) => dientesSeleccionados.includes(d));

    if (todosSeleccionados) {
      setDientesSeleccionados([]);
      setModoSeleccion("ninguno");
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
      setModoSeleccion("ninguno");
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
      setModoSeleccion("ninguno");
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
    setModoSeleccion("ninguno");
  };

  const colorParaCodigo = (cod: string): string => {
    switch (cod) {
      case "C":
        return "bg-red-100 text-red-700 border-red-300";
      case "A":
        return "bg-slate-200 text-slate-800 border-slate-300";
      case "R":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "S":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "Cr":
        return "bg-amber-100 text-amber-800 border-amber-300";
      case "PU":
        return "bg-purple-100 text-purple-800 border-purple-300";
      case "Ca":
        return "bg-pink-100 text-pink-800 border-pink-300";
      case "FC":
      case "Fr":
        return "bg-rose-100 text-rose-800 border-rose-300";
      case "AG":
        return "bg-rose-200 text-rose-900 border-rose-400";
      case "Atr":
      case "Desg":
        return "bg-orange-100 text-orange-800 border-orange-300";
      case "Abf":
      case "Abr":
      case "Ero":
        return "bg-amber-100 text-amber-900 border-amber-300";
      case "Sens":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "Fis":
        return "bg-violet-100 text-violet-800 border-violet-300";
      case "Flu":
        return "bg-teal-100 text-teal-800 border-teal-300";
      case "Imp":
        return "bg-cyan-100 text-cyan-800 border-cyan-300";
      case "Ging":
        return "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300";
      case "PC":
        return "bg-red-200 text-red-900 border-red-400";
      case "PA":
        return "bg-amber-200 text-amber-900 border-amber-400";
      case "Nec":
        return "bg-zinc-800 text-zinc-100 border-zinc-900";
      case "PRev":
        return "bg-amber-100 text-amber-800 border-amber-300";
      case "PIrr":
        return "bg-rose-200 text-rose-900 border-rose-400";
      case "APcF":
      case "APsF":
        return "bg-red-200 text-red-900 border-red-400";
      case "Extr":
        return "bg-indigo-100 text-indigo-800 border-indigo-300";
      case "Mes":
      case "Dist":
        return "bg-cyan-100 text-cyan-800 border-cyan-300";
      case "Vest":
      case "Pal":
      case "Ling":
        return "bg-teal-100 text-teal-800 border-teal-300";
      case "Gir":
        return "bg-violet-100 text-violet-800 border-violet-300";
      case "Ano":
        return "bg-gray-200 text-gray-700 border-gray-400";
      case "Hipo":
        return "bg-amber-100 text-amber-900 border-amber-300";
      case "RC":
        return "bg-red-100 text-red-800 border-red-400";
      case "CrD":
        return "bg-amber-200 text-amber-900 border-amber-400";
      case "Prov":
      case "RProv":
      case "RP":
        return "bg-lime-100 text-lime-800 border-lime-300";
      case "N/P":
        return "bg-gray-200 text-gray-700 border-gray-400";
      case "Prof":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "Endo":
        return "bg-purple-100 text-purple-800 border-purple-300";
      case "REndo":
        return "bg-purple-200 text-purple-900 border-purple-400";
      case "Poste":
      case "PMC":
        return "bg-slate-200 text-slate-800 border-slate-300";
      case "PFV":
        return "bg-cyan-100 text-cyan-800 border-cyan-300";
      case "RF":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "AM":
      case "RA":
        return "bg-slate-200 text-slate-800 border-slate-300";
      case "SIV":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "RIV":
        return "bg-teal-100 text-teal-800 border-teal-300";
      case "CT":
        return "bg-amber-100 text-amber-800 border-amber-300";
      case "DS":
        return "bg-orange-100 text-orange-800 border-orange-300";
      case "Oper":
        return "bg-rose-100 text-rose-800 border-rose-300";
      case "AC":
        return "bg-pink-100 text-pink-800 border-pink-300";
      case "RCPE":
        return "bg-red-100 text-red-800 border-red-300";
      case "DA":
        return "bg-red-200 text-red-900 border-red-400";
      case "Recon":
        return "bg-blue-200 text-blue-900 border-blue-400";
      case "BD":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "PAC":
        return "bg-lime-100 text-lime-800 border-lime-300";
      case "PTC":
        return "bg-lime-200 text-lime-900 border-lime-400";
      case "ES":
        return "bg-rose-100 text-rose-800 border-rose-300";
      case "EC":
      case "EQ":
        return "bg-rose-200 text-rose-900 border-rose-400";
      case "CZ":
      case "PZ":
        return "bg-indigo-100 text-indigo-800 border-indigo-300";
      case "RPF":
        return "bg-stone-200 text-stone-800 border-stone-300";
      case "RPP":
        return "bg-stone-100 text-stone-700 border-stone-300";
      case "Micro":
        return "bg-violet-100 text-violet-800 border-violet-300";
      case "Blanq":
        return "bg-sky-50 text-sky-700 border-sky-300";
      case "CR":
        return "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300";
      case "IV":
        return "bg-teal-100 text-teal-800 border-teal-300";
      case "IV+C":
        return "bg-red-100 text-red-800 border-red-400";
      case "EndoF":
        return "bg-purple-200 text-purple-900 border-purple-400";
      case "Mov":
        return "bg-amber-100 text-amber-900 border-amber-300";
      case "PPR":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "PT":
        return "bg-lime-100 text-lime-800 border-lime-300";
      default:
        if (cod.includes("+C")) return "bg-red-100 text-red-800 border-red-400";
        return "bg-primary/10 text-primary border-primary/30";
    }
  };

  const combinarCodigos = (
    existente: string | undefined,
    nuevo: string,
    modo: "anadir" | "reemplazar",
  ): string => {
    if (modo === "reemplazar" || !nuevo || !existente || existente === "Sa") {
      return nuevo;
    }
    if (nuevo === "Sa") {
      return nuevo;
    }

    const actuales = existente
      .split(/[,+]/)
      .map((s) => s.trim())
      .filter((s) => s && s !== "Sa");

    const porAgregar = nuevo
      .split(/[,+]/)
      .map((s) => s.trim())
      .filter((s) => s && s !== "Sa");

    porAgregar.forEach((c) => {
      if (!actuales.includes(c)) {
        actuales.push(c);
      }
    });

    return actuales.join(", ");
  };

  const aplicarValorMasivo = (valor: string = valorMasivo) => {
    if (dientesSeleccionados.length === 0 || !valor) return;

    const valorAlineado = valor === "__borrar__" ? "" : valor;
    const seleccionActual = [...dientesSeleccionados];
    const nuevoSuperior = { ...superior };
    const nuevoInferior = { ...inferior };

    seleccionActual.forEach((diente) => {
      if (DIENTES_SUPERIORES.includes(diente)) {
        nuevoSuperior[diente] = combinarCodigos(
          nuevoSuperior[diente],
          valorAlineado,
          modoAplicacionMasiva,
        );
      } else if (DIENTES_INFERIORES.includes(diente)) {
        nuevoInferior[diente] = combinarCodigos(
          nuevoInferior[diente],
          valorAlineado,
          modoAplicacionMasiva,
        );
      }
    });

    setSuperior(nuevoSuperior);
    setInferior(nuevoInferior);

    // Limpiar selección automáticamente al aplicar para que no queden pegados los dientes seleccionados
    setDientesSeleccionados([]);
    setModoSeleccion("ninguno");

    if (pasarAPlanAuto) {
      const estadoCompleto = { ...nuevoSuperior, ...nuevoInferior };
      if (onSincronizarDiagnostico) {
        onSincronizarDiagnostico(estadoCompleto);
      }
      if (onSincronizarTratamientos) {
        onSincronizarTratamientos(estadoCompleto);
      }
      if (valor && onActualizarTratamiento) {
        const opcion = opcionesNomenclatura.find((o) => o.codigo === valor);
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
        const opcion = opcionesNomenclatura.find((o) => o.codigo === nuevoValor);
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

  const toggleCodigoEnDiente = (codigo: string) => {
    if (!dienteModal) return;
    const { diente, esSuperior } = dienteModal;
    const valoresActuales = esSuperior ? superior : inferior;
    const setValores = esSuperior ? setSuperior : setInferior;
    const valorActual = valoresActuales[diente] || "";

    let codigos = valorActual
      .split(/[,+]/)
      .map((s) => s.trim())
      .filter((s) => s && s !== "Sa");

    if (codigos.includes(codigo)) {
      codigos = codigos.filter((c) => c !== codigo);
    } else {
      codigos.push(codigo);
    }

    const nuevoValor = codigos.join(", ");
    cambioIndividual(diente, nuevoValor, valoresActuales, setValores, esSuperior);
  };

  const aplicarComboEnDiente = (codigosCombo: string[]) => {
    if (!dienteModal) return;
    const { diente, esSuperior } = dienteModal;
    const valoresActuales = esSuperior ? superior : inferior;
    const setValores = esSuperior ? setSuperior : setInferior;
    const valorActual = valoresActuales[diente] || "";

    const codigos = valorActual
      .split(/[,+]/)
      .map((s) => s.trim())
      .filter((s) => s && s !== "Sa");

    codigosCombo.forEach((c) => {
      if (!codigos.includes(c)) {
        codigos.push(c);
      }
    });

    const nuevoValor = codigos.join(", ");
    cambioIndividual(diente, nuevoValor, valoresActuales, setValores, esSuperior);
  };

  const limpiarDienteActual = () => {
    if (!dienteModal) return;
    const { diente, esSuperior } = dienteModal;
    const valoresActuales = esSuperior ? superior : inferior;
    const setValores = esSuperior ? setSuperior : setInferior;
    cambioIndividual(diente, "", valoresActuales, setValores, esSuperior);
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
        const valorDiente = valores[d] || "";
        const tieneValor = Boolean(valorDiente && valorDiente !== "Sa");
        const codigos = valorDiente
          .split(/[,+]/)
          .map((s) => s.trim())
          .filter((s) => s && s !== "Sa");

        return (
          <div
            key={d}
            className={`flex flex-col items-center gap-0.5 rounded p-0.5 transition-colors print:p-0 print:gap-0 ${
              estaSeleccionado
                ? "bg-primary/15 ring-1 ring-primary print:bg-transparent print:ring-0"
                : ""
            }`}
          >
            {/* Botón número de diente: clic para seleccionar en lote */}
            <button
              type="button"
              onClick={() => toggleSeleccionDiente(d)}
              title={`Clic para seleccionar diente ${d} para aplicación múltiple`}
              className={`w-full rounded border px-0.5 py-0.5 text-xs font-bold transition-all touch-manipulation print:border-none print:bg-transparent print:p-0 print:text-[7.5pt] print:font-black print:leading-none print:shadow-none ${
                estaSeleccionado
                  ? "border-primary bg-primary text-primary-foreground shadow-sm ring-1 ring-primary"
                  : "border-border/80 bg-background text-foreground hover:border-primary/50 hover:bg-accent shadow-[0_1px_1px_rgba(0,0,0,0.03)]"
              }`}
            >
              {d}
            </button>

            {/* Chips de hallazgos interactivos: clic abre el modal de edición múltiple */}
            <button
              type="button"
              onClick={() => setDienteModal({ diente: d, esSuperior })}
              title={`Clic para editar múltiples hallazgos en diente ${d}`}
              className={`w-full min-h-[22px] rounded border px-0.5 py-0.5 text-center text-[10px] font-bold transition-all flex flex-wrap items-center justify-center gap-0.5 print:hidden ${
                tieneValor
                  ? "border-primary/40 bg-primary/5 text-foreground hover:bg-primary/15 hover:border-primary"
                  : "border-dashed border-border/70 bg-background/50 text-muted-foreground/60 hover:border-primary/60 hover:text-primary hover:bg-accent"
              }`}
            >
              {codigos.length > 0 ? (
                codigos.map((c) => (
                  <span
                    key={c}
                    className={`inline-block px-1 py-0 rounded text-[9.5px] font-bold border leading-tight ${colorParaCodigo(
                      c,
                    )}`}
                  >
                    {c}
                  </span>
                ))
              ) : (
                <span className="text-[10px] font-normal leading-none">+</span>
              )}
            </button>

            {/* Selector rápido individual */}
            <select
              value={
                codigos.length === 0
                  ? ""
                  : codigos.length === 1
                    ? codigos[0]
                    : codigos.length === 2 && codigos.includes("A") && codigos.includes("C")
                      ? "A+C"
                      : codigos.length === 2 && codigos.includes("R") && codigos.includes("C")
                        ? "R+C"
                        : codigos.length === 2 && codigos.includes("S") && codigos.includes("C")
                          ? "S+C"
                          : codigos.length === 2 && codigos.includes("Cr") && codigos.includes("C")
                            ? "Cr+C"
                            : codigos.length === 2 &&
                                codigos.includes("IV") &&
                                codigos.includes("C")
                              ? "IV+C"
                              : valorDiente
              }
              onChange={(e) => {
                const v = e.target.value;
                if (v === "__modal__") {
                  setDienteModal({ diente: d, esSuperior });
                } else if (v === "A+C") {
                  cambioIndividual(d, "A, C", valores, setValores, esSuperior);
                } else if (v === "R+C") {
                  cambioIndividual(d, "R, C", valores, setValores, esSuperior);
                } else if (v === "S+C") {
                  cambioIndividual(d, "S, C", valores, setValores, esSuperior);
                } else if (v === "Cr+C") {
                  cambioIndividual(d, "Cr, C", valores, setValores, esSuperior);
                } else if (v === "IV+C") {
                  cambioIndividual(d, "IV, C", valores, setValores, esSuperior);
                } else {
                  cambioIndividual(d, v, valores, setValores, esSuperior);
                }
              }}
              className={`w-full rounded border px-0 py-0.5 text-center text-[10.5px] font-semibold transition-colors print:hidden ${
                tieneValor
                  ? "border-primary/50 bg-primary/5 text-foreground"
                  : "border-input bg-background text-foreground"
              }`}
            >
              <option value=""></option>
              {opcionesNomenclatura.map((o) => (
                <option key={o.codigo} value={o.codigo}>
                  {o.etiqueta}
                </option>
              ))}
              {codigos.length > 1 &&
                !["A+C", "R+C", "S+C", "Cr+C", "IV+C"].includes(valorDiente) && (
                  <option value={valorDiente}>{valorDiente}</option>
                )}
              <option value="__modal__">🔍 Buscar / Múltiples...</option>
            </select>

            {/* Impresión */}
            <div
              className={`hidden w-full text-center text-[6.2pt] font-black border-b border-black print:block print:leading-none print:py-0 ${
                tieneValor ? "text-black" : "text-black/60"
              }`}
            >
              {valorDiente || "-"}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-2 print:space-y-0.5">
      {/* Barra de herramientas odontológicas */}
      <div className="space-y-2 rounded-md border border-border bg-secondary/30 p-2 sm:p-2.5 print:hidden">
        {/* Selector de modo y símbolos */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Modo Navegar / Desplazar: activo por defecto para deslizar la pantalla sin rayar */}
          <button
            type="button"
            title="Modo Desplazar: Permite mover y deslizar la pantalla sin marcar el odontograma"
            onClick={() => {
              setHerramienta("ninguno");
              setBorrador(false);
            }}
            className={`flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold transition-all ${
              !modoDibujoActivo
                ? "bg-primary text-primary-foreground shadow-xs ring-1 ring-primary"
                : "bg-background text-muted-foreground hover:text-foreground hover:bg-accent border border-border"
            }`}
          >
            <Hand className="h-3.5 w-3.5" />
            <span>✋ Desplazar</span>
          </button>

          <div className="h-4 w-px bg-border hidden sm:block" />

          <span className="text-xs font-semibold text-foreground">Símbolos:</span>

          <div className="flex flex-wrap items-center gap-1">
            {HERRAMIENTAS_SIMBOLOS.map((simbolo) => {
              const activo = !borrador && herramienta === simbolo.id;
              return (
                <button
                  key={simbolo.id}
                  type="button"
                  title={`${simbolo.nombre} - ${simbolo.descripcion} (Clic para activar/desactivar)`}
                  onClick={() => {
                    if (activo) {
                      setHerramienta("ninguno");
                    } else {
                      setHerramienta(simbolo.id);
                      setBorrador(false);
                    }
                  }}
                  className={`flex h-7 w-7 items-center justify-center rounded text-xs font-medium transition-all ${
                    activo
                      ? "bg-primary text-primary-foreground shadow-xs ring-1 ring-primary"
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
              title="Lápiz / Trazo libre (Clic para activar/desactivar)"
              onClick={() => {
                if (!borrador && herramienta === "pincel") {
                  setHerramienta("ninguno");
                } else {
                  setHerramienta("pincel");
                  setBorrador(false);
                }
              }}
              className={`flex items-center gap-1 rounded px-2 py-1 text-xs font-medium ${
                !borrador && herramienta === "pincel"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-background text-foreground hover:bg-accent border border-border"
              }`}
            >
              <Pencil className="h-3 w-3" />
              <span>Trazo libre</span>
            </button>

            <button
              type="button"
              title="Línea recta (Clic para activar/desactivar)"
              onClick={() => {
                if (!borrador && herramienta === "linea") {
                  setHerramienta("ninguno");
                } else {
                  setHerramienta("linea");
                  setBorrador(false);
                }
              }}
              className={`flex items-center gap-1 rounded px-2 py-1 text-xs font-medium ${
                !borrador && herramienta === "linea"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-background text-foreground hover:bg-accent border border-border"
              }`}
            >
              <Minus className="h-3 w-3" />
              <span>Línea recta</span>
            </button>

            <button
              type="button"
              title="Borrador (Clic para activar/desactivar)"
              onClick={() => {
                setBorrador((b) => {
                  const nuevo = !b;
                  if (nuevo) setHerramienta("ninguno");
                  return nuevo;
                });
              }}
              className={`flex items-center gap-1 rounded px-2 py-1 text-xs font-medium ${
                borrador
                  ? "bg-destructive text-destructive-foreground shadow-xs"
                  : "bg-background text-foreground hover:bg-accent border border-border"
              }`}
            >
              <Eraser className="h-3 w-3" />
              <span>Borrador</span>
            </button>
          </div>
        </div>

        {/* Notificación sutil cuando el modo de dibujo está activo */}
        {modoDibujoActivo && (
          <div className="flex items-center justify-between gap-2 rounded bg-amber-500/10 px-2 py-1 text-xs text-amber-800 dark:text-amber-300 border border-amber-500/20 animate-in fade-in duration-100">
            <span className="font-medium">
              ✏️ Modo dibujo activo: arrastra sobre el odontograma para marcar.
            </span>
            <button
              type="button"
              onClick={() => {
                setHerramienta("ninguno");
                setBorrador(false);
              }}
              className="font-semibold underline hover:text-amber-950 dark:hover:text-amber-100 whitespace-nowrap"
            >
              Volver a ✋ Desplazar
            </button>
          </div>
        )}

        {/* Selector de color, tamaño y acciones */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-1.5">
          {/* Paleta de colores */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground font-medium">Color:</span>
            <div className="flex items-center gap-1">
              {COLORES.map((c) => (
                <button
                  key={c.valor}
                  type="button"
                  title={c.nombre}
                  onClick={() => {
                    setColor(c.valor);
                    setBorrador(false);
                  }}
                  className={`h-5 w-5 rounded-full border transition-transform hover:scale-110 ${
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
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            {!borrador && herramienta !== "pincel" && herramienta !== "linea" && (
              <label className="flex items-center gap-1">
                <span>Tamaño:</span>
                <input
                  type="range"
                  min={12}
                  max={45}
                  value={tamanoSimbolo}
                  onChange={(e) => setTamanoSimbolo(Number(e.target.value))}
                  className="h-1.5 w-16 cursor-pointer accent-primary"
                />
                <span className="w-4 text-foreground font-mono">{tamanoSimbolo}</span>
              </label>
            )}

            <label className="flex items-center gap-1">
              <span>Grosor:</span>
              <input
                type="range"
                min={2}
                max={12}
                value={grosor}
                onChange={(e) => setGrosor(Number(e.target.value))}
                className="h-1.5 w-16 cursor-pointer accent-primary"
              />
              <span className="w-3 text-foreground font-mono">{grosor}</span>
            </label>
          </div>

          {/* Deshacer y Limpiar */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              title="Deshacer última marca"
              onClick={deshacer}
              disabled={historial.length <= 1}
              className="flex items-center gap-1 rounded border border-border bg-background px-2 py-0.5 text-xs text-foreground hover:bg-accent disabled:opacity-40 disabled:pointer-events-none"
            >
              <Undo2 className="h-3 w-3" />
              <span>Deshacer</span>
            </button>

            <button
              type="button"
              title="Limpiar todos los trazos y símbolos del dibujo"
              onClick={limpiar}
              className="flex items-center gap-1 rounded border border-border bg-background px-2 py-0.5 text-xs text-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors"
            >
              <Trash2 className="h-3 w-3" />
              <span>Limpiar trazos</span>
            </button>

            <button
              type="button"
              title="Deseleccionar todos los dientes"
              onClick={deseleccionarTodos}
              className="flex items-center gap-1 rounded border border-border bg-background px-2 py-0.5 text-xs text-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors"
            >
              <Trash2 className="h-3 w-3" />
              <span>Limpiar selección</span>
            </button>
          </div>
        </div>
      </div>

      {/* Barra de acción masiva / múltiple selección de dientes */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-primary/20 bg-primary/5 p-2 text-xs print:hidden">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold text-foreground">Aplicación múltiple:</span>
          <span className="rounded-full bg-primary/10 px-1.5 py-0.5 font-medium text-primary text-[11px]">
            {dientesSeleccionados.length} sel.
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={seleccionarTodos}
              className={`rounded border px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
                modoSeleccion === "todos" && dientesSeleccionados.length === 32
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-accent"
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={seleccionarArcadaSuperior}
              className={`rounded border px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
                modoSeleccion === "superior" &&
                dientesSeleccionados.length === 16 &&
                DIENTES_SUPERIORES.every((d) => dientesSeleccionados.includes(d))
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-accent"
              }`}
            >
              Superior
            </button>
            <button
              type="button"
              onClick={seleccionarArcadaInferior}
              className={`rounded border px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
                modoSeleccion === "inferior" &&
                dientesSeleccionados.length === 16 &&
                DIENTES_INFERIORES.every((d) => dientesSeleccionados.includes(d))
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-accent"
              }`}
            >
              Inferior
            </button>
            <button
              type="button"
              onClick={seleccionLibre}
              title="Selecciona o deselecciona manualmente haciendo clic en los números de los dientes"
              className={`rounded border px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
                modoSeleccion === "libre" && dientesSeleccionados.length > 0
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-accent"
              }`}
            >
              Libre
            </button>
            {dientesSeleccionados.length > 0 && (
              <button
                type="button"
                onClick={deseleccionarTodos}
                className="rounded border border-border bg-background px-1.5 py-0.5 text-[11px] text-muted-foreground hover:text-foreground"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>

        {/* Modo de aplicación masiva: añadir o reemplazar */}
        <div className="flex items-center gap-1 rounded border border-border/80 bg-background/80 p-0.5">
          <button
            type="button"
            onClick={() => setModoAplicacionMasiva("anadir")}
            title="Añade el nuevo hallazgo sin borrar los anteriores (ej. conserva amalgama y agrega caries)"
            className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
              modoAplicacionMasiva === "anadir"
                ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            + Añadir
          </button>
          <button
            type="button"
            onClick={() => setModoAplicacionMasiva("reemplazar")}
            title="Sobrescribe cualquier hallazgo previo en los dientes seleccionados"
            className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
              modoAplicacionMasiva === "reemplazar"
                ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            = Reemplazar
          </button>
        </div>

        {/* Selector de condición masiva con buscador */}
        <div className="flex items-center gap-1.5" ref={dropdownMasivoRef}>
          <span className="text-muted-foreground text-[11px] shrink-0">Valor:</span>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setMostrarDropdownMasivo(!mostrarDropdownMasivo);
                setFiltroMasivo("");
              }}
              className={`flex h-7 items-center justify-between gap-1.5 rounded border px-2 py-0.5 text-xs font-semibold transition-all max-w-[190px] sm:max-w-[230px] truncate ${
                valorMasivo
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-input bg-background text-foreground hover:bg-muted/50"
              }`}
              title="Clic para buscar y elegir valor"
            >
              <span className="truncate">
                {valorMasivo
                  ? valorMasivo === "__borrar__"
                    ? "Vacío (Borrar)"
                    : opcionesNomenclatura.find((o) => o.codigo === valorMasivo)?.etiqueta ||
                      valorMasivo
                  : "-- Buscar o elegir valor --"}
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-60" />
            </button>

            {mostrarDropdownMasivo && (
              <div className="absolute left-0 top-full z-50 mt-1 w-64 sm:w-72 rounded-md border border-border bg-popover p-1.5 shadow-xl animate-in fade-in-50 zoom-in-95">
                <div className="relative mb-1.5">
                  <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    autoFocus
                    placeholder={
                      esTratamiento
                        ? "Buscar en plan de tratamiento..."
                        : "Buscar en diagnóstico..."
                    }
                    value={filtroMasivo}
                    onChange={(e) => setFiltroMasivo(e.target.value)}
                    className="h-7 w-full rounded border border-input bg-background pl-7 pr-6 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  {filtroMasivo && (
                    <button
                      type="button"
                      onClick={() => setFiltroMasivo("")}
                      className="absolute right-1 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <div className="max-h-52 overflow-y-auto space-y-0.5 pr-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setValorMasivo("__borrar__");
                      setMostrarDropdownMasivo(false);
                    }}
                    className={`flex w-full items-center justify-between rounded px-2 py-1 text-left text-xs font-medium transition-colors ${
                      valorMasivo === "__borrar__"
                        ? "bg-destructive/15 text-destructive font-bold"
                        : "text-destructive hover:bg-destructive/10"
                    }`}
                  >
                    <span>Vacío (Borrar)</span>
                    <span className="text-[10px]">✕</span>
                  </button>

                  {opcionesNomenclatura
                    .filter(
                      (o) =>
                        o.etiqueta.toLowerCase().includes(filtroMasivo.toLowerCase()) ||
                        o.codigo.toLowerCase().includes(filtroMasivo.toLowerCase()),
                    )
                    .map((o) => {
                      const activo = valorMasivo === o.codigo;
                      return (
                        <button
                          key={o.codigo}
                          type="button"
                          onClick={() => {
                            setValorMasivo(o.codigo);
                            setMostrarDropdownMasivo(false);
                          }}
                          className={`flex w-full items-center justify-between rounded px-2 py-1 text-left text-xs transition-colors ${
                            activo
                              ? "bg-primary text-primary-foreground font-bold"
                              : "text-foreground hover:bg-accent"
                          }`}
                        >
                          <span className="truncate mr-1">{o.etiqueta}</span>
                          <span
                            className={`shrink-0 rounded px-1 py-0.2 text-[9px] font-bold border ${colorParaCodigo(
                              o.codigo,
                            )}`}
                          >
                            {o.codigo}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => aplicarValorMasivo()}
            disabled={dientesSeleccionados.length === 0 || !valorMasivo}
            className="rounded bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-40 disabled:pointer-events-none"
          >
            Aplicar
            {dientesSeleccionados.length > 0 ? ` (${dientesSeleccionados.length})` : ""}
          </button>
        </div>

        {/* Checkbox para sincronizar automáticamente a Diagnóstico o Plan de Tratamiento */}
        <div className="flex w-full items-center justify-end gap-1.5 border-t border-primary/10 pt-1 text-[11px] text-muted-foreground">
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
              Transferir hallazgos a{" "}
              <strong className="font-semibold text-foreground">
                {esTratamiento ? "Plan de tratamiento" : "Diagnóstico"}
              </strong>
            </span>
          </label>
        </div>
      </div>

      {/* Contenedor unificado del odontograma con columnas alineadas y proporción calibrada para consulta e impresión */}
      <div className="mx-auto w-full max-w-2xl space-y-1 print:max-w-[110mm] print:space-y-0.5">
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
            className={`absolute inset-0 h-full w-full ${
              modoDibujoActivo
                ? "pointer-events-auto touch-none cursor-crosshair"
                : "pointer-events-none touch-auto cursor-default"
            }`}
          />
        </div>

        {fila(DIENTES_INFERIORES, inferior, setInferior, false)}
      </div>

      {/* Convenciones y nomenclatura */}
      <div className="rounded-md border border-border/70 bg-card p-2.5 print:rounded-none print:border-black print:p-0.5 print:bg-transparent">
        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground print:text-[5.4pt] print:leading-tight print:text-black print:gap-x-1.5 print:gap-y-0">
          <span className="font-semibold text-foreground print:text-black">
            {esTratamiento ? "Nomenclatura de tratamientos:" : "Nomenclatura clínica:"}
          </span>
          {nomenclaturaLista.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
      </div>

      {/* Modal interactivo de hallazgos y diagnósticos múltiples para un diente */}
      {dienteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => {
            setDienteModal(null);
            setFiltroModal("");
          }}
        >
          <div
            className="w-full max-w-md rounded-lg border border-border bg-background p-4 shadow-2xl space-y-3.5 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Encabezado */}
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-base">
                  {dienteModal.diente}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    Diente {dienteModal.diente} —{" "}
                    {esTratamiento ? "Tratamiento planificado" : "Hallazgos clínicos"}
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    {esTratamiento
                      ? "Marca uno o varios procedimientos a realizar en esta pieza dental"
                      : "Marca una o varias condiciones presentes en esta pieza dental"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    limpiarDienteActual();
                    setDienteModal(null);
                  }}
                  className="rounded px-2 py-1 text-xs font-semibold text-destructive hover:bg-destructive/10"
                >
                  Limpiar diente
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDienteModal(null);
                    setFiltroModal("");
                  }}
                  className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Visualización de condiciones o tratamientos actuales */}
            <div className="rounded-md border border-border/80 bg-muted/40 p-2.5">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
                {esTratamiento ? "Procedimientos registrados:" : "Condiciones registradas:"}
              </span>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 min-h-[26px]">
                {(() => {
                  const valActual = dienteModal.esSuperior
                    ? superior[dienteModal.diente] || ""
                    : inferior[dienteModal.diente] || "";
                  const cods = valActual
                    .split(/[,+]/)
                    .map((s) => s.trim())
                    .filter((s) => s && s !== "Sa");

                  if (cods.length === 0) {
                    return (
                      <span className="text-xs text-muted-foreground italic">
                        {esTratamiento
                          ? "Sin tratamientos asignados"
                          : "Sin hallazgos patológicos (Pieza sana)"}
                      </span>
                    );
                  }

                  return cods.map((c) => {
                    const cfgDiagnostico = HALLAZGOS_INDIVIDUALES.find((h) => h.codigo === c);
                    const cfgTratamiento = TRATAMIENTOS_INDIVIDUALES.find((t) => t.codigo === c);
                    const etiqueta = esTratamiento
                      ? cfgTratamiento?.etiqueta || cfgDiagnostico?.etiqueta || c
                      : cfgDiagnostico?.etiqueta || cfgTratamiento?.etiqueta || c;

                    return (
                      <span
                        key={c}
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-bold ${colorParaCodigo(
                          c,
                        )}`}
                      >
                        <span>{`${c} (${etiqueta})`}</span>
                        <button
                          type="button"
                          onClick={() => toggleCodigoEnDiente(c)}
                          title="Eliminar este elemento"
                          className="hover:opacity-75"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    );
                  });
                })()}
              </div>
            </div>

            {/* Lista de selección individual con buscador */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-foreground">
                  {esTratamiento ? "Seleccionar procedimientos:" : "Seleccionar hallazgos:"}
                </span>
                {filtroModal && (
                  <span className="text-[11px] text-muted-foreground">Filtrando resultados</span>
                )}
              </div>

              {/* Buscador dentro del modal de diente */}
              <div className="relative w-full">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={
                    esTratamiento
                      ? "Buscar procedimiento (ej. resina, endo, corona)..."
                      : "Buscar hallazgo (ej. caries, gingivitis, fractura)..."
                  }
                  value={filtroModal}
                  onChange={(e) => setFiltroModal(e.target.value)}
                  className="h-7 w-full rounded border border-input bg-background pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                {filtroModal && (
                  <button
                    type="button"
                    onClick={() => setFiltroModal("")}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
                    title="Limpiar búsqueda"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-1">
                {(esTratamiento ? TRATAMIENTOS_INDIVIDUALES : HALLAZGOS_INDIVIDUALES)
                  .filter((item) => {
                    if (!filtroModal.trim()) return true;
                    const q = filtroModal.toLowerCase().trim();
                    return (
                      item.etiqueta.toLowerCase().includes(q) ||
                      item.codigo.toLowerCase().includes(q) ||
                      item.descripcion.toLowerCase().includes(q)
                    );
                  })
                  .map((item) => {
                    const valActual = dienteModal.esSuperior
                      ? superior[dienteModal.diente] || ""
                      : inferior[dienteModal.diente] || "";
                    const cods = valActual
                      .split(/[,+]/)
                      .map((s) => s.trim())
                      .filter((s) => s && s !== "Sa");
                    const activo = cods.includes(item.codigo);

                    return (
                      <button
                        key={item.codigo}
                        type="button"
                        onClick={() => toggleCodigoEnDiente(item.codigo)}
                        className={`flex items-center justify-between rounded-md border p-2 text-left transition-all ${
                          activo
                            ? "border-primary bg-primary/10 shadow-xs"
                            : "border-border bg-background hover:bg-accent/60"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                              activo
                                ? "border-primary bg-primary text-primary-foreground font-bold"
                                : "border-muted-foreground/40 bg-background"
                            }`}
                          >
                            {activo ? "✓" : ""}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-foreground leading-tight truncate">
                              {item.etiqueta}
                            </div>
                            <div className="text-[10px] text-muted-foreground">{item.codigo}</div>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.2 text-[10px] font-bold border ${item.colorBadge}`}
                        >
                          {item.codigo}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Atajos de combinaciones frecuentes */}
            <div className="space-y-1.5 border-t border-border pt-2.5">
              <span className="text-[11px] font-semibold text-muted-foreground">
                Combinaciones frecuentes:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {esTratamiento ? (
                  <>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["RF"])}
                      className="rounded border border-blue-300 bg-blue-50 px-2 py-1 text-xs font-medium text-blue-800 hover:bg-blue-100"
                    >
                      + Resina (RF)
                    </button>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["Endo", "CZ"])}
                      className="rounded border border-purple-300 bg-purple-50 px-2 py-1 text-xs font-medium text-purple-800 hover:bg-purple-100"
                    >
                      + Endodoncia y Corona (Endo+CZ)
                    </button>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["PFV", "Recon"])}
                      className="rounded border border-cyan-300 bg-cyan-50 px-2 py-1 text-xs font-medium text-cyan-800 hover:bg-cyan-100"
                    >
                      + Poste y Reconstrucción (PFV+Recon)
                    </button>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["RCPE", "CT"])}
                      className="rounded border border-red-300 bg-red-50 px-2 py-1 text-xs font-medium text-red-800 hover:bg-red-100"
                    >
                      + Retiro caries y Curación (RCPE+CT)
                    </button>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["REndo", "PFV"])}
                      className="rounded border border-purple-300 bg-purple-50 px-2 py-1 text-xs font-medium text-purple-800 hover:bg-purple-100"
                    >
                      + Retratamiento y Poste (REndo+PFV)
                    </button>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["EQ"])}
                      className="rounded border border-rose-300 bg-rose-50 px-2 py-1 text-xs font-medium text-rose-800 hover:bg-rose-100"
                    >
                      + Extracción quirúrgica (EQ)
                    </button>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["SIV"])}
                      className="rounded border border-emerald-300 bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
                    >
                      + Sellador (SIV)
                    </button>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["PT"])}
                      className="rounded border border-lime-300 bg-lime-50 px-2 py-1 text-xs font-medium text-lime-800 hover:bg-lime-100"
                    >
                      + Prótesis transicional (PT)
                    </button>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["PPR"])}
                      className="rounded border border-blue-300 bg-blue-50 px-2 py-1 text-xs font-medium text-blue-800 hover:bg-blue-100"
                    >
                      + Prótesis parcial removible (PPR)
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["A", "C"])}
                      className="rounded border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-800 hover:bg-slate-100"
                    >
                      + Amalgama con Caries (A+C)
                    </button>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["R", "C"])}
                      className="rounded border border-blue-300 bg-blue-50 px-2 py-1 text-xs font-medium text-blue-800 hover:bg-blue-100"
                    >
                      + Resina con Caries (R+C)
                    </button>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["IV", "C"])}
                      className="rounded border border-teal-300 bg-teal-50 px-2 py-1 text-xs font-medium text-teal-800 hover:bg-teal-100"
                    >
                      + Ionómero con Caries (IV+C)
                    </button>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["S", "C"])}
                      className="rounded border border-emerald-300 bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
                    >
                      + Sellador con Caries (S+C)
                    </button>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["Cr", "C"])}
                      className="rounded border border-amber-300 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800 hover:bg-amber-100"
                    >
                      + Corona con Caries (Cr+C)
                    </button>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["Fr", "C"])}
                      className="rounded border border-rose-300 bg-rose-50 px-2 py-1 text-xs font-medium text-rose-800 hover:bg-rose-100"
                    >
                      + Fractura con Caries (Fr+C)
                    </button>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["Prov", "C"])}
                      className="rounded border border-lime-300 bg-lime-50 px-2 py-1 text-xs font-medium text-lime-800 hover:bg-lime-100"
                    >
                      + Provisional con Caries (Prov+C)
                    </button>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["Nec", "PA"])}
                      className="rounded border border-zinc-300 bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-900 hover:bg-zinc-200"
                    >
                      + Necrosis con Periapical (Nec+PA)
                    </button>
                    <button
                      type="button"
                      onClick={() => aplicarComboEnDiente(["Sens", "Atr"])}
                      className="rounded border border-orange-300 bg-orange-50 px-2 py-1 text-xs font-medium text-orange-800 hover:bg-orange-100"
                    >
                      + Sensibilidad y Atrición (Sens+Atr)
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Pie de modal */}
            <div className="flex items-center justify-between border-t border-border pt-2.5">
              <button
                type="button"
                onClick={limpiarDienteActual}
                className="rounded border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                {esTratamiento ? "Limpiar (Sin tratamiento)" : "Limpiar (Pieza sana)"}
              </button>
              <button
                type="button"
                onClick={() => setDienteModal(null)}
                className="rounded bg-primary px-4 py-1 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90"
              >
                Listo / Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
