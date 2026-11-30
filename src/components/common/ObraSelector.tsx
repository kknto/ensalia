"use client";

import React, { useEffect, useState } from "react";
import { ObraSelectorItem } from "@/features/samples/types";

interface ObraSelectorProps {
  value?: string | null;
  onChange: (obraId: string, obra?: ObraSelectorItem) => void;
  obras?: ObraSelectorItem[];
  allowAll?: boolean;
  labelAll?: string;
  label?: string;
  disabled?: boolean;
  className?: string;
  required?: boolean;
  autoSelectFirst?: boolean;
}

export function ObraSelector({
  value,
  onChange,
  obras: externalObras,
  allowAll = false,
  labelAll = "Todas las obras",
  label,
  disabled = false,
  className = "",
  required = false,
  autoSelectFirst = false,
}: ObraSelectorProps) {
  const [internalObras, setInternalObras] = useState<ObraSelectorItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (externalObras && externalObras.length > 0) {
      setInternalObras(externalObras);
      return;
    }

    let active = true;
    setLoading(true);

    fetch("/api/obras?mode=selector")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active) {
          const list: ObraSelectorItem[] = Array.isArray(data)
            ? data
            : data.obras || [];
          setInternalObras(list);
          if (autoSelectFirst && !value && list.length > 0) {
            onChange(list[0].id, list[0]);
          }
        }
      })
      .catch((err) => {
        console.error("Error al cargar obras en ObraSelector:", err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [externalObras]);

  const obrasList = externalObras && externalObras.length > 0 ? externalObras : internalObras;

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    const selectedObra = obrasList.find((o) => o.id === selectedId);
    onChange(selectedId, selectedObra);
  };

  const selectElement = (
    <select
      value={value || ""}
      onChange={handleChange}
      disabled={disabled || loading}
      required={required}
      className={`obra-selector ${className}`}
      style={{
        padding: "6px 12px",
        borderRadius: "var(--ensalia-radius-md, 6px)",
        border: "1px solid var(--line, #cbd5e1)",
        backgroundColor: "var(--paper, #ffffff)",
        color: "var(--ink, #0f172a)",
        fontSize: "0.875rem",
        fontWeight: 500,
        outline: "none",
        cursor: disabled ? "not-allowed" : "pointer",
        maxWidth: "100%",
        width: "100%",
      }}
    >
      {allowAll && <option value="">{labelAll}</option>}
      {!allowAll && !value && (
        <option value="" disabled>
          {loading ? "Cargando obras..." : "-- Seleccione una obra --"}
        </option>
      )}
      {obrasList.map((o) => (
        <option key={o.id} value={o.id}>
          {o.nombre} ({o.cliente}) {o.estado && o.estado !== "ACTIVA" ? `[${o.estado}]` : ""}
        </option>
      ))}
    </select>
  );

  if (label) {
    return (
      <label className="field" style={{ width: "100%" }}>
        <span>{label}</span>
        {selectElement}
      </label>
    );
  }

  return selectElement;
}
