import { useEffect } from "react";

const CLAVE = "tema-consultorio";

/**
 * Modo claro permanente: desactiva y remueve completamente el modo oscuro
 * para que la aplicación siempre mantenga el estilo clínico claro sin activarse solo.
 */
export function useTema() {
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.remove("dark");
      document.documentElement.style.colorScheme = "light";
      try {
        localStorage.removeItem(CLAVE);
        localStorage.setItem(CLAVE, "light");
      } catch {
        // Ignorar en caso de restricciones de almacenamiento
      }
    }
  }, []);

  return { tema: "light" as const, alternar: () => {}, montado: true };
}
