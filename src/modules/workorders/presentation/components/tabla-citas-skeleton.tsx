"use client";

import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";

export const COLUMNAS_CITAS = [
  { label: "#", align: "text-left" },
  { label: "Fecha y hora", align: "text-left" },
  { label: "Cliente", align: "text-left" },
  { label: "Sede", align: "text-left" },
  { label: "Servicio", align: "text-left" },
  { label: "Técnico", align: "text-left" },
  { label: "Estado", align: "text-left" },
  { label: "Valor y pago", align: "text-right" },
  { label: "Detalle", align: "text-right", srOnly: true },
] as const;

export function TablaCitasSkeleton() {
  return (
    <>
      <Card
        className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col"
        aria-hidden="true"
      >
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
              <tr>
                {COLUMNAS_CITAS.map((col) => (
                  <th
                    key={col.label}
                    scope="col"
                    className={`px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground ${col.align}`}
                  >
                    {"srOnly" in col && col.srOnly ? (
                      <span className="sr-only">{col.label}</span>
                    ) : (
                      col.label
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[0, 1, 2, 3, 4, 5].map((row) => (
                <tr key={row}>
                  <td className="px-4 py-4 align-top">
                    <Skeleton className="h-4 w-12" />
                  </td>
                  <td className="px-4 py-4 align-top">
                    <Skeleton className="h-4 w-28" />
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-44" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <Skeleton className="h-4 w-36" />
                  </td>
                  <td className="px-4 py-4 align-top">
                    <Skeleton className="h-4 w-24" />
                  </td>
                  <td className="px-4 py-4 align-top">
                    <Skeleton shape="pill" className="h-6 w-24" />
                  </td>
                  <td className="px-4 py-4 align-top text-right">
                    <Skeleton className="ml-auto h-4 w-20" />
                  </td>
                  <td className="w-10 px-4 py-4 align-top text-right">
                    <Skeleton className="ml-auto size-4" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <div className="grid gap-3 md:hidden" aria-hidden="true">
        {[0, 1, 2].map((idx) => (
          <Card key={idx} className="flex flex-col gap-3 p-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-14" />
              <Skeleton shape="pill" className="h-5 w-24" />
            </div>
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-3.5 w-full" />
            <div className="flex items-center justify-between border-t border-border pt-3">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-4 w-24" />
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
