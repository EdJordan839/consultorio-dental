import { useEffect, useState } from "react";

function formatear(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(
    d.getMinutes(),
  )} h`;
}

/** Fecha y hora del dispositivo, actualizada cada minuto. */
export function RelojDispositivo({ className = "" }: { className?: string }) {
  const [ahora, setAhora] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setAhora(formatear(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  if (!ahora) return null;

  return (
    <p suppressHydrationWarning className={`text-xs text-muted-foreground ${className}`}>
      Fecha y hora:{" "}
      <span suppressHydrationWarning className="font-medium text-foreground">
        {ahora}
      </span>
    </p>
  );
}
