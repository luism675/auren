import { z } from "zod";
import { makeAuditoriaRecorder } from "@/modules/audit";
import { UnauthorizedError } from "@/shared/domain/errors";
import { extractClientIp, handle, json, readJson } from "@/shared/presentation/http";
import { makeIdentity } from "./composition";
import {
  actualizarMiPerfilSchema,
  actualizarUsuarioSchema,
  cambiarMiPasswordSchema,
  crearUsuarioSchema,
  loginSchema,
  registroSchema,
  ROLES,
  type UsuarioDto,
} from "./contracts";

function snapshotUsuario(u: UsuarioDto) {
  return {
    nombre: u.nombre,
    apellido: u.apellido,
    email: u.email,
    telefono: u.telefono,
    rol: u.rol,
    activo: u.activo,
  };
}

function nombreUsuario(u: UsuarioDto): string {
  return `${u.nombre} ${u.apellido}`.trim();
}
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
    const creado = await makeIdentity().crearUsuario.ejecutar(dto, actor);
    const nombre = nombreUsuario(creado);
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: "CREAR",
      modulo: "usuarios",
      entidadTipo: "Usuario",
      entidadId: creado.id,
      entidadEtiqueta: nombre,
      resumen: `Creó el usuario ${nombre} (${creado.rol})`,
      antes: null,
      despues: snapshotUsuario(creado),
      ip: extractClientIp(req),
    });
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
    const nombre = nombreUsuario(actualizado);
    const cambioEstado = antes !== null && antes.activo !== actualizado.activo;
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: cambioEstado ? "ESTADO" : "ACTUALIZAR",
      modulo: "usuarios",
      entidadTipo: "Usuario",
      entidadId: actualizado.id,
      entidadEtiqueta: nombre,
      resumen: cambioEstado
        ? `${actualizado.activo ? "Activó" : "Desactivó"} al usuario ${nombre}`
        : `Actualizó al usuario ${nombre}`,
      antes: antes ? snapshotUsuario(antes) : null,
      despues: snapshotUsuario(actualizado),
      ip: extractClientIp(req),
    });
    return json(actualizado);
  }),

  DELETE: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const permanente = new URL(req.url).searchParams.get("permanente") === "true";
    const app = makeIdentity();
    const antes = await app.obtenerUsuario.ejecutar(id, actor).catch(() => null);
    await app.eliminarUsuario.ejecutar(id, { permanente }, actor);
    const etiqueta = antes ? nombreUsuario(antes) : id;
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: "ELIMINAR",
      modulo: "usuarios",
      entidadTipo: "Usuario",
      entidadId: id,
      entidadEtiqueta: etiqueta,
      resumen: permanente
        ? `Eliminó permanentemente al usuario ${etiqueta}`
        : `Desactivó al usuario ${etiqueta}`,
      antes: antes ? snapshotUsuario(antes) : null,
      despues: { activo: false },
      ip: extractClientIp(req),
    });
    return json({ ok: true });
  }),
};

export const authLogin = {
  POST: handle(async (req) => {
    const dto = loginSchema.parse(await readJson(req));
    const sesion = await makeIdentity().iniciarSesion.ejecutar(dto);
    await makeAuditoriaRecorder().registrar({
      usuarioId: sesion.usuario.id,
      usuarioNombre: nombreUsuario(sesion.usuario),
      usuarioRol: sesion.usuario.rol,
      accion: "LOGIN",
      modulo: "sesiones",
      entidadTipo: "Sesion",
      entidadId: sesion.usuario.id,
      entidadEtiqueta: sesion.usuario.email,
      resumen: `Inició sesión (${sesion.usuario.rol})`,
      antes: null,
      despues: { rol: sesion.usuario.rol, activa: true },
      ip: extractClientIp(req),
    });
    const res = json({ usuario: sesion.usuario, mensaje: "Sesión iniciada" });
    res.headers.set("Set-Cookie", crearSetCookieSesion(sesion.token, sesion.expiraEn));
    return res;
  }),
};

export const authReactivate = {
  POST: handle(async (req) => {
    const dto = loginSchema.parse(await readJson(req));
    const sesion = await makeIdentity().reactivarCuenta.ejecutar(dto);
    await makeAuditoriaRecorder().registrar({
      usuarioId: sesion.usuario.id,
      usuarioNombre: nombreUsuario(sesion.usuario),
      usuarioRol: sesion.usuario.rol,
      accion: "LOGIN",
      modulo: "sesiones",
      entidadTipo: "Sesion",
      entidadId: sesion.usuario.id,
      entidadEtiqueta: sesion.usuario.email,
      resumen: `Reactivó cuenta e inició sesión (${sesion.usuario.rol})`,
      antes: { activo: false },
      despues: { activo: true, activa: true },
      ip: extractClientIp(req),
    });
    const res = json({ usuario: sesion.usuario, mensaje: "Cuenta reactivada" });
    res.headers.set("Set-Cookie", crearSetCookieSesion(sesion.token, sesion.expiraEn));
    return res;
  }),
};

export const authRegister = {
  POST: handle(async (req) => {
    const dto = registroSchema.parse(await readJson(req));
    const sesion = await makeIdentity().registrarUsuario.ejecutar(dto);
    await makeAuditoriaRecorder().registrar({
      usuarioId: sesion.usuario.id,
      usuarioNombre: nombreUsuario(sesion.usuario),
      usuarioRol: sesion.usuario.rol,
      accion: "CREAR",
      modulo: "usuarios",
      entidadTipo: "Usuario",
      entidadId: sesion.usuario.id,
      entidadEtiqueta: nombreUsuario(sesion.usuario),
      resumen: `Registró cuenta (${sesion.usuario.email})`,
      antes: null,
      despues: snapshotUsuario(sesion.usuario),
      ip: extractClientIp(req),
    });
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
        await makeAuditoriaRecorder().registrar({
          usuarioId: actual.usuario.id,
          usuarioNombre: nombreUsuario(actual.usuario),
          usuarioRol: actual.usuario.rol,
          accion: "LOGOUT",
          modulo: "sesiones",
          entidadTipo: "Sesion",
          entidadId: actual.usuario.id,
          entidadEtiqueta: actual.usuario.email,
          resumen: "Cerró sesión",
          antes: { activa: true },
          despues: { activa: false },
          ip: extractClientIp(req),
        });
      }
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
