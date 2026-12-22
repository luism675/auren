import { makeAuditoriaRecorder, type RegistrarAuditoriaInput } from "@/modules/audit";
import type { Actor } from "@/shared/application/actor";
import type { EvidenciaDto, OrdenListaDto } from "./contracts";

function snapshotOrden(o: OrdenListaDto) {
  return {
    numero: o.numero,
    estado: o.estado,
    cliente: o.cliente.nombre,
    servicio: o.servicio.nombre,
    sede: o.sede.nombre ?? o.sede.direccion,
    municipio: o.sede.municipio,
    tecnico: o.tecnico ? o.tecnico.nombre : null,
    fechaProgramada: o.fechaProgramada,
    inicioReal: o.inicioReal ?? null,
    finReal: o.finReal ?? null,
    valorCotizado: o.valorCotizado,
    descuentoValor: o.descuentoValor,
    totalFinal: o.totalFinal,
    cuponCodigo: o.cuponCodigo,
    metodoPagoAcordado: o.metodoPagoAcordado,
    estadoPago: o.estadoPago,
    valorPagado: o.valorPagado,
    saldoPendiente: o.saldoPendiente,
    observaciones: o.observaciones,
    observacionFinal: o.observacionFinal ?? null,
    notaPago: o.notaPago ?? null,
    proximaVisita: o.proximaVisita,
  };
}

const registrar = (input: RegistrarAuditoriaInput) => makeAuditoriaRecorder().registrar(input);

export async function auditarOrdenCreada(actor: Actor, creada: OrdenListaDto, ip: string) {
  const etiqueta = `OS-${creada.numero}`;
  await registrar({
    usuarioId: actor.id,
    usuarioRol: actor.rol,
    accion: "CREAR",
    modulo: "ordenes",
    entidadTipo: "OrdenServicio",
    entidadId: creada.id,
    entidadEtiqueta: etiqueta,
    resumen: `Creó la cita ${etiqueta} para ${creada.cliente.nombre}`,
    antes: null,
    despues: snapshotOrden(creada),
    ip,
  });
}

export async function auditarOrdenActualizada(
  actor: Actor,
  antes: OrdenListaDto | null,
  actualizada: OrdenListaDto,
  ip: string,
) {
  const etiqueta = `OS-${actualizada.numero}`;
  await registrar({
    usuarioId: actor.id,
    usuarioRol: actor.rol,
    accion: "ACTUALIZAR",
    modulo: "ordenes",
    entidadTipo: "OrdenServicio",
    entidadId: actualizada.id,
    entidadEtiqueta: etiqueta,
    resumen: `Actualizó la cita ${etiqueta}`,
    antes: antes ? snapshotOrden(antes) : null,
    despues: snapshotOrden(actualizada),
    ip,
  });
}

export async function auditarEstadoOrden(
  actor: Actor,
  verbo: string,
  antes: OrdenListaDto | null,
  actualizada: OrdenListaDto,
  ip: string,
) {
  const etiqueta = `OS-${actualizada.numero}`;
  await registrar({
    usuarioId: actor.id,
    usuarioRol: actor.rol,
    accion: "ESTADO",
    modulo: "ordenes",
    entidadTipo: "OrdenServicio",
    entidadId: actualizada.id,
    entidadEtiqueta: etiqueta,
    resumen: `${verbo} la cita ${etiqueta}`,
    antes: antes ? snapshotOrden(antes) : null,
    despues: snapshotOrden(actualizada),
    ip,
  });
}

export async function auditarEvidenciaSubida(
  actor: Actor,
  orden: OrdenListaDto | null,
  evidencia: EvidenciaDto,
  ip: string,
) {
  const etiqueta = orden ? `OS-${orden.numero}` : evidencia.ordenId;
  await registrar({
    usuarioId: actor.id,
    usuarioRol: actor.rol,
    accion: "ACTUALIZAR",
    modulo: "ordenes",
    entidadTipo: "OrdenServicio",
    entidadId: orden?.id ?? evidencia.ordenId,
    entidadEtiqueta: etiqueta,
    resumen: `Subió evidencia (${evidencia.tipo}) a la cita ${etiqueta}`,
    antes: null,
    despues: {
      evidenciaId: evidencia.id,
      tipo: evidencia.tipo,
      ruta: evidencia.ruta,
    },
    ip,
  });
}

export async function auditarEvidenciaEliminada(
  actor: Actor,
  orden: OrdenListaDto | null,
  evidencia: { id: string; ordenId: string; tipo: string; ruta: string },
  ip: string,
) {
  const etiqueta = orden ? `OS-${orden.numero}` : evidencia.ordenId;
  await registrar({
    usuarioId: actor.id,
    usuarioRol: actor.rol,
    accion: "ELIMINAR",
    modulo: "ordenes",
    entidadTipo: "OrdenServicio",
    entidadId: orden?.id ?? evidencia.ordenId,
    entidadEtiqueta: etiqueta,
    resumen: `Eliminó evidencia (${evidencia.tipo}) de la cita ${etiqueta}`,
    antes: {
      evidenciaId: evidencia.id,
      tipo: evidencia.tipo,
      ruta: evidencia.ruta,
    },
    despues: null,
    ip,
  });
}
