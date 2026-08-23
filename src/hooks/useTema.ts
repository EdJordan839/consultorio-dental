import { useCallback, useEffect, useState } from "react";

type Tema = "light" | "dark";
const CLAVE = "tema-consultorio";

/** Modo día/noche: recuerda la preferencia y arranca según el dispositivo. */
export function useTema() {
  const [tema, setTema] = useState<Tema>("light");
  const [montado, setMontado] = useState(false);

  useEffect(() => {
    const guardado = localStorage.getItem(CLAVE) as Tema | null;
    const inicial: Tema =
      guardado === "light" || guardado === "dark"
        ? guardado
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    setTema(inicial);
    setMontado(true);
  }, []);

  useEffect(() => {
    if (!montado) return;
    document.documentElement.classList.toggle("dark", tema === "dark");
    document.documentElement.style.colorScheme = tema;
    localStorage.setItem(CLAVE, tema);
  }, [tema, montado]);

  const alternar = useCallback(
    () => setTema((t) => (t === "dark" ? "light" : "dark")),
    [],
  );

  return { tema, alternar, montado };
}
