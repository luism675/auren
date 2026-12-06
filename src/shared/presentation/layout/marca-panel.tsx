/* eslint-disable @next/next/no-img-element */
import { ShieldCheck } from "lucide-react";

export interface MarcaEmpresaPanel {
  nombre: string;
  logoRuta: string | null;
}

/** Muestra el logotipo e identidad de la empresa configurada en el panel. */
export function MarcaPanel({
  marca,
  compacta = false,
}: {
  marca?: MarcaEmpresaPanel | null;
  compacta?: boolean;
}) {
  const nombre = marca?.nombre?.trim() || "Auren Control";
  const logoRuta = marca?.logoRuta?.trim() || null;

  return (
    <>
      <span
        className={
          compacta
            ? "flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary text-primary-foreground"
            : "flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary text-primary-foreground"
        }
      >
        {logoRuta ? (
          <img
            src={logoRuta}
            alt={nombre}
            className="h-full w-full object-contain bg-white p-0.5"
          />
        ) : (
          <ShieldCheck className={compacta ? "h-4 w-4" : "h-5 w-5"} />
        )}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold tracking-[-0.01em]">{nombre}</p>
        {!compacta ? (
          <p className="truncate text-xs text-muted-foreground">Panel operativo</p>
        ) : null}
      </div>
    </>
  );
}
