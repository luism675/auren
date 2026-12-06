import { Card, CardContent } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { CardHeaderBar, MetricaStrip } from "./ui-primitivos-dashboard";

export function ResumenSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex min-w-0 flex-col gap-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-9 w-full max-w-48" />
            </div>
            <div className="flex flex-wrap gap-x-8 gap-y-3">
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-7 w-28" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-7 w-28" />
              </div>
            </div>
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
        </div>
        <div className="grid grid-cols-2 gap-px border-t border-border bg-border sm:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="flex min-w-0 flex-col gap-2 bg-card px-5 py-3.5 sm:px-6">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-7 w-12" />
              <Skeleton className="h-3 w-24" />
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_390px]">
        <Card className="overflow-hidden">
          <CardHeaderBar>
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-8 w-full max-w-80" />
          </CardHeaderBar>
          <CardContent className="divide-y divide-border p-0 sm:p-0">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
                <Skeleton className="h-8 w-14 shrink-0" />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <Skeleton className="h-4 w-full max-w-44" />
                  <Skeleton className="h-3 w-full max-w-56" />
                </div>
                <Skeleton className="h-6 w-20 shrink-0 sm:w-24" shape="pill" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeaderBar>
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-3.5 w-32" />
          </CardHeaderBar>
          <CardContent className="divide-y divide-border p-0 sm:p-0">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="flex items-start gap-3 px-5 py-4 sm:px-6">
                <Skeleton className="size-9 shrink-0" />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-full max-w-36" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <MetricaStrip.Root>
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="flex flex-col gap-2 bg-card px-5 py-4">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-7 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </MetricaStrip.Root>

      <div className="grid gap-5 lg:grid-cols-2">
        {[0, 1].map((idx) => (
          <Card key={idx}>
            <CardHeaderBar>
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-3.5 w-48" />
            </CardHeaderBar>
            <CardContent className="flex flex-col gap-4 p-5 sm:p-6">
              {[0, 1, 2, 3].map((row) => (
                <div key={row} className="flex flex-col gap-1.5">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-2 w-full rounded-full" />
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
