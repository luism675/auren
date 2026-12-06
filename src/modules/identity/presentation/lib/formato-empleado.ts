import {
  CheckCircle2,
  ShieldCheck,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import type { FieldPath, FieldValues, UseFormSetError } from "react-hook-form";
import type { Rol, UsuarioDto } from "../../contracts";
import { ApiError } from "@/shared/presentation/api-client";
import { toast } from "@/shared/presentation/ui/toast";

const enteroFormatter = new Intl.NumberFormat("es-CO", {
  maximumFractionDigits: 0,
});

export function formatEntero(valor: number): string {
  return enteroFormatter.format(valor);
}

export function pluralizarEmpleados(
  cantidad: number,
  singular: string,
  plural: string,
): string {
  return `${formatEntero(cantidad)} ${cantidad === 1 ? singular : plural}`;
}

export function getNombreCompletoEmpleado(usuario: UsuarioDto): string {
  return `${usuario.nombre} ${usuario.apellido}`.trim() || usuario.email;
}

export function formatTelefonoVisual(telefono: string): string {
  const digits = telefono.replace(/\D/g, "");
  return digits.length === 10
    ? `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`
    : telefono;
}

export const ROL_LABELS: Record<Rol, string> = {
  ADMIN: "Administrador",
  ASESOR: "Asesor",
  TECNICO: "Operario / Técnico",
};

export const RESUMEN_ROL_CORTO: Record<Rol, string> = {
  ADMIN: "Acceso total al panel web, empleados, auditoría y configuración.",
  ASESOR: "Acceso comercial y operativo al panel web, sin administración ni auditoría.",
  TECNICO: "Opera desde la aplicación móvil en campo; no usa el panel web.",
};

export interface InfoRolEmpleado {
  titulo: string;
  entorno: string;
  descripcion: string;
  icon: LucideIcon;
  capacidades: readonly string[];
}

export const INFO_ROL_EMPLEADO: Record<Rol, InfoRolEmpleado> = {
  ADMIN: {
    titulo: "Administrador del sistema",
    entorno: "Panel web completo",
    descripcion:
      "Tiene acceso total a la operación comercial, financiera y administrativa, incluyendo gestión de equipo, auditoría y configuración de marca.",
    icon: ShieldCheck,
    capacidades: [
      "Agenda, citas, clientes y catálogo de servicios",
      "Contabilidad, cobros y seguimiento de retención",
      "Gestión de empleados, auditoría y configuración",
    ],
  },
  ASESOR: {
    titulo: "Asesor comercial y operativo",
    entorno: "Panel web comercial y operativo",
    descripcion:
      "Gestiona la relación con clientes, programación de citas y cobros del día a día, sin acceso a configuración crítica ni auditoría.",
    icon: CheckCircle2,
    capacidades: [
      "Programación de citas, calendario y directorio de clientes",
      "Consulta de servicios, registro de cobros y retención",
      "Sin acceso a empleados, auditoría ni configuración",
    ],
  },
  TECNICO: {
    titulo: "Operario en campo",
    entorno: "Aplicación móvil (APK offline-first)",
    descripcion:
      "Opera desde la app móvil en ruta para atender órdenes asignadas y cargar evidencias fotográficas sin depender de conexión continua.",
    icon: Smartphone,
    capacidades: [
      "Agenda diaria ordenada por hora con enlace a Maps",
      "Inicio, captura de evidencias y cierre de servicios en sitio",
      "Sin acceso a las vistas del panel web administrativo",
    ],
  },
};

export function mapearErrorApiEmpleado<T extends FieldValues>(
  error: unknown,
  camposMap: Record<string, FieldPath<T>>,
  setError: UseFormSetError<T>,
  fallbackMessage: string,
) {
  if (error instanceof ApiError) {
    for (const detail of error.details ?? []) {
      const field = camposMap[detail.path];
      if (field) setError(field, { message: detail.message });
    }
    const emailField = camposMap.email;
    if (
      emailField &&
      error.code === "CONFLICT" &&
      !error.details?.length &&
      error.message.toLowerCase().includes("correo")
    ) {
      setError(emailField, { message: error.message });
    }
    toast.error(error.message);
    return;
  }
  toast.error(fallbackMessage);
}
