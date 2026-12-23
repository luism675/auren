"use client";

import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { LogoAuren } from "@/shared/presentation/layout/logo-auren";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/presentation/ui/card";

const BENEFICIOS: ReadonlyArray<string> = [
  "Agenda de citas y ruta diaria",
  "Certificados y trazabilidad por sede",
  "Retención de clientes y caja al día",
];

export interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-background p-4 sm:p-6 lg:grid lg:grid-cols-[440px_1fr] lg:gap-6">
      <aside
        aria-label="Información de Auren Control"
        className="hidden flex-col justify-between rounded-2xl bg-primary p-8 text-primary-foreground shadow-card lg:flex"
      >
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-foreground/12 text-primary-foreground">
              <LogoAuren className="h-7 w-7" />
            </span>
            <div className="min-w-0">
              <p className="text-base font-semibold tracking-[-0.01em] text-primary-foreground">
                Auren Control
              </p>
              <p className="text-xs text-primary-foreground/75">
                Gestión para empresas de fumigación
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-4">
            <p className="text-xl font-semibold leading-snug tracking-[-0.02em] text-primary-foreground">
              Operación ordenada desde la agenda hasta el certificado
            </p>
            <p className="text-sm leading-relaxed text-primary-foreground/80">
              Coordina citas, técnicos en campo, cobros y seguimiento de sedes desde un solo panel.
            </p>
          </div>

          <ul className="space-y-3.5 pt-2">
            {BENEFICIOS.map((beneficio) => (
              <li
                key={beneficio}
                className="flex items-start gap-3 text-sm text-primary-foreground/90"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-foreground/12 text-highlight">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="leading-snug">{beneficio}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="border-t border-primary-foreground/15 pt-5 text-xs text-primary-foreground/75">
          Uso bajo licencia · Acceso seguro
        </p>
      </aside>

      <main className="flex flex-1 flex-col items-center overflow-y-auto py-4 sm:py-6">
        <div className="my-auto w-full max-w-md">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-card">
              <LogoAuren className="h-7 w-7" />
            </span>
            <div className="min-w-0">
              <p className="text-base font-semibold tracking-[-0.01em] text-foreground">
                Auren Control
              </p>
              <p className="text-xs text-muted-foreground">Gestión para empresas de fumigación</p>
            </div>
          </div>

          <Card className="w-full max-w-md">
            <CardHeader className="space-y-1.5">
              <CardTitle className="text-xl tracking-[-0.02em] sm:text-2xl">{title}</CardTitle>
              <CardDescription className="leading-relaxed">{subtitle}</CardDescription>
            </CardHeader>
            <CardContent>
              {children}
              {footer ? (
                <div className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
                  {footer}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
