import { z } from "zod";
import { UnauthorizedError } from "@/shared/domain/errors";
import { handle, json, readJson } from "@/shared/presentation/http";
import { makeIdentity } from "./composition";
import {
  actualizarMiPerfilSchema,
  actualizarUsuarioSchema,
  cambiarMiPasswordSchema,
  crearUsuarioSchema,
  loginSchema,
  registroSchema,
  ROLES,
} from "./contracts";
import { requireRole } from "./index";
import {
  crearClearCookieSesion,
  crearSetCookieSesion,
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
    return json(await makeIdentity().crearUsuario.ejecutar(dto, actor), 201);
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
    return json(await makeIdentity().actualizarUsuario.ejecutar(id, dto, actor));
  }),

  DELETE: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const permanente = new URL(req.url).searchParams.get("permanente") === "true";
    await makeIdentity().eliminarUsuario.ejecutar(id, { permanente }, actor);
    return json({ ok: true });
  }),
};

export const authLogin = {
  POST: handle(async (req) => {
    const dto = loginSchema.parse(await readJson(req));
    const sesion = await makeIdentity().iniciarSesion.ejecutar(dto);
    const res = json({ usuario: sesion.usuario, mensaje: "Sesión iniciada" });
    res.headers.set("Set-Cookie", crearSetCookieSesion(sesion.token, sesion.expiraEn));
    return res;
  }),
};

export const authReactivate = {
  POST: handle(async (req) => {
    const dto = loginSchema.parse(await readJson(req));
    const sesion = await makeIdentity().reactivarCuenta.ejecutar(dto);
    const res = json({ usuario: sesion.usuario, mensaje: "Cuenta reactivada" });
    res.headers.set("Set-Cookie", crearSetCookieSesion(sesion.token, sesion.expiraEn));
    return res;
  }),
};

export const authRegister = {
  POST: handle(async (req) => {
    const dto = registroSchema.parse(await readJson(req));
    const sesion = await makeIdentity().registrarUsuario.ejecutar(dto);
    const res = json({ usuario: sesion.usuario, mensaje: "Cuenta creada" }, 201);
    res.headers.set("Set-Cookie", crearSetCookieSesion(sesion.token, sesion.expiraEn));
    return res;
  }),
};

export const authLogout = {
  POST: handle(async (req) => {
    const token = leerTokenSesion(req);
    if (token) {
      await makeIdentity().cerrarSesion.ejecutar(token);
    }
    const res = json({ ok: true });
    res.headers.set("Set-Cookie", crearClearCookieSesion());
    return res;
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

    if (typeof body === "object" && body !== null && "passwordActual" in body) {
      const dto = cambiarMiPasswordSchema.parse(body);
      await makeIdentity().cambiarMiPassword.ejecutar(dto, actor);
      return json({ ok: true });
    }

    const dto = actualizarMiPerfilSchema.partial().parse(body);
    const usuario = await makeIdentity().actualizarMiPerfil.ejecutar(dto, actor);
    return json({ usuario });
  }),

  DELETE: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    const permanente = new URL(req.url).searchParams.get("permanente") === "true";
    await makeIdentity().eliminarMiCuenta.ejecutar({ permanente }, actor);
    const res = json({ ok: true });
    res.headers.set("Set-Cookie", crearClearCookieSesion());
    return res;
  }),
};
