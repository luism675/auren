"use client";

import { useSyncExternalStore } from "react";
import {
  BREAK_UI_OPTIONS,
  isBreakUiDataset,
  type BreakUiDataset,
} from "./break-ui-fixtures";

const CHANGE_EVENT = "auren:break-ui-data-change";

function leerDatasetDesdeUrl(): BreakUiDataset {
  if (typeof window === "undefined" || process.env.NODE_ENV !== "development") {
    return "demo";
  }
  const param = new URLSearchParams(window.location.search).get("data");
  return isBreakUiDataset(param) ? param : "demo";
}

function suscribirDatasetUrl(listener: () => void) {
  window.addEventListener("popstate", listener);
  window.addEventListener(CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener(CHANGE_EVENT, listener);
  };
}

export function useBreakUiDataset(): [
  BreakUiDataset,
  (next: BreakUiDataset) => void,
] {
  const dataset = useSyncExternalStore(
    suscribirDatasetUrl,
    leerDatasetDesdeUrl,
    () => "demo" as BreakUiDataset,
  );

  function updateDataset(next: BreakUiDataset) {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (next === "demo") url.searchParams.delete("data");
    else url.searchParams.set("data", next);
    window.history.replaceState({}, "", url.toString());
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return [dataset, updateDataset];
}

export function BreakUiToggle({
  value,
  onChange,
}: {
  value: BreakUiDataset;
  onChange: (next: BreakUiDataset) => void;
}) {
  if (process.env.NODE_ENV !== "development") return null;

  return (
    <div
      role="group"
      aria-label="Break UI datasets"
      style={{
        position: "fixed",
        bottom: "10px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 60,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "3px",
        maxWidth: "calc(100vw - 16px)",
        padding: "4px",
        borderRadius: "14px",
        backgroundColor: "#e5e7eb",
        border: "1px solid #d1d5db",
        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.14)",
        fontFamily: "system-ui, -apple-system, sans-serif",
        fontSize: "11px",
      }}
    >
      {BREAK_UI_OPTIONS.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            style={{
              border: 0,
              borderRadius: "10px",
              padding: "4px 8px",
              cursor: "pointer",
              fontSize: "11px",
              fontWeight: active ? 600 : 500,
              backgroundColor: active ? "#ffffff" : "transparent",
              color: active ? "#111827" : "#4b5563",
              boxShadow: active ? "0 1px 2px rgba(0, 0, 0, 0.08)" : "none",
              whiteSpace: "nowrap",
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
