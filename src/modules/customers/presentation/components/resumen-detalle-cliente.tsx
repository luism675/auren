"use client";

import { Mail, MapPin, Phone, StickyNote } from "lucide-react";
import type { ClienteResumenDto } from "../../contracts";
import { formatAreaM2 } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { getNombreCliente, formatTelefonoVisual } from "../lib/formato-clientes";
import { Ley1581EstadoConFecha, WhatsAppEnlaceBoton } from "./celdas-cliente";
import { Separator } from "./ui-primitivos-clientes";

export function ResumenDetalleCliente({
  cliente,
}: {
  cliente: ClienteResumenDto;
}) {
  const nombre = getNombreCliente(cliente);

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Contacto
          </h3>
          <WhatsAppEnlaceBoton telefono={cliente.telefono} nombre={nombre} />
        </div>

        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div className="flex flex-col gap-0.5">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Phone className="size-3.5" aria-hidden="true" />
              <span>Teléfono</span>
            </dt>
            <dd className="font-medium text-foreground tabular-nums">
              {formatTelefonoVisual(cliente.telefono)}
            </dd>
          </div>

          <div className="flex flex-col gap-0.5">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Mail className="size-3.5" aria-hidden="true" />
              <span>Correo</span>
            </dt>
            <dd
              dir="auto"
              className="wrap-anywhere text-foreground"
            >
              {cliente.correo || "No registrado"}
            </dd>
          </div>

          {cliente.tipo === "EMPRESA" ? (
            <div className="flex flex-col gap-0.5 sm:col-span-2">
              <dt className="text-xs text-muted-foreground">
                Contacto principal
              </dt>
              <dd dir="auto" className="wrap-anywhere font-medium text-foreground">
                {cliente.nombre}
              </dd>
            </div>
          ) : null}
        </dl>
      </section>

      <Separator />

      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Tratamiento de datos (Ley 1581)
        </h3>
        <Ley1581EstadoConFecha
          consentimiento={Boolean(cliente.consentimientoEn)}
          fechaConsentimiento={cliente.consentimientoEn}
        />
      </section>

      <Separator />

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Sedes registradas
          </h3>
          <Badge variant="neutral" className="tabular-nums">
            {cliente.sedes.length}
          </Badge>
        </div>

        {cliente.sedes.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Este cliente no tiene sedes registradas.
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
            {cliente.sedes.map((sede, index) => (
              <li
                key={sede.id}
                className="flex flex-col gap-1.5 px-3.5 py-3 text-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <MapPin
                      className="size-3.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span
                      dir="auto"
                      className="wrap-anywhere font-medium text-foreground"
                    >
                      {sede.municipio}
                      {sede.barrio ? `, ${sede.barrio}` : ""}
                    </span>
                  </div>
                  {index === 0 ? (
                    <Badge variant="neutral">Principal</Badge>
                  ) : null}
                </div>

                <p dir="auto" className="wrap-anywhere pl-5 text-xs text-foreground">
                  {sede.direccion}
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-5 text-xs text-muted-foreground">
                  {sede.tipoLugar ? <span>{sede.tipoLugar}</span> : null}
                  {sede.areaM2 !== null ? (
                    <span className="tabular-nums">
                      {formatAreaM2(sede.areaM2)}
                    </span>
                  ) : null}
                  {sede.contactoNombre ? (
                    <span dir="auto">Contacto: {sede.contactoNombre}</span>
                  ) : null}
                </div>

                {sede.notas ? (
                  <p
                    dir="auto"
                    className="wrap-anywhere pl-5 text-xs text-muted-foreground"
                  >
                    Notas: {sede.notas}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      {cliente.notas ? (
        <>
          <Separator />
          <section className="flex flex-col gap-2">
            <h3 className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              <StickyNote className="size-3.5" aria-hidden="true" />
              <span>Notas internas</span>
            </h3>
            <p
              dir="auto"
              className="wrap-anywhere whitespace-pre-wrap text-sm leading-relaxed text-foreground"
            >
              {cliente.notas}
            </p>
          </section>
        </>
      ) : null}
    </div>
  );
}
