import { Card, CardContent, CardHeader } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { CardFooter } from "./ui-primitivos";

export function ConfiguracionSkeleton() {
  return (
    <div
      className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_400px]"
      aria-hidden="true"
    >
      <Card className="flex flex-col">
        <CardHeader className="flex flex-col gap-4 border-b border-border pb-4">
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-9 w-36" />
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-9 w-44" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-4 pt-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-10 w-full" />
          </div>
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="flex flex-col gap-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </CardContent>

        <CardFooter>
          <Skeleton className="h-4 w-48 max-w-full" />
          <Skeleton className="h-10 w-36" />
        </CardFooter>
      </Card>

      <Card className="lg:sticky lg:top-0">
        <CardHeader className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-64 max-w-full" />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-3.5">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-36 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}
