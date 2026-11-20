import { AlertCircle } from "lucide-react";
import { Button } from "./button";
import { cn } from "./utils";

export interface EstadoErrorProps {
  mensaje: string;
  onReintentar?: () => void;
  className?: string;
}

export function EstadoError({ mensaje, onReintentar, className }: EstadoErrorProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-destructive/20 bg-card px-6 py-10 text-center shadow-card",
        className,
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-destructive-soft text-destructive">
        <AlertCircle className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-foreground">No pudimos cargar la información</h3>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">{mensaje}</p>
      {onReintentar ? (
        <Button variant="outline" size="sm" onClick={onReintentar} className="mt-4">
          Reintentar
        </Button>
      ) : null}
    </div>
  );
}
