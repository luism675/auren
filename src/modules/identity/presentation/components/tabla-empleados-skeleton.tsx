"use client";

import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";

const COLUMNAS = ["Empleado", "Rol", "Teléfono", "Estado", "Ingreso"] as const;

export function TablaEmpleadosSkeleton() {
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
                {COLUMNAS.map((col) => (
                  <th
                    key={col}
                    scope="col"
                    className="px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <tr key={index}>
                  <td className="py-3.5 pr-4 pl-5 align-middle">
                    <div className="flex items-center gap-3">
                      <Skeleton shape="circle" className="size-9 shrink-0" />
                      <div className="flex flex-col gap-1.5">
                        <Skeleton shape="rect" className="h-4 w-36" />
                        <Skeleton shape="rect" className="h-3 w-44" />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <Skeleton shape="pill" className="h-5 w-24" />
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <Skeleton shape="rect" className="h-4 w-28" />
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <Skeleton shape="pill" className="h-5 w-18" />
                  </td>
                  <td className="py-3.5 pr-5 pl-4 align-middle">
                    <Skeleton shape="rect" className="h-4 w-24" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="table-scroll grid gap-3 overflow-y-auto md:hidden" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <Card key={index} className="flex flex-col gap-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <Skeleton shape="circle" className="size-9 shrink-0" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton shape="rect" className="h-4 w-32" />
                  <Skeleton shape="rect" className="h-3 w-40" />
                </div>
              </div>
              <Skeleton shape="pill" className="h-5 w-20" />
            </div>
            <Skeleton shape="rect" className="h-3.5 w-full" />
            <div className="flex gap-2 border-t border-border pt-3">
              <Skeleton shape="rect" className="h-9 flex-1" />
              <Skeleton shape="rect" className="h-9 flex-1" />
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
