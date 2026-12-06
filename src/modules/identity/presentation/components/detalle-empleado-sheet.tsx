"use client";

import { KeyRound, MessageCircle, Pencil, Trash2, UserCheck, UserX } from "lucide-react";
import type { UsuarioDto } from "../../contracts";
import {
  formatTelefonoVisual,
  getNombreCompletoEmpleado,
  INFO_ROL_EMPLEADO,
} from "../lib/formato-empleado";
import { formatFecha, whatsappUrl } from "@/shared/presentation/format";
import {
  AVATAR_STYLES,
  AvatarSvgPreview,
  parsearAvatarConfig,
} from "@/shared/presentation/layout/avatar-perfil-selector";
import { Badge } from "@/shared/presentation/ui/badge";
import { cn } from "@/shared/presentation/ui/utils";
import { AlcanceRolEmpleado } from "./alcance-rol-empleado";
import { BadgeRolUsuario } from "./badge-rol-usuario";
import { BotonCopiarCorreo, EstadoEmpleadoBadge } from "./celdas-empleado";
import { useEmpleados } from "./empleados-provider";
import { FormularioEditarEmpleado } from "./formulario-editar-empleado";
import { Sheet } from "./ui-overlays-empleados";
import { ActionButton, Separator } from "./ui-primitivos-empleados";

function VistaDetalleEmpleado({ usuario }: { usuario: UsuarioDto }) {
  const {
    actions: { cambiarModoSheet, cerrarSheet, solicitarCambioEstado, solicitarEliminar },
  } = useEmpleados();

  const nombreCompleto = getNombreCompletoEmpleado(usuario);
  const pref = parsearAvatarConfig(usuario.avatar);
  const estiloAvatar = AVATAR_STYLES.find((s) => s.id === pref.styleId) ?? AVATAR_STYLES[0]!;
  const waHref = usuario.telefono ? whatsappUrl(usuario.telefono) : "#";
  const telefonoVisual = usuario.telefono ? formatTelefonoVisual(usuario.telefono) : null;
  const ToggleIcon = usuario.activo ? UserX : UserCheck;

  return (
    <>
      <Sheet.Header>
        <div className="flex items-start gap-3.5">
          <AvatarSvgPreview
            styleId={pref.styleId}
            seed={`${usuario.email}-${pref.variacion}`}
            size={48}
            className={cn(
              "size-12 shrink-0 ring-1 ring-border",
              !usuario.activo && "opacity-60",
            )}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <BadgeRolUsuario rol={usuario.rol} />
              <EstadoEmpleadoBadge activo={usuario.activo} />
            </div>
            <Sheet.Title>
              <span dir="auto">{nombreCompleto}</span>
            </Sheet.Title>
            <Sheet.Description>
              {INFO_ROL_EMPLEADO[usuario.rol].entorno}
            </Sheet.Description>
          </div>
        </div>
      </Sheet.Header>

      <Sheet.Body className="flex flex-col gap-5">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 border-b border-border pb-4 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
            <dt className="text-xs font-medium text-muted-foreground">Correo de acceso</dt>
            <dd className="flex min-w-0 flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="min-w-0 text-sm font-medium text-foreground wrap-anywhere">
                {usuario.email}
              </span>
              <BotonCopiarCorreo key={usuario.id} email={usuario.email} />
            </dd>
          </div>

          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs font-medium text-muted-foreground">Teléfono / WhatsApp</dt>
            <dd className="min-w-0">
              {telefonoVisual ? (
                waHref !== "#" ? (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground tabular-nums transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MessageCircle className="size-3.5 shrink-0 text-success" aria-hidden="true" />
                    <span>{telefonoVisual}</span>
                  </a>
                ) : (
                  <span className="text-sm font-semibold text-foreground tabular-nums">
                    {telefonoVisual}
                  </span>
                )
              ) : (
                <span className="text-xs text-muted-foreground">Sin teléfono registrado</span>
              )}
            </dd>
          </div>

          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs font-medium text-muted-foreground">Fecha de ingreso</dt>
            <dd className="text-sm font-semibold text-foreground tabular-nums">
              <time dateTime={usuario.createdAt}>{formatFecha(usuario.createdAt)}</time>
            </dd>
          </div>
        </dl>

        <AlcanceRolEmpleado rol={usuario.rol} />

        <Separator />

        <section aria-label="Cuenta y estado de acceso" className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-foreground">Cuenta y estado de acceso</h3>
          </div>
          <p className="max-w-[65ch] text-xs leading-relaxed text-muted-foreground">
            {usuario.activo
              ? "La cuenta está habilitada para iniciar sesión y participar en la operación asignada según su rol."
              : "La cuenta se encuentra inactiva: sus sesiones quedan revocadas y no aparece disponible para nuevas asignaciones."}
          </p>
          <p className="text-xs text-muted-foreground">
            Avatar actual:{" "}
            <span className="font-medium text-foreground">{estiloAvatar.label}</span>
          </p>
        </section>
      </Sheet.Body>

      <Sheet.Footer className="sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <ActionButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => solicitarCambioEstado(usuario)}
            className={cn(
              usuario.activo
                ? "text-destructive hover:bg-destructive-soft/50"
                : "text-success hover:bg-success-soft/50",
            )}
          >
            <ToggleIcon data-icon="inline-start" aria-hidden="true" />
            <span>{usuario.activo ? "Desactivar" : "Reactivar"}</span>
          </ActionButton>
          <ActionButton
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => solicitarEliminar(usuario)}
            className="text-destructive hover:bg-destructive-soft/50"
          >
            <Trash2 data-icon="inline-start" aria-hidden="true" />
            <span>Eliminar</span>
          </ActionButton>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
          <ActionButton
            type="button"
            variant="outline"
            size="sm"
            onClick={cerrarSheet}
            className="w-full sm:w-auto"
          >
            Cerrar
          </ActionButton>
          <ActionButton
            type="button"
            variant="primary"
            size="sm"
            onClick={() => cambiarModoSheet("edit")}
            className="w-full sm:w-auto"
          >
            <Pencil data-icon="inline-start" aria-hidden="true" />
            <span>Editar</span>
          </ActionButton>
        </div>
      </Sheet.Footer>
    </>
  );
}

