import { z } from "zod";
import { makeAuditoriaRecorder } from "@/modules/audit";
import { requireRole } from "@/modules/identity";
import { extractClientIp, handle, json, readJson } from "@/shared/presentation/http";
import { makeCustomers } from "./composition";
import {
  actualizarClienteSchema,
  crearClienteSchema,
  type ClienteResumenDto,
  TIPOS_CLIENTE,
} from "./contracts";

function etiquetaCliente(c: ClienteResumenDto): string {
  if (c.tipo === "EMPRESA" && c.razonSocial) return c.razonSocial;
  return `${c.nombre}${c.apellido ? ` ${c.apellido}` : ""}`.trim();
}

function snapshotCliente(c: ClienteResumenDto): Record<string, string | number | boolean | null> {
  const snapshot: Record<string, string | number | boolean | null> = {
    tipo: c.tipo,
    nombre: c.nombre,
    apellido: c.apellido,
    razonSocial: c.razonSocial,
    documento: c.documento,
    telefono: c.telefono,
    correo: c.correo,
    aceptaContacto: c.aceptaContacto,
    notas: c.notas,
    sedesCount: c.sedes.length,
  };

  c.sedes.forEach((sede, index) => {
    const n = index + 1;
    snapshot[`sede_${n}_nombre`] = sede.nombre;
    snapshot[`sede_${n}_direccion`] = sede.direccion;
    snapshot[`sede_${n}_barrio`] = sede.barrio;
    snapshot[`sede_${n}_municipio`] = sede.municipio;
    snapshot[`sede_${n}_tipoLugar`] = sede.tipoLugar;
    snapshot[`sede_${n}_areaM2`] = sede.areaM2;
    snapshot[`sede_${n}_linkMaps`] = sede.linkMaps;
    snapshot[`sede_${n}_contactoNombre`] = sede.contactoNombre;
    snapshot[`sede_${n}_contactoTelefono`] = sede.contactoTelefono;
    snapshot[`sede_${n}_notas`] = sede.notas;
    snapshot[`sede_${n}_activa`] = sede.activa;
  });

  return snapshot;
}

const filtrosQuerySchema = z.object({
  q: z.string().optional(),
  tipo: z
    .enum([...TIPOS_CLIENTE, "TODOS"])
    .optional()
    .catch("TODOS"),
  consentimiento: z.enum(["TODOS", "SI"]).optional().catch("TODOS"),
  municipio: z.string().optional(),
  barrio: z.string().optional(),
});

const idParamSchema = z.object({ id: z.string().min(1) });

export const clientes = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const url = new URL(req.url);
    const parsed = filtrosQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      tipo: url.searchParams.get("tipo") ?? undefined,
      consentimiento: url.searchParams.get("consentimiento") ?? undefined,
      municipio: url.searchParams.get("municipio") ?? undefined,
      barrio: url.searchParams.get("barrio") ?? undefined,
    });

    return json(
      await makeCustomers().listarClientes.ejecutar(
        {
          q: parsed.q,
          tipo: parsed.tipo ?? "TODOS",
          consentimiento: parsed.consentimiento ?? "TODOS",
          municipio: parsed.municipio,
          barrio: parsed.barrio,
        },
        actor,
      ),
    );
  }),

  POST: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const dto = crearClienteSchema.parse(await readJson(req));
    const creado = await makeCustomers().crearCliente.ejecutar(dto, actor);
    const etiqueta = etiquetaCliente(creado);
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: "CREAR",
      modulo: "clientes",
      entidadTipo: "Cliente",
      entidadId: creado.id,
      entidadEtiqueta: etiqueta,
      resumen: `Creó el cliente ${etiqueta}`,
      antes: null,
      despues: snapshotCliente(creado),
      ip: extractClientIp(req),
    });
    return json(creado, 201);
  }),
};

export const clientePorId = {
  GET: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    return json(await makeCustomers().obtenerCliente.ejecutar(id, actor));
  }),

  PATCH: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = actualizarClienteSchema.parse(await readJson(req));
    const app = makeCustomers();
    const antes = await app.obtenerCliente.ejecutar(id, actor).catch(() => null);
    const actualizado = await app.actualizarCliente.ejecutar(id, dto, actor);
    const etiqueta = etiquetaCliente(actualizado);
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: "ACTUALIZAR",
      modulo: "clientes",
      entidadTipo: "Cliente",
      entidadId: actualizado.id,
      entidadEtiqueta: etiqueta,
      resumen: `Actualizó el cliente ${etiqueta}`,
      antes: antes ? snapshotCliente(antes) : null,
      despues: snapshotCliente(actualizado),
      ip: extractClientIp(req),
    });
    return json(actualizado);
  }),

  DELETE: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const app = makeCustomers();
    const antes = await app.obtenerCliente.ejecutar(id, actor).catch(() => null);
    await app.archivarCliente.ejecutar(id, actor);
    const etiqueta = antes ? etiquetaCliente(antes) : id;
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: "ELIMINAR",
      modulo: "clientes",
      entidadTipo: "Cliente",
      entidadId: id,
      entidadEtiqueta: etiqueta,
      resumen: `Archivó el cliente ${etiqueta}`,
      antes: antes ? snapshotCliente(antes) : null,
      despues: { activo: false },
      ip: extractClientIp(req),
    });
    return json({ ok: true });
  }),
};
