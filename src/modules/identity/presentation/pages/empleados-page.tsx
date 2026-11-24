"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { Search, SearchX, ShieldCheck, UserCog, UserPlus, Users, Wrench, X, type LucideIcon } from "lucide-react";
import type { FiltrosUsuarios, Rol, UsuarioDto } from "../../contracts";
import { useUsuarios } from "../hooks/use-usuarios";
import { ModalEliminarEmpleado } from "../components/modal-eliminar-empleado";
import { ModalConfirmarEstadoEmpleado, ModalEmpleadoForm } from "../components/modal-empleado";
import { TablaEmpleados, TablaEmpleadosSkeleton } from "../components/tabla-empleados";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { Card, CardContent } from "@/shared/presentation/ui/card";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { EstadoVacio } from "@/shared/presentation/ui/estado-vacio";
import { Input } from "@/shared/presentation/ui/input";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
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

function KpiCard({ label, valor, detalle, icon: Icon }: {
  label: string; valor: number; detalle: string; icon: LucideIcon;
}) {
  return (
    <Card>
      <CardContent className="p-5 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-foreground tabular-nums">{valor}</p>
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">{detalle}</p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-primary">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function KpiCardsSkeleton() {
  return (
    <div className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
      {[0, 1, 2, 3].map((index) => (
        <Card key={index}>
          <CardContent className="p-5 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2.5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-3.5 w-24" />
              </div>
              <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function GrupoPills<T extends string>({ label, opciones, valor, onChange }: {
  label: string;
  opciones: ReadonlyArray<{ value: T; label: string }>;
  valor: T;
  onChange: (next: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-wrap items-center gap-0.5 rounded-xl border border-border bg-card p-1 shadow-xs"
    >
      {opciones.map((opcion) => {
        const activo = valor === opcion.value;
        return (
          <button
            key={opcion.value}
            type="button"
            aria-pressed={activo}
            onClick={() => onChange(opcion.value)}
            className={cn(
              "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              activo ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-surface-subtle/60 hover:text-foreground",
            )}
          >
            {opcion.label}
          </button>
        );
      })}
    </div>
  );
}

function resumenPorRol(usuarios: UsuarioDto[], rol?: Rol) {
  const subset = rol ? usuarios.filter((u) => u.rol === rol) : usuarios;
  const activos = subset.filter((u) => u.activo).length;
  return { total: subset.length, detalle: `${activos} ${activos === 1 ? "activo" : "activos"}` };
}

export function EmpleadosPage() {
  const searchId = useId();
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [rol, setRol] = useState<FiltroRol>("TODOS");
  const [estado, setEstado] = useState<FiltroEstado>("TODOS");
  const [modalForm, setModalForm] = useState<{ open: boolean; empleado: UsuarioDto | null }>({ open: false, empleado: null });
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

  const totalEquipo = resumenPorRol(todos);
  const admins = resumenPorRol(todos, "ADMIN");
  const asesores = resumenPorRol(todos, "ASESOR");
  const operarios = resumenPorRol(todos, "TECNICO");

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
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">Empleados</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {resumenQuery.data && listaQuery.data ? (
              hayFiltros ? (
                <>
                  <span className="font-medium text-foreground tabular-nums">{items.length}</span> de{" "}
                  <span className="tabular-nums">{todos.length}</span> {todos.length === 1 ? "empleado" : "empleados"}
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

        <Button onClick={() => setModalForm({ open: true, empleado: null })} className="w-full sm:w-auto">
          <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Crear empleado</span>
        </Button>
      </div>

      {resumenQuery.isLoading ? (
        <KpiCardsSkeleton />
      ) : !resumenQuery.isError ? (
        <div className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="Total equipo" valor={totalEquipo.total} detalle={totalEquipo.detalle} icon={Users} />
          <KpiCard label="Administradores" valor={admins.total} detalle={admins.detalle} icon={ShieldCheck} />
          <KpiCard label="Asesores" valor={asesores.total} detalle={asesores.detalle} icon={UserCog} />
          <KpiCard label="Operarios" valor={operarios.total} detalle={operarios.detalle} icon={Wrench} />
        </div>
      ) : null}

      <div className="flex shrink-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="relative flex-1">
          <label htmlFor={searchId} className="sr-only">Buscar empleados</label>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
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
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-muted-foreground transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <GrupoPills label="Filtrar por rol" opciones={OPCIONES_ROL} valor={rol} onChange={setRol} />
          <GrupoPills label="Filtrar por estado" opciones={OPCIONES_ESTADO} valor={estado} onChange={setEstado} />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {listaQuery.isLoading ? (
          <TablaEmpleadosSkeleton />
        ) : listaQuery.isError ? (
          <EstadoError mensaje={errorMessage} onReintentar={() => { void listaQuery.refetch(); void resumenQuery.refetch(); }} />
        ) : items.length === 0 && !hayFiltros ? (
          <EstadoVacio
            icon={<Users className="h-5 w-5" aria-hidden="true" />}
            titulo="Aún no hay empleados"
            descripcion="Crea el primer administrador, asesor u operario para organizar el equipo."
            accion={
              <Button onClick={() => setModalForm({ open: true, empleado: null })}>
                <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Crear empleado</span>
              </Button>
            }
          />
        ) : items.length === 0 && hayFiltros ? (
          <EstadoVacio
            icon={<SearchX className="h-5 w-5" aria-hidden="true" />}
            titulo="Sin coincidencias"
            descripcion="Prueba cambiando los términos de búsqueda o quitando los filtros."
            accion={<Button variant="outline" onClick={limpiarFiltros}>Limpiar filtros</Button>}
          />
        ) : (
          <TablaEmpleados
            items={items}
            onEditar={(usuario) => setModalForm({ open: true, empleado: usuario })}
            onToggleActivo={setEmpleadoEstado}
            onEliminar={setEmpleadoEliminar}
          />
        )}
      </div>

      <ModalEmpleadoForm open={modalForm.open} empleado={modalForm.empleado} onClose={() => setModalForm({ open: false, empleado: null })} />
      <ModalConfirmarEstadoEmpleado empleado={empleadoEstado} onClose={() => setEmpleadoEstado(null)} />
      <ModalEliminarEmpleado empleado={empleadoEliminar} onClose={() => setEmpleadoEliminar(null)} />
    </section>
  );
}
