import { makeAuditoriaRecorder, type RegistrarAuditoriaInput } from "@/modules/audit";
import type { Actor } from "@/shared/application/actor";
import type { UsuarioDto } from "./contracts";

const snapshot = (u: UsuarioDto) => ({
  nombre: u.nombre,
  apellido: u.apellido,
  email: u.email,
  telefono: u.telefono,
  rol: u.rol,
  activo: u.activo,
});

const nombre = (u: UsuarioDto) => `${u.nombre} ${u.apellido}`.trim();

const registrar = (input: RegistrarAuditoriaInput) => makeAuditoriaRecorder().registrar(input);

export async function auditarUsuarioCreado(actor: Actor, creado: UsuarioDto, ip: string) {
  const etiqueta = nombre(creado);
  await registrar({
    usuarioId: actor.id,
    usuarioRol: actor.rol,
    accion: "CREAR",
    modulo: "usuarios",
    entidadTipo: "Usuario",
    entidadId: creado.id,
    entidadEtiqueta: etiqueta,
    resumen: `Creó el usuario ${etiqueta} (${creado.rol})`,
    antes: null,
    despues: snapshot(creado),
    ip,
  });
}

export async function auditarUsuarioActualizado(
  actor: Actor,
  antes: UsuarioDto | null,
  actualizado: UsuarioDto,
  ip: string,
) {
  const etiqueta = nombre(actualizado);
  const cambioEstado = antes !== null && antes.activo !== actualizado.activo;
  const accion = cambioEstado ? "ESTADO" : "ACTUALIZAR";
  const resumen = cambioEstado
    ? `${actualizado.activo ? "Activó" : "Desactivó"} al usuario ${etiqueta}`
    : `Actualizó al usuario ${etiqueta}`;
  await registrar({
    usuarioId: actor.id,
    usuarioRol: actor.rol,
    accion,
    modulo: "usuarios",
    entidadTipo: "Usuario",
    entidadId: actualizado.id,
    entidadEtiqueta: etiqueta,
    resumen,
    antes: antes ? snapshot(antes) : null,
    despues: snapshot(actualizado),
    ip,
  });
}

export async function auditarUsuarioEliminado(
  actor: Actor,
  id: string,
  antes: UsuarioDto | null,
  permanente: boolean,
  ip: string,
) {
  const etiqueta = antes ? nombre(antes) : id;
  await registrar({
    usuarioId: actor.id,
    usuarioRol: actor.rol,
    accion: "ELIMINAR",
    modulo: "usuarios",
    entidadTipo: "Usuario",
    entidadId: id,
    entidadEtiqueta: etiqueta,
    resumen: permanente ? `Eliminó permanentemente al usuario ${etiqueta}` : `Desactivó al usuario ${etiqueta}`,
    antes: antes ? snapshot(antes) : null,
    despues: { activo: false },
    ip,
  });
}

export async function auditarEventoSesion(
  evento: "LOGIN" | "REACTIVAR" | "REGISTRO" | "LOGOUT",
  usuario: UsuarioDto,
  ip: string,
) {
  const etiqueta = nombre(usuario);
  const base = { usuarioId: usuario.id, usuarioNombre: etiqueta, usuarioRol: usuario.rol, ip };
  if (evento === "REGISTRO") {
    return registrar({
      ...base,
      accion: "CREAR",
      modulo: "usuarios",
      entidadTipo: "Usuario",
      entidadId: usuario.id,
      entidadEtiqueta: etiqueta,
      resumen: `Registró cuenta (${usuario.email})`,
      antes: null,
      despues: snapshot(usuario),
    });
  }
  const esLogout = evento === "LOGOUT";
  const resumen =
    evento === "REACTIVAR"
      ? `Reactivó cuenta e inició sesión (${usuario.rol})`
      : esLogout
        ? "Cerró sesión"
        : `Inició sesión (${usuario.rol})`;
  return registrar({
    ...base,
    accion: esLogout ? "LOGOUT" : "LOGIN",
    modulo: "sesiones",
    entidadTipo: "Sesion",
    entidadId: usuario.id,
    entidadEtiqueta: usuario.email,
    resumen,
    antes: evento === "REACTIVAR" ? { activo: false } : esLogout ? { activa: true } : null,
    despues: evento === "REACTIVAR" ? { activo: true, activa: true } : { rol: usuario.rol, activa: !esLogout },
  });
}

export async function auditarMiCuenta(
  tipo: "PASSWORD" | "PERFIL" | "ELIMINAR",
  actor: Actor,
  ip: string,
  datos: { antes?: UsuarioDto | null; despues?: UsuarioDto; permanente?: boolean } = {},
) {
  const ref = datos.despues ?? datos.antes ?? null;
  const etiqueta = ref ? nombre(ref) : actor.id;
  const esPerfil = tipo === "PERFIL" && datos.despues;
  const resumen =
    tipo === "PASSWORD"
      ? "Cambió la contraseña de su cuenta"
      : esPerfil
        ? "Actualizó su perfil"
        : datos.permanente
          ? "Eliminó permanentemente su cuenta"
          : "Desactivó su cuenta";
  await registrar({
    usuarioId: actor.id,
    usuarioNombre: ref ? nombre(ref) : undefined,
    usuarioRol: actor.rol,
    accion: tipo === "ELIMINAR" ? "ELIMINAR" : "ACTUALIZAR",
    modulo: "usuarios",
    entidadTipo: "Usuario",
    entidadId: actor.id,
    entidadEtiqueta: etiqueta,
    resumen,
    antes: tipo === "PASSWORD" || !datos.antes ? null : snapshot(datos.antes),
    despues: tipo === "PASSWORD" ? { passwordActualizada: true } : esPerfil && datos.despues ? snapshot(datos.despues) : { activo: false },
    ip,
  });
}
