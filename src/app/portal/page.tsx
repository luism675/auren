import { KeyRound } from "lucide-react";
import { Card, CardContent } from "@/shared/presentation/ui/card";

export default function PortalIndexPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center px-6 py-10 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-subtle text-muted-foreground">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="text-lg font-semibold text-foreground">
            Acceso mediante enlace personal
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Para consultar sus servicios, próxima visita y programar nuevas visitas, ingrese desde el
            enlace privado que le compartió su asesor.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
