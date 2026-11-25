"use client";

import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";

const COLUMNAS = [
  "Cliente",
  "Documento",
  "Teléfono",
  "Sede principal",
  "Ley 1581",
  "Código referido",
] as const;

export function TablaClientesSkeleton() {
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
                  <td className="py-4 pr-4 pl-5 align-middle">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-4 w-36" />
                        <Skeleton shape="pill" className="h-5 w-16" />
                      </div>
                      <Skeleton className="h-3 w-28" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-middle">
                    <Skeleton className="h-4 w-24" />
                  </td>
                  <td className="px-4 py-4 align-middle">
                    <Skeleton className="h-4 w-28" />
                  </td>
                  <td className="px-4 py-4 align-middle">
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-44" />
                      <Skeleton className="h-3 w-28" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-middle">
                    <Skeleton shape="pill" className="h-5 w-22" />
                  </td>
                  <td className="py-4 pr-5 pl-4 align-middle">
                    <Skeleton className="h-6 w-20 rounded-lg" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <div className="grid gap-3 md:hidden" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <Card key={index} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton shape="pill" className="h-5 w-16" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </Card>
        ))}
      </div>
    </>
  );
}
