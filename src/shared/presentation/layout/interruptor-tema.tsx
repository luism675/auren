"use client";

import { Moon, Sun } from "lucide-react";
import { useTema } from "@/shared/presentation/tema-provider";
import { cn } from "@/shared/presentation/ui/utils";

const ICONO = cn(
  "absolute h-3.5 w-3.5 transition-[transform,opacity] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)]",
);

export function InterruptorTema() {
  const { tema, alternarTema } = useTema();
  const oscuro = tema === "oscuro";

  return (
    <button
      type="button"
      role="switch"
      data-interruptor-tema
      aria-checked={oscuro}
      aria-label="Modo oscuro"
      title={oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      onClick={(event) => alternarTema(event.currentTarget)}
      className="group inline-flex h-10 shrink-0 cursor-pointer items-center rounded-full px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span
        className={cn(
          "flex h-7 w-12 items-center rounded-full p-0.5 transition-colors duration-250",
          oscuro ? "bg-primary" : "bg-input",
        )}
      >
        <span
          className={cn(
            "relative flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#111A16] shadow-sm",
            "transition-transform duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] group-active:scale-[0.92]",
            oscuro && "translate-x-5",
          )}
        >
          <Sun
            aria-hidden="true"
            className={cn(ICONO, oscuro ? "scale-50 -rotate-90 opacity-0" : "opacity-100")}
          />
          <Moon
            aria-hidden="true"
            className={cn(ICONO, oscuro ? "opacity-100" : "scale-50 rotate-90 opacity-0")}
          />
        </span>
      </span>
    </button>
  );
}
