"use client";

import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";

function SkeletonHead({ columnas }: { columnas: readonly string[] }) {
  return (
    <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
      <tr>
        {columnas.map((col, index) => (
          <th
            key={col}
            scope="col"
            className={
              index === columnas.length - 1
                ? "py-3 pr-5 pl-4 text-right text-xs font-medium whitespace-nowrap text-muted-foreground"
                : "px-4 py-3 text-left text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-5"
            }
          >
            {col}
          </th>
        ))}
      </tr>
    </thead>
  );
}

export function TablaPorVencerSkeleton() {
  return (
    <>
      <Card
        className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col"
        aria-hidden="true"
      >
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <SkeletonHead
              columnas={["Cliente", "Sede", "Último servicio", "Próxima visita", "Urgencia", "Acción"]}
            />
            <tbody className="divide-y divide-border">
              {[0, 1, 2, 3, 4, 5].map((row) => (
                <tr key={row}>
                  <td className="py-4 pr-4 pl-5 align-top">
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-28" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-4 w-44" />
                      <Skeleton className="h-3 w-28" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <Skeleton className="h-4 w-24" />
                  </td>
                  <td className="px-4 py-4 align-top">
                    <Skeleton shape="pill" className="h-6 w-28" />
                  </td>
                  <td className="py-4 pr-5 pl-4 text-right align-top">
                    <Skeleton className="ml-auto h-9 w-32" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="divide-y divide-border overflow-hidden md:hidden" aria-hidden="true">
        {[0, 1, 2].map((idx) => (
          <div key={idx} className="flex flex-col gap-3 px-4 py-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-28" />
              </div>
              <Skeleton shape="pill" className="h-5 w-24" />
            </div>
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
            <div className="border-t border-border pt-3">
              <Skeleton className="h-9 w-full" />
            </div>
          </div>
        ))}
      </Card>
    </>
  );
}

export function TablaValoracionesSkeleton() {
  return (
    <>
      <Card
        className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col"
        aria-hidden="true"
      >
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <SkeletonHead
              columnas={[
                "# Orden",
                "Cliente",
                "Servicio y técnico",
                "Calificación",
                "Comentario",
                "Seguimiento",
                "Acción",
              ]}
            />
            <tbody className="divide-y divide-border">
              {[0, 1, 2, 3, 4, 5].map((row) => (
                <tr key={row}>
                  <td className="py-4 pr-4 pl-5 align-top">
                    <Skeleton className="h-4 w-12" />
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton shape="pill" className="h-5 w-24" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-4 w-48" />
                      <Skeleton className="h-3 w-28" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <Skeleton shape="pill" className="h-5 w-24" />
                  </td>
                  <td className="py-4 pr-5 pl-4 text-right align-top">
                    <Skeleton className="ml-auto h-9 w-28" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="divide-y divide-border overflow-hidden md:hidden" aria-hidden="true">
        {[0, 1, 2].map((idx) => (
          <div key={idx} className="flex flex-col gap-3 px-4 py-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-14" />
              <Skeleton shape="pill" className="h-5 w-24" />
            </div>
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-12 w-full" />
            <div className="border-t border-border pt-3">
              <Skeleton className="h-9 w-36" />
            </div>
          </div>
        ))}
      </Card>
    </>
  );
}

export function TablaReferidosSkeleton() {
  return (
    <>
      <Card
        className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col"
        aria-hidden="true"
      >
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <SkeletonHead
              columnas={["Referido", "Recomendado por", "Estado", "Recompensa", "Fecha", "Acción"]}
            />
            <tbody className="divide-y divide-border">
              {[0, 1, 2, 3, 4, 5].map((row) => (
                <tr key={row}>
                  <td className="py-4 pr-4 pl-5 align-top">
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <Skeleton shape="pill" className="h-5 w-24" />
                  </td>
                  <td className="px-4 py-4 align-top">
                    <Skeleton shape="pill" className="h-5 w-24" />
                  </td>
                  <td className="px-4 py-4 align-top">
                    <Skeleton className="h-4 w-24" />
                  </td>
                  <td className="py-4 pr-5 pl-4 text-right align-top">
                    <Skeleton className="ml-auto h-9 w-24" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="divide-y divide-border overflow-hidden md:hidden" aria-hidden="true">
        {[0, 1, 2].map((idx) => (
          <div key={idx} className="flex flex-col gap-3 px-4 py-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton shape="pill" className="h-5 w-24" />
            </div>
            <Skeleton className="h-3 w-48" />
            <div className="border-t border-border pt-3">
              <Skeleton className="h-9 w-full" />
            </div>
          </div>
        ))}
      </Card>
    </>
  );
}
