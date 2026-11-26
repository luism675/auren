import { z } from "zod";
import { makeAuditoriaRecorder } from "@/modules/audit";
import { requireRole } from "@/modules/identity";
import { extractClientIp, handle, json, readJson } from "@/shared/presentation/http";
import { makeCatalog, makeServiciosQuery } from "./composition";
import { actualizarServicioSchema, crearServicioSchema, type ServicioDto } from "./contracts";

function snapshotServicio(s: ServicioDto) {
  return {
    nombre: s.nombre,
    descripcion: s.descripcion,
    precioMinM2: s.precioMinM2,
    precioMaxM2: s.precioMaxM2,
    frecuenciaRefuerzoDias: s.frecuenciaRefuerzoDias,
    requiereCertificado: s.requiereCertificado,
    activo: s.activo,
  };
}

const filtrosQuerySchema = z.object({
  q: z.string().optional(),
  estado: z.enum(["TODOS", "ACTIVOS", "INACTIVOS"]).optional().catch(undefined),
  activos: z.string().optional(),
  soloCertificado: z.string().optional(),
});

const idParamSchema = z.object({
  id: z.string().trim().min(1, "Identificador de servicio requerido"),
});

export const servicios = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    const url = new URL(req.url);
    const parsed = filtrosQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      estado: url.searchParams.get("estado") ?? undefined,
      activos: url.searchParams.get("activos") ?? undefined,
      soloCertificado: url.searchParams.get("soloCertificado") ?? undefined,
    });

    const estado = parsed.estado ?? (parsed.activos === "true" ? "ACTIVOS" : "TODOS");
    const soloCertificado = parsed.soloCertificado === "true";

    return json(
      await makeCatalog().listarServicios.ejecutar(
        { q: parsed.q, estado, soloCertificado },
        actor,
      ),
    );
  }),

  POST: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const raw = (await readJson(req)) as Record<string, unknown> | null;
    const normalizado =
      raw && typeof raw === "object" && typeof raw.descripcion === "string" && raw.descripcion.trim() === ""
        ? { ...raw, descripcion: null }
        : raw;
    const dto = crearServicioSchema.parse(normalizado);
    const creado = await makeCatalog().crearServicio.ejecutar(dto, actor);
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: "CREAR",
      modulo: "servicios",
      entidadTipo: "Servicio",
      entidadId: creado.id,
      entidadEtiqueta: creado.nombre,
      resumen: `Creó el servicio ${creado.nombre}`,
      antes: null,
      despues: snapshotServicio(creado),
      ip: extractClientIp(req),
    });
    return json(creado, 201);
  }),
};

export const servicioPorId = {
  PATCH: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = actualizarServicioSchema.parse(await readJson(req));
    const antes = await makeServiciosQuery().obtener(id).catch(() => null);
    const actualizado = await makeCatalog().actualizarServicio.ejecutar(id, dto, actor);
    const cambioEstado = antes !== null && antes.activo !== actualizado.activo;
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: cambioEstado ? "ESTADO" : "ACTUALIZAR",
      modulo: "servicios",
      entidadTipo: "Servicio",
      entidadId: actualizado.id,
      entidadEtiqueta: actualizado.nombre,
      resumen: cambioEstado
        ? `${actualizado.activo ? "Activó" : "Desactivó"} el servicio ${actualizado.nombre}`
        : `Actualizó el servicio ${actualizado.nombre}`,
      antes: antes ? snapshotServicio(antes) : null,
      despues: snapshotServicio(actualizado),
      ip: extractClientIp(req),
    });
    return json(actualizado);
  }),
};
