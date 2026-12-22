import { normalizarBusqueda } from "@/shared/domain/search-text";
import { Prisma } from "@/shared/infrastructure/prisma/generated/client";
import { contieneTexto } from "@/shared/infrastructure/prisma/search-sql";
import { limitesPorVencer } from "../domain/expiring-client";
import type { CriteriosBusquedaPorVencer } from "../domain/expiring-client-repository";

// Alias comunes: o = orden, c = cliente, v = valoración.

/** Nombre visible del cliente: las empresas no usan apellido. */
export const NOMBRE_CLIENTE = Prisma.sql`CASE WHEN c.tipo = 'EMPRESA' THEN c.nombre ELSE concat_ws(' ', c.nombre, c.apellido) END`;

export const ORDENES_CON_CLIENTE = Prisma.sql`ordenes_servicio o JOIN clientes c ON c.id = o."clienteId"`;

/** Mismo criterio que `Valoracion.esInconforme`. */
export const VALORACION_INCONFORME = Prisma.sql`(NOT v.conforme OR v.puntaje <= 3)`;

/** Las columnas son `timestamp` en UTC; el texto evita conversiones por zona horaria. */
function instante(fecha: Date): Prisma.Sql {
  return Prisma.sql`${fecha.toISOString()}::timestamp`;
}

/** Orden vigente con refuerzo vencido o próximo y sin otro refuerzo ya programado. */
export function esPorVencer(ahora: Date): Prisma.Sql {
  return Prisma.sql`o."deletedAt" IS NULL
    AND o.estado <> 'CANCELADA'
    AND o."proximaVisita" <= ${instante(limitesPorVencer(ahora).tope)}
    AND c."deletedAt" IS NULL
    AND NOT EXISTS (
      SELECT 1 FROM ordenes_servicio refuerzo
      WHERE refuerzo."ordenOrigenId" = o.id
        AND refuerzo."deletedAt" IS NULL
        AND refuerzo.estado <> 'CANCELADA'
    )`;
}

/** Ventana de días de Bogotá sobre la próxima visita. */
export function enVentana(ventana: CriteriosBusquedaPorVencer["ventana"], ahora: Date): Prisma.Sql {
  const { hoy, finSieteDias, finTreintaDias } = limitesPorVencer(ahora);
  if (ventana === "VENCIDOS") return Prisma.sql`o."proximaVisita" < ${instante(hoy)}`;
  if (ventana !== "7_DIAS" && ventana !== "30_DIAS") return Prisma.sql`TRUE`;
  const fin = ventana === "7_DIAS" ? finSieteDias : finTreintaDias;
  return Prisma.sql`o."proximaVisita" >= ${instante(hoy)} AND o."proximaVisita" < ${instante(fin)}`;
}

export interface CamposBusqueda {
  textos?: Prisma.Sql[];
  telefono?: Prisma.Sql;
  /** Número de orden; se busca como `#123`. */
  numero?: Prisma.Sql;
  /** Columna con el id del servicio. */
  servicioId?: Prisma.Sql;
  /** Columna con el id del técnico. */
  tecnicoId?: Prisma.Sql;
}

/**
 * `AND (...)` con los campos donde se busca, o vacío si no hay texto. Servicios y técnicos son
 * pocos: se buscan en su tabla una vez, no en cada fila.
 */
export function condicionBusqueda(q: string | undefined, campos: CamposBusqueda): Prisma.Sql {
  const texto = q?.trim() ?? "";
  if (!texto) return Prisma.empty;

  const condiciones: Prisma.Sql[] = [];
  if (campos.numero) {
    condiciones.push(Prisma.sql`strpos('#' || ${campos.numero}, ${normalizarBusqueda(texto)}) > 0`);
  }
  if (campos.telefono) {
    const digitos = texto.replace(/\D/g, "") || texto;
    condiciones.push(Prisma.sql`strpos(${campos.telefono}, ${digitos}) > 0`);
  }
  if (campos.servicioId) {
    condiciones.push(
      Prisma.sql`${campos.servicioId} IN (SELECT s.id FROM servicios s WHERE ${contieneTexto(Prisma.sql`s.nombre`, texto)})`,
    );
  }
  if (campos.tecnicoId) {
    condiciones.push(
      Prisma.sql`${campos.tecnicoId} IN (SELECT t.id FROM usuarios t WHERE ${contieneTexto(Prisma.sql`t.nombre || ' ' || t.apellido`, texto)})`,
    );
  }
  for (const columna of campos.textos ?? []) condiciones.push(contieneTexto(columna, texto));
  return Prisma.sql`AND (${Prisma.join(condiciones, " OR ")})`;
}
