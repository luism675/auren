"use client";

import { useMemo, useState } from "react";
import type { FiltrosOrdenes } from "../../contracts";
import { useOrdenes, useTecnicosActivos } from "../hooks/use-ordenes";
import { Calendario, type VistaCalendario } from "../components/calendario-workspace";

export function CalendarioPage() {
  const [vista, setVista] = useState<VistaCalendario>("mes");
  const [fechaReferencia, setFechaReferencia] = useState<Date>(() => new Date());
  const [tecnicoId, setTecnicoId] = useState("");

  const filtros = useMemo<FiltrosOrdenes>(
    () => ({ tecnicoId: tecnicoId || undefined }),
    [tecnicoId],
  );
  const { data, isLoading, isError, error, refetch } = useOrdenes(filtros);
  const { data: tecnicos = [] } = useTecnicosActivos();

  return (
    <Calendario.Root
      vista={vista}
      onVistaChange={setVista}
      fechaReferencia={fechaReferencia}
      onFechaReferenciaChange={setFechaReferencia}
      tecnicoId={tecnicoId}
      onTecnicoIdChange={setTecnicoId}
      data={data}
      tecnicos={tecnicos}
      isLoading={isLoading}
      isError={isError}
      error={error}
      onReintentar={() => void refetch()}
    >
      <Calendario.Header />
      <Calendario.Toolbar />
      <Calendario.Leyenda />
      <Calendario.Contenido />
      <Calendario.Modal />
    </Calendario.Root>
  );
}
