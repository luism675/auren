import { z } from "zod";
import { UnauthorizedError } from "@/shared/domain/errors";
import { extractClientIp, handle, json, readJson } from "@/shared/presentation/http";
import { makeIdentity } from "./composition";
import {
  actividadSesionSchema,
  actualizarMiPerfilSchema,
  actualizarUsuarioSchema,
  cambiarMiPasswordSchema,
  crearUsuarioSchema,
  loginSchema,
  registroSchema,
  ROLES,
  type UsuarioDto,
} from "./contracts";
import { requireRole } from "./index";
import {
  auditarEventoSesion,
  auditarMiCuenta,
  auditarUsuarioActualizado,
  auditarUsuarioCreado,
  auditarUsuarioEliminado,
} from "./server-audit";
import {
  crearClearCookieSesion,
  crearSetCookieSesion,
  esClienteMovil,
  leerTokenSesion,
} from "./session-cookie";

const filtrosUsuariosQuerySchema = z.object({
  q: z.string().optional(),
  rol: z.enum([...ROLES, "TODOS"]).optional().catch("TODOS"),
  estado: z.enum(["TODOS", "ACTIVOS", "INACTIVOS"]).optional().catch(undefined),
});

const idParamSchema = z.object({
  id: z.string().trim().min(1, "Identificador de usuario requerido"),
});

const NAVEGADORES: ReadonlyArray<[RegExp, string]> = [
  [/AurenAndroid\//i, "App móvil Android"],
  [/okhttp\//i, "App móvil Android"],
  [/Edg(?:e)?\//, "Edge"],
  [/OPR\/|Opera/, "Opera"],
  [/SamsungBrowser\//, "Samsung Internet"],
  [/Firefox\/|FxiOS\//, "Firefox"],
  [/Chrome\/|CriOS\//, "Chrome"],
  [/Safari\//, "Safari"],
  [/curl\//, "curl"],
  [/PostmanRuntime\//, "Postman"],
];

const SISTEMAS: ReadonlyArray<[RegExp, string]> = [
  [/iPhone/, "iPhone"],
  [/iPad/, "iPad"],
  [/Android/, "Android"],
  [/Windows/, "Windows"],
  [/Mac OS X|Macintosh/, "macOS"],
  [/Linux/, "Linux"],
];

function resumirDispositivo(userAgent: string | null): string | null {
  if (!userAgent) return null;
  const limpio = userAgent.trim();
  if (!limpio) return null;

  const navegador = NAVEGADORES.find(([re]) => re.test(limpio))?.[1];
  const sistema = SISTEMAS.find(([re]) => re.test(limpio))?.[1];

  if (navegador && sistema && !navegador.includes(sistema)) {
    return `${navegador} en ${sistema}`.slice(0, 200);
  }
  if (navegador) return navegador.slice(0, 200);
  return limpio.slice(0, 200);
}

function extraerMetadataSesion(req: Request) {
  return {
    ip: extractClientIp(req),
    dispositivo: resumirDispositivo(req.headers.get("user-agent")),
    esMovil: esClienteMovil(req),
  };
}

function responderConSesion(
  req: Request,
  sesion: { usuario: UsuarioDto; token: string; expiraEn: Date },
  mensaje: string,
) {
  const payload = esClienteMovil(req)
    ? {
        usuario: sesion.usuario,
        mensaje,
        token: sesion.token,
        expiraEn: sesion.expiraEn.toISOString(),
      }
    : { usuario: sesion.usuario, mensaje };
  const res = json(payload);
  res.headers.set("Set-Cookie", crearSetCookieSesion(sesion.token, sesion.expiraEn));
  return res;
}

export const usuarios = {
  GET: handle(async (req) => {
    const url = new URL(req.url);
    const parsed = filtrosUsuariosQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      rol: url.searchParams.get("rol") ?? undefined,
      estado: url.searchParams.get("estado") ?? undefined,
    });

    const rol = parsed.rol ?? "TODOS";
    const estado = parsed.estado ?? (rol === "TECNICO" ? "ACTIVOS" : "TODOS");
    const app = makeIdentity();

    if (rol === "TECNICO") {
      const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
      if (actor.rol === "ASESOR") {
        return json(await app.listarTecnicos.ejecutar(actor));
      }
      return json(await app.listarUsuarios.ejecutar({ q: parsed.q, rol, estado }, actor));
    }

    const actor = await requireRole(req, ["ADMIN"]);
    return json(await app.listarUsuarios.ejecutar({ q: parsed.q, rol, estado }, actor));
  }),

  POST: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const dto = crearUsuarioSchema.parse(await readJson(req));
    const creado = await makeIdentity().crearUsuario.ejecutar(dto, actor);
    await auditarUsuarioCreado(actor, creado, extractClientIp(req));
    return json(creado, 201);
  }),
};

export const usuarioPorId = {
  GET: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const { id } = idParamSchema.parse(await ctx.params);
    return json(await makeIdentity().obtenerUsuario.ejecutar(id, actor));
  }),

  PATCH: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = actualizarUsuarioSchema.partial().parse(await readJson(req));
    const app = makeIdentity();
    const antes = await app.obtenerUsuario.ejecutar(id, actor).catch(() => null);
    const actualizado = await app.actualizarUsuario.ejecutar(id, dto, actor);
    await auditarUsuarioActualizado(actor, antes, actualizado, extractClientIp(req));
    return json(actualizado);
  }),

  DELETE: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const permanente = new URL(req.url).searchParams.get("permanente") === "true";
    const app = makeIdentity();
    const antes = await app.obtenerUsuario.ejecutar(id, actor).catch(() => null);
    await app.eliminarUsuario.ejecutar(id, { permanente }, actor);
    await auditarUsuarioEliminado(actor, id, antes, permanente, extractClientIp(req));
    return json({ ok: true });
  }),
};

