import { z } from "zod";
import { makeAuditoriaRecorder } from "@/modules/audit";
import { requireRole } from "@/modules/identity";
import { extractClientIp, handle, json, readJson } from "@/shared/presentation/http";
import { makeWorkorders } from "./composition";
import { crearOrdenSchema, ESTADOS_ORDEN } from "./contracts";

const filtrosQuerySchema = z.object({
  q: z.string().optional(),
  estado: z.enum([...ESTADOS_ORDEN, "TODOS"]).optional().catch("TODOS"),
  tecnicoId: z.string().optional(),
  soloHoy: z.string().optional(),
});

export const ordenes = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    const url = new URL(req.url);
    const parsed = filtrosQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      estado: url.searchParams.get("estado") ?? undefined,
      tecnicoId: url.searchParams.get("tecnicoId") ?? undefined,
      soloHoy: url.searchParams.get("soloHoy") ?? undefined,
    });

    return json(
      await makeWorkorders().listarOrdenes.ejecutar(
        {
          q: parsed.q,
          estado: parsed.estado ?? "TODOS",
          tecnicoId: parsed.tecnicoId,
          soloHoy: parsed.soloHoy === "true",
        },
        actor,
      ),
    );
  }),

  POST: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const dto = crearOrdenSchema.parse(await readJson(req));
    const creada = await makeWorkorders().crearOrden.ejecutar(dto, actor);
    const etiqueta = `OS-${creada.numero}`;
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: "CREAR",
      modulo: "ordenes",
      entidadTipo: "OrdenServicio",
      entidadId: creada.id,
      entidadEtiqueta: etiqueta,
      resumen: `Creó la cita ${etiqueta} para ${creada.cliente.nombre}`,
      antes: null,
      despues: {
        numero: creada.numero,
        estado: creada.estado,
        cliente: creada.cliente.nombre,
        servicio: creada.servicio.nombre,
        sede: creada.sede.nombre ?? creada.sede.direccion,
        municipio: creada.sede.municipio,
        tecnico: creada.tecnico ? creada.tecnico.nombre : null,
        fechaProgramada: creada.fechaProgramada,
        valorCotizado: creada.valorCotizado,
        descuentoValor: creada.descuentoValor,
        totalFinal: creada.totalFinal,
        cuponCodigo: creada.cuponCodigo,
        metodoPagoAcordado: creada.metodoPagoAcordado,
        estadoPago: creada.estadoPago,
        valorPagado: creada.valorPagado,
        saldoPendiente: creada.saldoPendiente,
        observaciones: creada.observaciones,
      },
      ip: extractClientIp(req),
    });
    return json(creada, 201);
  }),
};
