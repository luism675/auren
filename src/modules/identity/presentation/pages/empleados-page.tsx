"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { Search, SearchX, UserPlus, Users, X } from "lucide-react";
import type { FiltrosUsuarios, Rol, UsuarioDto } from "../../contracts";
import { useUsuarios } from "../hooks/use-usuarios";
import { ModalEliminarEmpleado } from "../components/modal-eliminar-empleado";
import {
  ModalConfirmarEstadoEmpleado,
  ModalCrearEmpleado,
} from "../components/modal-empleado";
import {
  KpiCardsEmpleadosSkeleton,
  ResumenKpisEmpleados,
} from "../components/resumen-kpis-empleados";
import { TablaEmpleados, TablaEmpleadosSkeleton } from "../components/tabla-empleados";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { EstadoVacio } from "@/shared/presentation/ui/estado-vacio";
import { GrupoPills } from "@/shared/presentation/ui/grupo-pills";
import { Input } from "@/shared/presentation/ui/input";
import { cn } from "@/shared/presentation/ui/utils";

type FiltroRol = Rol | "TODOS";
type FiltroEstado = "TODOS" | "ACTIVOS" | "INACTIVOS";

const OPCIONES_ROL: ReadonlyArray<{ value: FiltroRol; label: string }> = [
  { value: "TODOS", label: "Todos" },
  { value: "ADMIN", label: "Administradores" },
  { value: "ASESOR", label: "Asesores" },
  { value: "TECNICO", label: "Operarios" },
];

const OPCIONES_ESTADO: ReadonlyArray<{ value: FiltroEstado; label: string }> = [
  { value: "TODOS", label: "Todos" },
  { value: "ACTIVOS", label: "Activos" },
  { value: "INACTIVOS", label: "Inactivos" },
];

export function EmpleadosPage() {
  const searchId = useId();
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [rol, setRol] = useState<FiltroRol>("TODOS");
  const [estado, setEstado] = useState<FiltroEstado>("TODOS");
  const [crearAbierto, setCrearAbierto] = useState(false);
  const [empleadoEstado, setEmpleadoEstado] = useState<UsuarioDto | null>(null);
  const [empleadoEliminar, setEmpleadoEliminar] = useState<UsuarioDto | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setBusquedaDebounced(busqueda), 200);
    return () => clearTimeout(timer);
  }, [busqueda]);

  const filtros = useMemo<FiltrosUsuarios>(() => {
    const q = busquedaDebounced.trim() || undefined;
    if (!q && rol === "TODOS" && estado === "TODOS") return {};
    return { q, rol, estado };
  }, [busquedaDebounced, rol, estado]);

  const resumenQuery = useUsuarios({});
  const listaQuery = useUsuarios(filtros);

  const hayFiltros = busqueda.trim().length > 0 || rol !== "TODOS" || estado !== "TODOS";
  const todos = resumenQuery.data ?? [];
  const items = listaQuery.data ?? [];
  const hayModalAbierto =
    crearAbierto || empleadoEstado !== null || empleadoEliminar !== null;

  const errorMessage =
    listaQuery.error instanceof ApiError
      ? listaQuery.error.message
      : "No pudimos cargar el equipo de trabajo. Revisa tu conexión e intenta de nuevo.";

  function limpiarFiltros() {
    setBusqueda("");
    setBusquedaDebounced("");
    setRol("TODOS");
    setEstado("TODOS");
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
            Empleados
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {resumenQuery.data && listaQuery.data ? (
              hayFiltros ? (
                <>
                  <span className="font-medium text-foreground tabular-nums">{items.length}</span> de{" "}
                  <span className="tabular-nums">{todos.length}</span>{" "}
                  {todos.length === 1 ? "empleado" : "empleados"}
                </>
              ) : (
                <>
                  <span className="font-medium text-foreground tabular-nums">{todos.length}</span>{" "}
                  {todos.length === 1 ? "empleado registrado" : "empleados registrados"}
                </>
              )
            ) : (
              "Administradores, asesores y operarios del equipo"
            )}
          </p>
        </div>

        <Button onClick={() => setCrearAbierto(true)} className="w-full sm:w-auto">
          <UserPlus className="size-4 shrink-0" aria-hidden="true" />
          <span>Crear empleado</span>
        </Button>
      </div>

      {resumenQuery.isLoading ? (
        <KpiCardsEmpleadosSkeleton />
      ) : !resumenQuery.isError ? (
        <ResumenKpisEmpleados usuarios={todos} />
      ) : null}

      <div className="flex shrink-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="relative flex-1">
          <label htmlFor={searchId} className="sr-only">
            Buscar empleados
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id={searchId}
            type="text"
            inputMode="search"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar por nombre, apellido, correo o teléfono..."
            className={cn("pl-10", busqueda ? "pr-9" : "")}
          />
          {busqueda ? (
            <button
              type="button"
              onClick={() => {
                setBusqueda("");
                setBusquedaDebounced("");
              }}
              aria-label="Limpiar búsqueda"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-muted-foreground transition-[opacity,transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] starting:scale-95 starting:opacity-0 motion-reduce:starting:scale-100 active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <GrupoPills label="Filtrar por rol" opciones={OPCIONES_ROL} valor={rol} onChange={setRol} />
          <GrupoPills
            label="Filtrar por estado"
            opciones={OPCIONES_ESTADO}
            valor={estado}
            onChange={setEstado}
          />
        </div>
      </div>

      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-hidden transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
          listaQuery.isPlaceholderData && "opacity-65",
        )}
      >
        {listaQuery.isLoading ? (
          <TablaEmpleadosSkeleton />
        ) : listaQuery.isError ? (
          <EstadoError
            mensaje={errorMessage}
            onReintentar={() => {
              void listaQuery.refetch();
              void resumenQuery.refetch();
            }}
          />
        ) : items.length === 0 && !hayFiltros ? (
          <EstadoVacio
            icon={<Users className="size-5" aria-hidden="true" />}
            titulo="Aún no hay empleados"
            descripcion="Crea el primer administrador, asesor u operario para organizar el equipo."
            accion={
              <Button onClick={() => setCrearAbierto(true)}>
                <UserPlus className="size-4 shrink-0" aria-hidden="true" />
                <span>Crear empleado</span>
              </Button>
            }
          />
        ) : items.length === 0 && hayFiltros ? (
          <EstadoVacio
            icon={<SearchX className="size-5" aria-hidden="true" />}
            titulo="Sin coincidencias"
            descripcion="Prueba cambiando los términos de búsqueda o quitando los filtros."
            accion={
              <Button variant="outline" onClick={limpiarFiltros}>
                Limpiar filtros
              </Button>
            }
          />
        ) : (
          <TablaEmpleados
            items={items}
            hayModalAbierto={hayModalAbierto}
            onToggleActivo={setEmpleadoEstado}
            onEliminar={setEmpleadoEliminar}
          />
        )}
      </div>

      <ModalCrearEmpleado open={crearAbierto} onClose={() => setCrearAbierto(false)} />
      <ModalConfirmarEstadoEmpleado
        empleado={empleadoEstado}
        onClose={() => setEmpleadoEstado(null)}
      />
      <ModalEliminarEmpleado
        empleado={empleadoEliminar}
        onClose={() => setEmpleadoEliminar(null)}
      />
    </section>
  );
}
