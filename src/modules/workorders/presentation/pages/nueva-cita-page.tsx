"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/shared/presentation/ui/button";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";
import { FormularioCita } from "../components/formulario-cita";

function ContenidoNuevaCita() {
  const searchParams = useSearchParams();
  const refuerzoDeId = searchParams.get("refuerzoDe");

  return <FormularioCita refuerzoDeId={refuerzoDeId} />;
}

function NuevaCitaFallback() {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <Skeleton className="h-56 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
      <Skeleton className="h-80 w-full rounded-2xl" />
    </div>
  );
}

export function NuevaCitaPage() {
  return (
    <div className="table-scroll w-full space-y-6 pb-6 md:h-full md:overflow-y-auto md:pr-1">
      <div className="space-y-2">
        <Link
          href="/citas"
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "-ml-3 w-fit text-muted-foreground hover:text-foreground",
          )}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Volver a citas</span>
        </Link>
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
            Nueva cita
          </h1>
          <p className="text-sm text-muted-foreground">
            Selecciona el cliente, la sede y el servicio para programar la visita.
          </p>
        </div>
      </div>

      <Suspense fallback={<NuevaCitaFallback />}>
        <ContenidoNuevaCita />
      </Suspense>
    </div>
  );
}
