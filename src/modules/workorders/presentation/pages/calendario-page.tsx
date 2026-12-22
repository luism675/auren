"use client";

import { useMemo, useState } from "react";
import { useOrdenesCalendario, useTecnicosActivos } from "../hooks/use-ordenes";
import { rangoCalendario } from "../lib/rango-calendario";
import { Calendario, type VistaCalendario } from "../components/calendario-workspace";

export function CalendarioPage() {
  const [vista, setVista] = useState<VistaCalendario>("mes");
  const [fechaReferencia, setFechaReferencia] = useState<Date>(() => new Date());
  const [tecnicoId, setTecnicoId] = useState("");

  const filtros = useMemo(
    () => ({ ...rangoCalendario(vista, fechaReferencia), tecnicoId: tecnicoId || undefined }),
    [vista, fechaReferencia, tecnicoId],
  );
  const { data, isLoading, isPlaceholderData, isError, error, refetch } =
    useOrdenesCalendario(filtros);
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
      isActualizando={isPlaceholderData}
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
