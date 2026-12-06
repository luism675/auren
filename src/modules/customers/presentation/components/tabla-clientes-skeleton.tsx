"use client";

import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";

export function TablaClientesSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <table className="w-full text-left">
          <thead className="border-b border-border bg-surface-subtle/60">
            <tr>
              <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                Cliente
              </th>
              <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                Tipo
              </th>
              <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                Teléfono
              </th>
              <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                Sede principal
              </th>
              <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                Ley 1581
              </th>
              <th className="w-12 px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {Array.from({ length: 6 }).map((_, idx) => (
              <tr key={idx}>
                <td className="px-4 py-3.5">
                  <div className="flex flex-col gap-1.5">
                    <Skeleton className="h-4 w-44" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <Skeleton className="h-5 w-20 rounded-full" />
                </td>
                <td className="px-4 py-3.5">
                  <Skeleton className="h-4 w-28" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-col gap-1.5">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <Skeleton className="h-5 w-24 rounded-full" />
                </td>
                <td className="px-4 py-3.5">
                  <Skeleton className="ml-auto size-4" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card className="divide-y divide-border overflow-hidden md:hidden">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="flex flex-col gap-2.5 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-28" />
              </div>
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-3.5 w-52" />
          </div>
        ))}
      </Card>
    </div>
  );
}
