import { UnauthorizedError } from "@/shared/domain/errors";
import { handle, json, readJson } from "@/shared/presentation/http";
import {
  actualizarUsuarioSchema,
  crearUsuarioSchema,
  loginSchema,
  registroSchema,
  ROLES,
  type Rol,
} from "./contracts";
import {
  actualizarUsuarioMock,
  crearUsuarioMock,
  listarUsuariosMock,
} from "./infrastructure/mock-usuarios";

function parseRol(raw: string | null): Rol | "TODOS" {
  if (raw && (ROLES as readonly string[]).includes(raw)) {
    return raw as Rol;
  }
  return "TODOS";
}

function parseEstado(
  raw: string | null,
  rolSolicitado: Rol | "TODOS",
): "TODOS" | "ACTIVOS" | "INACTIVOS" {
  if (raw === "ACTIVOS" || raw === "INACTIVOS" || raw === "TODOS") return raw;
  return rolSolicitado === "TECNICO" ? "ACTIVOS" : "TODOS";
}

export const usuarios = {
  GET: handle(async (req) => {
    const url = new URL(req.url);
    const rol = parseRol(url.searchParams.get("rol"));
    const estado = parseEstado(url.searchParams.get("estado"), rol);
    const q = url.searchParams.get("q") ?? undefined;
    return json(listarUsuariosMock({ q, rol, estado }));
  }),

  POST: handle(async (req) => {
    const dto = crearUsuarioSchema.parse(await readJson(req));
    const creado = crearUsuarioMock(dto);
    return json(creado, 201);
  }),
};

export const usuarioPorId = {
  PATCH: handle(async (req, ctx) => {
    const { id } = await ctx.params;
    const dto = actualizarUsuarioSchema.partial().parse(await readJson(req));
    const actualizado = actualizarUsuarioMock(id ?? "", dto);
    return json(actualizado);
  }),
};

export const authLogin = {
  POST: handle(async (req) => {
    const { email } = loginSchema.parse(await readJson(req));
    const usuario = listarUsuariosMock().find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.activo,
    );
    if (!usuario) {
      throw new UnauthorizedError("Correo o contraseña incorrectos");
    }
    return json({ usuario, mensaje: "Sesión iniciada" });
  }),
};

export const authRegister = {
  POST: handle(async (req) => {
    const dto = registroSchema.parse(await readJson(req));
    const usuario = crearUsuarioMock({
      nombre: dto.nombre,
      apellido: dto.apellido,
      email: dto.email,
      telefono: dto.telefono,
      rol: "ASESOR",
      password: dto.password,
    });
    return json({ usuario, mensaje: "Cuenta creada" }, 201);
  }),
};

export const authLogout = {
  POST: handle(async () => {
    return json({ ok: true });
  }),
};
