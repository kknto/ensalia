"use client";

import React, { useState, useEffect, FormEvent } from "react";
import { GitMerge, X, AlertTriangle } from "lucide-react";
import { ObraSelectorItem } from "@/features/samples/types";

interface ObraMergeModalProps {
  obras: ObraSelectorItem[];
  preselectedOrigenId?: string;
  isOpen: boolean;
  onClose: () => void;
  onMerged: (res: any) => void;
  headers: () => Record<string, string>;
}

export function ObraMergeModal({
  obras,
  preselectedOrigenId,
  isOpen,
  onClose,
  onMerged,
  headers,
}: ObraMergeModalProps) {
  const [origenId, setOrigenId] = useState(preselectedOrigenId || "");
  const [destinoId, setDestinoId] = useState("");
  const [archivarOrigen, setArchivarOrigen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (preselectedOrigenId) {
      setOrigenId(preselectedOrigenId);
    }
    setError("");
  }, [preselectedOrigenId, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!origenId || !destinoId) {
      setError("Debes seleccionar tanto la obra a fusionar como la obra principal de destino.");
      return;
    }
    if (origenId === destinoId) {
      setError("La obra de origen y la obra de destino no pueden ser la misma.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/obras/fusionar", {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          origenObraId: origenId,
          destinoObraId: destinoId,
          archivarOrigen,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "No se pudo realizar la fusión de obras.");
      }

      onMerged(data);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error durante la fusión.");
    } finally {
      setLoading(false);
    }
  };

  const obraOrigen = obras.find((o) => o.id === origenId);
  const obraDestino = obras.find((o) => o.id === destinoId);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <form
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="merge-obra-title"
        onSubmit={handleSubmit}
        style={{ maxWidth: "560px" }}
      >
        <div className="section-head">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <GitMerge size={22} style={{ color: "var(--brand, #1e4b3c)" }} />
            <div>
              <p className="eyebrow">Normalización de catálogos</p>
              <h2 id="merge-obra-title">Fusionar obras duplicadas</h2>
            </div>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            disabled={loading}
            aria-label="Cerrar ventana"
          >
            <X size={20} />
          </button>
        </div>

        <div
          style={{
            background: "#fffbeb",
            color: "#92400e",
            border: "1px solid #fde68a",
            padding: "12px",
            borderRadius: "6px",
            marginBottom: "16px",
            display: "flex",
            gap: "10px",
            fontSize: "13px",
          }}
        >
          <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: "2px" }} />
          <div>
            <strong>Acción consolidada de registros:</strong> Todos los colados, muestras y probetas vinculados a la obra secundaria serán reasignados de inmediato a la obra canónica de destino.
          </div>
        </div>

        {error && (
          <div
            style={{
              padding: "10px 14px",
              background: "#fee2e2",
              color: "#991b1b",
              borderRadius: "6px",
              marginBottom: "16px",
              fontSize: "13px",
            }}
          >
            {error}
          </div>
        )}

        <label className="field" style={{ marginBottom: "14px" }}>
          <span>Obra a absorber (Secundaria / Duplicada) *</span>
          <select
            required
            value={origenId}
            onChange={(e) => setOrigenId(e.target.value)}
          >
            <option value="" disabled>-- Selecciona la obra que dejará de existir --</option>
            {obras.map((o) => (
              <option key={o.id} value={o.id}>
                {o.nombre} ({o.cliente})
              </option>
            ))}
          </select>
        </label>

        <label className="field" style={{ marginBottom: "16px" }}>
          <span>Obra canónica definitiva (Destino / Principal) *</span>
          <select
            required
            value={destinoId}
            onChange={(e) => setDestinoId(e.target.value)}
          >
            <option value="" disabled>-- Selecciona la obra que prevalecerá --</option>
            {obras
              .filter((o) => o.id !== origenId)
              .map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nombre} ({o.cliente})
                </option>
              ))}
          </select>
        </label>

        <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", cursor: "pointer", marginBottom: "20px" }}>
          <input
            type="checkbox"
            checked={archivarOrigen}
            onChange={(e) => setArchivarOrigen(e.target.checked)}
          />
          <span>Archivar obra secundaria en lugar de eliminarla del catálogo</span>
        </label>

        <div className="filter-actions" style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
          <button
            type="button"
            className="secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="primary"
            disabled={loading || !origenId || !destinoId}
          >
            {loading ? "Fusionando…" : "Confirmar fusión"}
          </button>
        </div>
      </form>
    </div>
  );
}
