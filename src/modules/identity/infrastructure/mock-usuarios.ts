import crypto from "node:crypto";
import { ConflictError, NotFoundError } from "@/shared/domain/errors";
import type {
  ActualizarUsuarioDto,
  CrearUsuarioDto,
  FiltrosUsuarios,
  UsuarioDto,
} from "../contracts";

const SEED_USUARIOS: UsuarioDto[] = [
  {
    id: "22222222-2222-4222-8222-222222222201",
    nombre: "Carlos",
    apellido: "Ramírez",
    email: "carlos.ramirez@auren.co",
    telefono: "3004128890",
    rol: "TECNICO",
    activo: true,
    createdAt: "2026-08-05T13:00:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    nombre: "Julián",
    apellido: "Herrera",
    email: "julian.herrera@auren.co",
    telefono: "3127894411",
    rol: "TECNICO",
    activo: true,
    createdAt: "2026-08-12T14:20:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222203",
    nombre: "Andrés",
    apellido: "Gómez",
    email: "andres.gomez@auren.co",
    telefono: "3185402233",
    rol: "TECNICO",
    activo: true,
    createdAt: "2026-08-20T16:10:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222204",
    nombre: "Carolina",
    apellido: "Mejía Ospina",
    email: "carolina.mejia@auren.co",
    telefono: "3106678912",
    rol: "ADMIN",
    activo: true,
    createdAt: "2026-07-15T12:00:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222205",
    nombre: "Ricardo",
    apellido: "Restrepo Valencia",
    email: "ricardo.restrepo@auren.co",
    telefono: "3159012244",
    rol: "ADMIN",
    activo: true,
    createdAt: "2026-07-22T15:30:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222206",
    nombre: "Laura Sofía",
    apellido: "Arango Posada",
    email: "laura.arango@auren.co",
    telefono: "3014439988",
    rol: "ASESOR",
    activo: true,
    createdAt: "2026-09-01T14:00:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222207",
    nombre: "Juan David",
    apellido: "Cardona",
    email: "juandavid.cardona@auren.co",
    telefono: "3142235577",
    rol: "ASESOR",
    activo: true,
    createdAt: "2026-09-18T17:45:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222208",
    nombre: "Manuela",
    apellido: "Zuluaga Pérez",
    email: "manuela.zuluaga@auren.co",
    telefono: "3178823344",
    rol: "ASESOR",
    activo: true,
    createdAt: "2026-10-04T13:15:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222209",
    nombre: "Esteban",
    apellido: "Botero Cano",
    email: "esteban.botero@auren.co",
    telefono: "3209876543",
    rol: "TECNICO",
    activo: true,
    createdAt: "2026-10-12T15:00:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222210",
    nombre: "Mauricio",
    apellido: "Pineda Duque",
    email: "mauricio.pineda@auren.co",
    telefono: "3117654321",
    rol: "TECNICO",
    activo: false,
    createdAt: "2026-08-01T11:30:00.000Z",
  },
];

const globalStore = globalThis as unknown as {
  __mockUsuarios?: UsuarioDto[];
};

function getUsuariosStore(): UsuarioDto[] {
  if (!globalStore.__mockUsuarios) {
    globalStore.__mockUsuarios = SEED_USUARIOS.map((u) => ({ ...u }));
  }
  return globalStore.__mockUsuarios;
}

function soloDigitosOpcional(valor: string): string | null {
  const digits = valor.replace(/\D/g, "");
  return digits.length > 0 ? digits : null;
}

export function listarUsuariosMock(filtros: FiltrosUsuarios = {}): UsuarioDto[] {
  const todos = getUsuariosStore();
  const q = filtros.q?.trim().toLowerCase() ?? "";
  const qDigitos = q.replace(/\D/g, "");

  return todos
    .filter((u) => {
      if (filtros.rol && filtros.rol !== "TODOS" && u.rol !== filtros.rol) {
        return false;
      }
      if (filtros.estado === "ACTIVOS" && !u.activo) return false;
      if (filtros.estado === "INACTIVOS" && u.activo) return false;
      if (!q) return true;

      const nombreCompleto = `${u.nombre} ${u.apellido}`.toLowerCase();
      const coincideTexto =
        nombreCompleto.includes(q) || u.email.toLowerCase().includes(q);
      const coincideTelefono =
        qDigitos.length > 0 && (u.telefono ?? "").includes(qDigitos);

      return coincideTexto || coincideTelefono;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function crearUsuarioMock(dto: CrearUsuarioDto): UsuarioDto {
  const store = getUsuariosStore();
  const emailNormalizado = dto.email.trim().toLowerCase();
  if (store.some((u) => u.email.toLowerCase() === emailNormalizado)) {
    throw new ConflictError(`Ya existe un empleado con el correo "${emailNormalizado}"`);
  }

  const nuevo: UsuarioDto = {
    id: crypto.randomUUID(),
    nombre: dto.nombre.trim(),
    apellido: dto.apellido.trim(),
    email: emailNormalizado,
    telefono: soloDigitosOpcional(dto.telefono),
    rol: dto.rol,
    activo: true,
    createdAt: new Date().toISOString(),
  };

  store.unshift(nuevo);
  return nuevo;
}

export function actualizarUsuarioMock(
  id: string,
  dto: Partial<ActualizarUsuarioDto>,
): UsuarioDto {
  const store = getUsuariosStore();
  const idx = store.findIndex((u) => u.id === id);
  const actual = idx >= 0 ? store[idx] : undefined;
  if (!actual) {
    throw new NotFoundError("No encontramos el empleado indicado");
  }

  const nextEmail = dto.email !== undefined ? dto.email.trim().toLowerCase() : actual.email;
  if (
    nextEmail !== actual.email &&
    store.some((u) => u.id !== id && u.email.toLowerCase() === nextEmail)
  ) {
    throw new ConflictError(`Ya existe otro empleado con el correo "${nextEmail}"`);
  }

  const actualizado: UsuarioDto = {
    ...actual,
    nombre: dto.nombre !== undefined ? dto.nombre.trim() : actual.nombre,
    apellido: dto.apellido !== undefined ? dto.apellido.trim() : actual.apellido,
    email: nextEmail,
    telefono: dto.telefono !== undefined ? soloDigitosOpcional(dto.telefono) : actual.telefono,
    rol: dto.rol ?? actual.rol,
    activo: dto.activo ?? actual.activo,
  };

  store[idx] = actualizado;
  return actualizado;
}
