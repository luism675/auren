import { z } from "zod";
import { makeAuditoriaRecorder, type RegistrarAuditoriaInput } from "@/modules/audit";
import { requireRole } from "@/modules/identity";
import { extractClientIp, handle, json, readJson } from "@/shared/presentation/http";
import { makeRetention } from "./composition";
import { actualizarReferidoSchema, ESTADOS_REFERIDO } from "./contracts";

const idParamSchema = z.object({
  id: z.string().trim().min(1, "Identificador requerido"),
});

const porVencerQuerySchema = z.object({
  q: z.string().optional(),
  ventana: z.enum(["TODOS", "VENCIDOS", "7_DIAS", "30_DIAS"]).optional().catch("TODOS"),
});

const valoracionesQuerySchema = z.object({
  q: z.string().optional(),
  filtro: z
    .enum(["TODAS", "SIN_ATENDER", "INCONFORMES", "ATENDIDAS"])
    .optional()
    .catch("TODAS"),
});

const referidosQuerySchema = z.object({
  q: z.string().optional(),
  estado: z
    .enum([...ESTADOS_REFERIDO, "TODOS"])
    .optional()
    .catch("TODOS"),
});

const MODULO_RETENCION: RegistrarAuditoriaInput["modulo"] = "retencion";

export const retencionPorVencer = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const url = new URL(req.url);
    const filtros = porVencerQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      ventana: url.searchParams.get("ventana") ?? undefined,
    });
    return json(await makeRetention().listarPorVencer.ejecutar(filtros, actor));
  }),
};

export const retencionValoraciones = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const url = new URL(req.url);
    const filtros = valoracionesQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      filtro: url.searchParams.get("filtro") ?? undefined,
    });
    return json(await makeRetention().listarValoraciones.ejecutar(filtros, actor));
  }),
};

export const valoracionAtender = {
  PATCH: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const app = makeRetention();
    const antes = await app.listarValoraciones
      .ejecutar({ filtro: "TODAS" }, actor)
      .then((res) => res.items.find((item) => item.id === id) ?? null)
      .catch(() => null);
    const actualizada = await app.atenderValoracion.ejecutar(id, actor);
    const etiqueta = `OS-${actualizada.ordenNumero} · ${actualizada.clienteNombre}`;
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: "ESTADO",
      modulo: MODULO_RETENCION,
      entidadTipo: "Valoracion",
      entidadId: actualizada.id,
      entidadEtiqueta: etiqueta,
      resumen: `Marcó como atendida la valoración de ${etiqueta}`,
      antes: antes
        ? {
            atendidaEn: antes.atendidaEn,
            conforme: antes.conforme,
            puntaje: antes.puntaje,
          }
        : null,
      despues: {
        atendidaEn: actualizada.atendidaEn,
        conforme: actualizada.conforme,
        puntaje: actualizada.puntaje,
      },
      ip: extractClientIp(req),
    });
    return json(actualizada);
  }),
};

export const referidos = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const url = new URL(req.url);
    const filtros = referidosQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      estado: url.searchParams.get("estado") ?? undefined,
    });
    return json(await makeRetention().listarReferidos.ejecutar(filtros, actor));
  }),
};

export const referidoPorId = {
  PATCH: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = actualizarReferidoSchema.parse(await readJson(req));
    const app = makeRetention();
    const antes = await app.listarReferidos
      .ejecutar({ estado: "TODOS" }, actor)
      .then((res) => res.items.find((item) => item.id === id) ?? null)
      .catch(() => null);
    const actualizado = await app.actualizarReferido.ejecutar(id, dto, actor);
    const etiqueta = `${actualizado.nombre} (${actualizado.telefono})`;
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: "ACTUALIZAR",
      modulo: MODULO_RETENCION,
      entidadTipo: "Referido",
      entidadId: actualizado.id,
      entidadEtiqueta: etiqueta,
      resumen: `Actualizó el referido ${actualizado.nombre} a ${actualizado.estado}`,
      antes: antes
        ? {
            estado: antes.estado,
            recompensaEntregada: antes.recompensaEntregada,
            notas: antes.notas,
          }
        : null,
      despues: {
        estado: actualizado.estado,
        recompensaEntregada: actualizado.recompensaEntregada,
        notas: actualizado.notas,
      },
      ip: extractClientIp(req),
    });
    return json(actualizado);
  }),
};
