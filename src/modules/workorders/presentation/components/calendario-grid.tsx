"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, Clock, User } from "lucide-react";
import type { EstadoOrden, OrdenListaDto } from "../../contracts";
import { BadgeEstadoOrden } from "./badge-estado-orden";
import { formatHora } from "@/shared/presentation/format";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"] as const;
const STICKY_HEADER =
  "sticky top-0 z-10 grid grid-cols-7 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]";
const CARD_BTN =
  "w-full cursor-pointer text-left transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-primary/35 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const PILL_BTN =
  "relative flex min-w-[52px] shrink-0 cursor-pointer flex-col items-center gap-0.5 rounded-xl border px-2.5 py-2 text-xs transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export const ESTADO_META: Record<EstadoOrden, { label: string; dotClass: string }> = {
  POR_CONFIRMAR: { label: "Por confirmar", dotClass: "bg-muted-foreground" },
  CONFIRMADA: { label: "Confirmada", dotClass: "bg-info" },
  EN_EJECUCION: { label: "En ejecución", dotClass: "bg-warning" },
  COMPLETADA: { label: "Completada", dotClass: "bg-success" },
  REPROGRAMADA: { label: "Reprogramada", dotClass: "bg-reprogrammed" },
  CANCELADA: { label: "Cancelada", dotClass: "bg-destructive" },
};

const bogotaDayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit" });
const shortMonthFmt = new Intl.DateTimeFormat("es-CO", { month: "short", timeZone: "America/Bogota" });
const fullDayFmt = new Intl.DateTimeFormat("es-CO", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Bogota" });

export const getBogotaDayKey = (date: Date): string => bogotaDayFmt.format(date);
export const dateFromBogotaParts = (y: number, m: number, d: number): Date => new Date(Date.UTC(y, m - 1, d, 17, 0, 0));
export function parseBogotaDayKey(key: string) {
  const [y, m, d] = key.split("-");
  return { year: Number(y ?? 2026), month: Number(m ?? 1), day: Number(d ?? 1) };
}
export function getWeekStartBogota(date: Date): Date {
  const { year, month, day } = parseBogotaDayKey(getBogotaDayKey(date));
  return dateFromBogotaParts(year, month, day - ((new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7));
}

export function buildCalendarDays(vista: "semana" | "mes", refDate: Date, hoyKey: string) {
  const ref = parseBogotaDayKey(getBogotaDayKey(refDate));
  const toDay = (date: Date) => {
    const key = getBogotaDayKey(date);
    const p = parseBogotaDayKey(key);
    const idx = (new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay() + 6) % 7;
    return {
      key, date, dayNumber: p.day, weekdayLabel: WEEKDAYS[idx] ?? "Lun",
      shortMonth: shortMonthFmt.format(date).replace(/\.$/, ""),
      isCurrentMonth: p.month === ref.month && p.year === ref.year, isToday: key === hoyKey,
    };
  };
  if (vista === "semana") {
    const s = parseBogotaDayKey(getBogotaDayKey(getWeekStartBogota(refDate)));
    const days = Array.from({ length: 7 }, (_, i) => toDay(dateFromBogotaParts(s.year, s.month, s.day + i)));
    return { desktopDays: days, mobileDays: days };
  }
  const firstOffset = (new Date(Date.UTC(ref.year, ref.month - 1, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(ref.year, ref.month, 0)).getUTCDate();
  const total = Math.ceil((firstOffset + daysInMonth) / 7) * 7;
  return {
    desktopDays: Array.from({ length: total }, (_, i) => toDay(dateFromBogotaParts(ref.year, ref.month, 1 - firstOffset + i))),
    mobileDays: Array.from({ length: daysInMonth }, (_, i) => toDay(dateFromBogotaParts(ref.year, ref.month, i + 1))),
  };
}

function groupOrdenesByBogotaDay(ordenes: OrdenListaDto[]) {
  const grouped = new Map<string, Array<{ orden: OrdenListaDto; time: number }>>();
  for (const orden of ordenes) {
    if (!orden.fechaProgramada) continue;
    const date = new Date(orden.fechaProgramada);
    if (Number.isNaN(date.getTime())) continue;
    const key = getBogotaDayKey(date);
    const list = grouped.get(key) ?? [];
    list.push({ orden, time: date.getTime() });
    grouped.set(key, list);
  }
  const sorted = new Map<string, OrdenListaDto[]>();
  for (const [key, list] of grouped) {
    list.sort((a, b) => a.time - b.time || a.orden.numero - b.orden.numero);
    sorted.set(key, list.map((e) => e.orden));
  }
  return sorted;
}

function RichOrdenCard({ orden, onSelect }: { orden: OrdenListaDto; onSelect: (o: OrdenListaDto) => void }) {
  return (
    <button type="button" onClick={() => onSelect(orden)} className={cn(CARD_BTN, "min-w-0 rounded-xl border border-border bg-card p-2.5 shadow-card hover:bg-surface-subtle/40")}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-medium tabular-nums text-muted-foreground">#{orden.numero}</span>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold tabular-nums text-foreground">
          <Clock className="size-3 text-muted-foreground" aria-hidden="true" />
          {formatHora(orden.fechaProgramada)}
        </span>
      </div>
      <p dir="auto" title={orden.cliente.nombre} className="mt-1.5 truncate text-xs font-semibold text-foreground">
        {orden.cliente.nombre}
      </p>
      <p dir="auto" title={orden.servicio.nombre} className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
        {orden.servicio.nombre}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
        <span className="inline-flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">
          <User className="size-3 shrink-0" aria-hidden="true" />
          <span dir="auto" title={orden.tecnico ? orden.tecnico.nombre : "Sin asignar"} className="truncate">
            {orden.tecnico ? orden.tecnico.nombre : "Sin asignar"}
          </span>
        </span>
        <BadgeEstadoOrden estado={orden.estado} />
      </div>
    </button>
  );
}

export interface CalendarioGridProps {
  vista: "semana" | "mes";
  fechaReferencia: Date;
  ordenes: OrdenListaDto[];
  onSelectOrden: (orden: OrdenListaDto) => void;
}

export function CalendarioGrid({ vista, fechaReferencia, ordenes, onSelectOrden }: CalendarioGridProps) {
  const [hoyKey] = useState(() => getBogotaDayKey(new Date()));
  const refKey = getBogotaDayKey(fechaReferencia);
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({});
  const [selection, setSelection] = useState<{ key: string; forRef: Date } | null>(null);
  const activeDayPillRef = useRef<HTMLButtonElement | null>(null);

  const ordenesPorDia = useMemo(() => groupOrdenesByBogotaDay(ordenes), [ordenes]);
  const { desktopDays, mobileDays } = useMemo(() => buildCalendarDays(vista, fechaReferencia, hoyKey), [vista, fechaReferencia, hoyKey]);
  const activeMobileKey =
    selection !== null && selection.forRef === fechaReferencia && mobileDays.some((d) => d.key === selection.key)
      ? selection.key
      : mobileDays.some((d) => d.key === hoyKey) ? hoyKey : (mobileDays.find((d) => d.key === refKey)?.key ?? mobileDays[0]?.key ?? hoyKey);

  useEffect(() => {
    activeDayPillRef.current?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [activeMobileKey, vista]);

  const selectedDay = mobileDays.find((d) => d.key === activeMobileKey) ?? mobileDays[0];
  const selectedOrdenes = ordenesPorDia.get(activeMobileKey) ?? [];
  const rawTitle = selectedDay ? fullDayFmt.format(selectedDay.date) : "";
  const dayTitle = rawTitle ? rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1) : "";

  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          {vista === "mes" ? (
            <div className="flex min-h-full min-w-[760px] flex-col">
              <div className={STICKY_HEADER}>{WEEKDAYS.map((d) => <div key={d} className="px-3 py-2.5 text-xs font-medium text-muted-foreground">{d}</div>)}</div>
              <div className="grid flex-1 auto-rows-[minmax(124px,1fr)] grid-cols-7">
                {desktopDays.map((day) => {
                  const list = ordenesPorDia.get(day.key) ?? [];
                  const expanded = Boolean(expandedDays[day.key]);
                  const visible = expanded ? list : list.slice(0, 3);
                  const rest = list.length - 3;
                  return (
                    <div key={day.key} className={cn("flex min-w-0 flex-col gap-1.5 border-r border-b border-border p-2 [&:nth-child(7n)]:border-r-0", day.isToday ? "bg-primary/[0.03]" : day.isCurrentMonth ? "bg-card" : "bg-surface-subtle/35 text-muted-foreground")}>
                      <span className={cn("inline-flex w-fit items-center justify-center text-xs tabular-nums", day.isToday ? "size-6 rounded-full bg-primary font-semibold text-primary-foreground" : day.isCurrentMonth ? "px-1 font-medium text-foreground" : "px-1 font-medium text-muted-foreground")}>
                        {!day.isCurrentMonth && day.dayNumber === 1 ? `${day.dayNumber} ${day.shortMonth}` : day.dayNumber}
                      </span>
                      <div className={cn("flex min-w-0 flex-col gap-1", expanded && "max-h-56 overflow-y-auto pr-0.5")}>
                        {visible.map((orden) => {
                          const meta = ESTADO_META[orden.estado];
                          const hora = formatHora(orden.fechaProgramada);
                          return (
                            <button key={orden.id} type="button" onClick={() => onSelectOrden(orden)} title={`${hora} — ${orden.cliente.nombre} (${meta.label})`} aria-label={`Cita #${orden.numero}, ${hora}, ${orden.cliente.nombre}, ${meta.label}`} className={cn(CARD_BTN, "flex items-center gap-1.5 rounded-lg border border-border/80 bg-background/80 px-1.5 py-1 text-xs hover:bg-surface-subtle")}>
                              <span className={cn("size-2 shrink-0 rounded-full", meta.dotClass)} aria-hidden="true" />
                              <span className="shrink-0 font-medium tabular-nums text-foreground">{hora}</span>
                              <span dir="auto" className="min-w-0 truncate text-muted-foreground">{orden.cliente.nombre}</span>
                            </button>
                          );
                        })}
                        {rest > 0 ? (
                          <button type="button" aria-expanded={expanded} onClick={() => setExpandedDays((p) => ({ ...p, [day.key]: !p[day.key] }))} className="w-full cursor-pointer rounded-lg px-1.5 py-0.5 text-left text-[11px] font-medium text-primary transition-colors duration-150 hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            {expanded ? "Ver menos" : `+${rest} más`}
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex min-h-full min-w-[840px] flex-col">
              <div className={STICKY_HEADER}>
                {desktopDays.map((day) => {
                  const count = (ordenesPorDia.get(day.key) ?? []).length;
                  return (
                    <div key={day.key} className="flex items-center justify-between gap-2 border-r border-border px-3 py-2.5 last:border-r-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-medium text-muted-foreground">{day.weekdayLabel}</span>
                        <span className={cn("inline-flex items-center justify-center text-xs tabular-nums", day.isToday ? "h-6 w-6 rounded-full bg-primary font-semibold text-primary-foreground" : "font-semibold text-foreground")}>{day.dayNumber}</span>
                      </div>
                      {count > 0 ? <span className="text-[11px] font-medium tabular-nums text-muted-foreground">{count}</span> : null}
                    </div>
                  );
                })}
              </div>
              <div className="grid flex-1 grid-cols-7">
                {desktopDays.map((day) => {
                  const list = ordenesPorDia.get(day.key) ?? [];
                  return (
                    <div key={day.key} className={cn("flex min-w-0 flex-col gap-2 border-r border-border p-2.5 last:border-r-0", day.isToday ? "bg-primary/[0.025]" : "bg-card")}>
                      {list.length === 0 ? <p className="py-4 text-center text-xs text-muted-foreground/75">Sin citas</p> : list.map((o) => <RichOrdenCard key={o.id} orden={o} onSelect={onSelectOrden} />)}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </Card>

      <div className="flex min-w-0 flex-col gap-3 md:hidden">
        <Card className="p-2.5">
          <div className="table-scroll flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Días del período">
            {mobileDays.map((day) => {
              const count = (ordenesPorDia.get(day.key) ?? []).length;
              const selected = day.key === activeMobileKey;
              return (
                <button key={day.key} ref={selected ? activeDayPillRef : null} type="button" role="tab" aria-selected={selected} onClick={() => setSelection({ key: day.key, forRef: fechaReferencia })} className={cn(PILL_BTN, selected ? "border-primary bg-primary text-primary-foreground" : day.isToday ? "border-primary/40 bg-primary/5 text-primary" : "border-border bg-card text-foreground hover:bg-surface-subtle")}>
                  <span className="text-[11px] opacity-85">{day.weekdayLabel}</span>
                  <span className="text-sm font-semibold tabular-nums">{day.dayNumber}</span>
                  <span className={cn("mt-0.5 size-1.5 rounded-full", count === 0 ? "bg-transparent" : selected ? "bg-highlight" : "bg-primary")} aria-hidden="true" />
                  <span className="sr-only">{count} citas</span>
                </button>
              );
            })}
          </div>
        </Card>
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-sm font-semibold text-foreground">{dayTitle}</h2>
          <span className="text-xs font-medium tabular-nums text-muted-foreground">{selectedOrdenes.length} {selectedOrdenes.length === 1 ? "cita" : "citas"}</span>
        </div>
        {selectedOrdenes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-4 py-8 text-center">
            <Calendar className="mb-2 size-5 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium text-foreground">Sin citas para este día</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Selecciona otro día arriba para revisar la agenda.</p>
          </div>
        ) : (
          <div className="grid gap-2.5">{selectedOrdenes.map((o) => <RichOrdenCard key={o.id} orden={o} onSelect={onSelectOrden} />)}</div>
        )}
      </div>
    </>
  );
}

export function CalendarioSkeleton({ vista = "mes" }: { vista?: "semana" | "mes" }) {
  const rows = vista === "semana" ? [0] : [0, 1, 2, 3, 4];
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col" aria-hidden="true">
        <div className={STICKY_HEADER}>{WEEKDAYS.map((l) => <div key={l} className="px-3 py-2.5 text-xs font-medium text-muted-foreground">{l}</div>)}</div>
        <div className={cn("grid flex-1 grid-cols-7", vista === "semana" ? "grid-rows-1" : "grid-rows-5")}>
          {rows.flatMap((r) => WEEKDAYS.map((_, c) => <div key={`${r}-${c}`} className="flex flex-col gap-2 border-r border-b border-border p-2.5 [&:nth-child(7n)]:border-r-0"><Skeleton className="h-4 w-6" />{(r + c) % 2 === 0 ? <Skeleton className="h-6 w-full" /> : null}</div>))}
        </div>
      </Card>
      <div className="flex flex-col gap-3 md:hidden" aria-hidden="true">
        <Card className="flex gap-2 overflow-hidden p-2.5">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-14 w-13 shrink-0" />)}</Card>
        {[0, 1, 2].map((i) => <Card key={i} className="flex flex-col gap-2.5 p-4"><div className="flex justify-between"><Skeleton className="h-4 w-14" /><Skeleton className="h-4 w-16" /></div><Skeleton className="h-4 w-44" /><Skeleton shape="pill" className="h-5 w-24" /></Card>)}
      </div>
    </>
  );
}