export const authLogin = {
  POST: handle(async (req) => {
    const dto = loginSchema.parse(await readJson(req));
    const meta = extraerMetadataSesion(req);
    const sesion = await makeIdentity().iniciarSesion.ejecutar(dto, meta);
    await auditarEventoSesion("LOGIN", sesion.usuario, meta.ip);
    return responderConSesion(req, sesion, "Sesión iniciada");
  }),
};

export const authReactivate = {
  POST: handle(async (req) => {
    const dto = loginSchema.parse(await readJson(req));
    const meta = extraerMetadataSesion(req);
    const sesion = await makeIdentity().reactivarCuenta.ejecutar(dto, meta);
    await auditarEventoSesion("REACTIVAR", sesion.usuario, meta.ip);
    return responderConSesion(req, sesion, "Cuenta reactivada");
  }),
};

export const authRegister = {
  POST: handle(async (req) => {
    const dto = registroSchema.parse(await readJson(req));
    const meta = extraerMetadataSesion(req);
    const sesion = await makeIdentity().registrarUsuario.ejecutar(dto, meta);
    await auditarEventoSesion("REGISTRO", sesion.usuario, meta.ip);
    const res = json({ usuario: sesion.usuario, mensaje: "Cuenta creada" }, 201);
    res.headers.set("Set-Cookie", crearSetCookieSesion(sesion.token, sesion.expiraEn));
    return res;
  }),
};

export const authLogout = {
  POST: handle(async (req) => {
    const token = leerTokenSesion(req);
    if (token) {
      const app = makeIdentity();
      const actual = await app.obtenerUsuarioActual.ejecutar(token).catch(() => null);
      await app.cerrarSesion.ejecutar(token);
      if (actual) {
        await auditarEventoSesion("LOGOUT", actual.usuario, extractClientIp(req));
      }
    }
    const res = json({ ok: true });
    res.headers.set("Set-Cookie", crearClearCookieSesion());
    return res;
  }),
};

export const authRefresh = {
  POST: handle(async (req) => {
    const token = leerTokenSesion(req);
    const sesion = await makeIdentity().refrescarSesion.ejecutar(
      token,
      extraerMetadataSesion(req),
    );
    return responderConSesion(req, sesion, "Sesión renovada");
  }),
};

export const authActivity = {
  POST: handle(async (req) => {
    const dto = actividadSesionSchema.parse(await readJson(req));
    const token = leerTokenSesion(req);
    return json(await makeIdentity().registrarActividadSesion.ejecutar(token, dto.ruta));
  }),
};

export const authMe = {
  GET: handle(async (req) => {
    const token = leerTokenSesion(req);
    const actual = await makeIdentity().obtenerUsuarioActual.ejecutar(token);
    if (!actual) {
      throw new UnauthorizedError("Debes iniciar sesión para continuar");
    }
    return json(actual);
  }),

  PATCH: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    const body = await readJson(req);
    const app = makeIdentity();
    const token = leerTokenSesion(req);
    const antes = (await app.obtenerUsuarioActual.ejecutar(token).catch(() => null))?.usuario ?? null;
    const ip = extractClientIp(req);

    if (typeof body === "object" && body !== null && "passwordActual" in body) {
      const dto = cambiarMiPasswordSchema.parse(body);
      await app.cambiarMiPassword.ejecutar(dto, actor);
      await auditarMiCuenta("PASSWORD", actor, ip, { antes });
      return json({ ok: true });
    }

    const dto = actualizarMiPerfilSchema.partial().parse(body);
    const usuario = await app.actualizarMiPerfil.ejecutar(dto, actor);
    await auditarMiCuenta("PERFIL", actor, ip, { antes, despues: usuario });
    return json({ usuario });
  }),

  DELETE: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    const permanente = new URL(req.url).searchParams.get("permanente") === "true";
    const app = makeIdentity();
    const token = leerTokenSesion(req);
    const antes = (await app.obtenerUsuarioActual.ejecutar(token).catch(() => null))?.usuario ?? null;
    await app.eliminarMiCuenta.ejecutar({ permanente }, actor);
    await auditarMiCuenta("ELIMINAR", actor, extractClientIp(req), { antes, permanente });
    const res = json({ ok: true });
    res.headers.set("Set-Cookie", crearClearCookieSesion());
    return res;
  }),
};