function VistaEditarEmpleado({ usuario }: { usuario: UsuarioDto }) {
  const {
    actions: { cambiarModoSheet },
  } = useEmpleados();
  const nombreCompleto = getNombreCompletoEmpleado(usuario);
  const pref = parsearAvatarConfig(usuario.avatar);

  return (
    <>
      <Sheet.Header>
        <div className="flex items-start gap-3.5">
          <AvatarSvgPreview
            styleId={pref.styleId}
            seed={`${usuario.email}-${pref.variacion}`}
            size={48}
            className={cn(
              "size-12 shrink-0 ring-1 ring-border",
              !usuario.activo && "opacity-60",
            )}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="info">Editando</Badge>
              <BadgeRolUsuario rol={usuario.rol} />
            </div>
            <Sheet.Title>
              <span dir="auto">Editar a {nombreCompleto}</span>
            </Sheet.Title>
            <Sheet.Description>
              Actualiza datos personales, rol operativo o contraseña de acceso.
            </Sheet.Description>
          </div>
        </div>
      </Sheet.Header>

      <FormularioEditarEmpleado
        key={usuario.id}
        usuario={usuario}
        onCancelar={() => cambiarModoSheet("view")}
        onGuardado={() => cambiarModoSheet("view")}
      />
    </>
  );
}

export function DetalleEmpleadoSheet() {
  const {
    state: { selectedUsuario, sheetMode },
    actions: { cerrarSheet },
    meta: { hayOverlaySuperior },
  } = useEmpleados();

  return (
    <Sheet.Root
      open={selectedUsuario !== null}
      onClose={cerrarSheet}
      escapeDisabled={hayOverlaySuperior}
    >
      {selectedUsuario ? (
        sheetMode === "edit" ? (
          <VistaEditarEmpleado key={selectedUsuario.id} usuario={selectedUsuario} />
        ) : (
          <VistaDetalleEmpleado key={selectedUsuario.id} usuario={selectedUsuario} />
        )
      ) : null}
    </Sheet.Root>
  );
}
