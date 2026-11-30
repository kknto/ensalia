"use client";

import React, { useState, useEffect, FormEvent } from "react";
import { MapPin, X, AlertCircle } from "lucide-react";

export interface ObraFormData {
  id?: string;
  nombre: string;
  cliente: string;
  ciudad?: string;
  direccion?: string;
  contactoNombre?: string;
  contactoTelefono?: string;
  contactoEmail?: string;
  estado?: "ACTIVA" | "PAUSADA" | "CERRADA" | "ARCHIVADA";
  latitud?: number | null;
  longitud?: number | null;
}

interface ObraFormModalProps {
  initialData?: ObraFormData | null;
  clientesDisponibles?: string[];
  isOpen: boolean;
  onClose: () => void;
  onSaved: (savedObra: any) => void;
  headers: () => Record<string, string>;
}

export function ObraFormModal({
  initialData,
  clientesDisponibles = [],
  isOpen,
  onClose,
  onSaved,
  headers,
}: ObraFormModalProps) {
  const [formData, setFormData] = useState<ObraFormData>({
    nombre: "",
    cliente: "",
    ciudad: "",
    direccion: "",
    contactoNombre: "",
    contactoTelefono: "",
    contactoEmail: "",
    estado: "ACTIVA",
    latitud: null,
    longitud: null,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [gpsLoading, setGpsLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        id: initialData.id,
        nombre: initialData.nombre || "",
        cliente: initialData.cliente || "",
        ciudad: initialData.ciudad || "",
        direccion: initialData.direccion || "",
        contactoNombre: initialData.contactoNombre || "",
        contactoTelefono: initialData.contactoTelefono || "",
        contactoEmail: initialData.contactoEmail || "",
        estado: initialData.estado || "ACTIVA",
        latitud: initialData.latitud ?? null,
        longitud: initialData.longitud ?? null,
      });
    } else {
      setFormData({
        nombre: "",
        cliente: "",
        ciudad: "",
        direccion: "",
        contactoNombre: "",
        contactoTelefono: "",
        contactoEmail: "",
        estado: "ACTIVA",
        latitud: null,
        longitud: null,
      });
    }
    setError("");
  }, [initialData, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, saving, onClose]);

  if (!isOpen) return null;

  const handleCaptureGps = () => {
    if (!navigator.geolocation) {
      setError("Geolocalización no soportada por el navegador.");
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFormData((prev) => ({
          ...prev,
          latitud: Number(pos.coords.latitude.toFixed(6)),
          longitud: Number(pos.coords.longitude.toFixed(6)),
        }));
        setGpsLoading(false);
      },
      (err) => {
        setError(`Error al obtener GPS: ${err.message}`);
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const isEditing = Boolean(formData.id);
      const url = isEditing ? `/api/obras/${formData.id}` : "/api/obras";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: headers(),
        body: JSON.stringify(formData),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "No se pudo guardar la obra.");
      }

      onSaved(data);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <form
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="obra-form-title"
        onSubmit={handleSubmit}
        style={{ maxWidth: "600px" }}
      >
        <div className="section-head">
          <div>
            <p className="eyebrow">Catálogo maestro</p>
            <h2 id="obra-form-title">{formData.id ? "Editar obra" : "Nueva obra"}</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            disabled={saving}
            aria-label="Cerrar ventana"
          >
            <X size={20} />
          </button>
        </div>

        {error && (
          <div
            style={{
              padding: "10px 14px",
              background: "#fee2e2",
              color: "#991b1b",
              borderRadius: "6px",
              marginBottom: "16px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "13px",
            }}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <div className="grid two" style={{ gap: "12px", marginBottom: "16px" }}>
          <label className="field">
            <span>Nombre de la Obra *</span>
            <input
              required
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              placeholder="Ej. Torre Residencial Bonampak"
            />
          </label>

          <label className="field">
            <span>Cliente *</span>
            <input
              required
              value={formData.cliente}
              onChange={(e) => setFormData({ ...formData, cliente: e.target.value })}
              list="clientes-datalist"
              placeholder="Ej. Desarrolladora Peninsular"
            />
            {clientesDisponibles.length > 0 && (
              <datalist id="clientes-datalist">
                {clientesDisponibles.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            )}
          </label>
        </div>

        <div className="grid two" style={{ gap: "12px", marginBottom: "16px" }}>
          <label className="field">
            <span>Ciudad o Municipio</span>
            <input
              value={formData.ciudad || ""}
              onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
              placeholder="Ej. Cancún, Benito Juárez"
            />
          </label>

          <label className="field">
            <span>Estado de la Obra</span>
            <select
              value={formData.estado || "ACTIVA"}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  estado: e.target.value as ObraFormData["estado"],
                })
              }
            >
              <option value="ACTIVA">Activa</option>
              <option value="PAUSADA">Pausada</option>
              <option value="CERRADA">Cerrada</option>
              <option value="ARCHIVADA">Archivada</option>
            </select>
          </label>
        </div>

        <label className="field" style={{ marginBottom: "16px" }}>
          <span>Dirección completa / Ubicación</span>
          <input
            value={formData.direccion || ""}
            onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
            placeholder="Calle, número, fraccionamiento o punto de referencia"
          />
        </label>

        <div className="grid two" style={{ gap: "12px", marginBottom: "16px" }}>
          <label className="field">
            <span>Contacto en Obra</span>
            <input
              value={formData.contactoNombre || ""}
              onChange={(e) => setFormData({ ...formData, contactoNombre: e.target.value })}
              placeholder="Residente o encargado"
            />
          </label>

          <label className="field">
            <span>Teléfono de Contacto</span>
            <input
              value={formData.contactoTelefono || ""}
              onChange={(e) => setFormData({ ...formData, contactoTelefono: e.target.value })}
              placeholder="10 dígitos"
            />
          </label>
        </div>

        {/* Coordenadas GPS */}
        <div style={{ background: "var(--paper-subtle, #f8fafc)", padding: "12px", borderRadius: "6px", border: "1px solid var(--line)", marginBottom: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <span style={{ fontSize: "13px", fontWeight: 600 }}>Coordenadas de Referencia</span>
            <button
              type="button"
              className="secondary"
              onClick={handleCaptureGps}
              disabled={gpsLoading}
              style={{ fontSize: "12px", padding: "4px 8px", display: "inline-flex", alignItems: "center", gap: "4px" }}
            >
              <MapPin size={14} />
              <span>{gpsLoading ? "Obteniendo…" : "Tomar GPS actual"}</span>
            </button>
          </div>

          <div className="grid two" style={{ gap: "12px" }}>
            <label className="field">
              <span style={{ fontSize: "12px" }}>Latitud</span>
              <input
                type="number"
                step="0.000001"
                value={formData.latitud ?? ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    latitud: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                placeholder="21.1619"
              />
            </label>
            <label className="field">
              <span style={{ fontSize: "12px" }}>Longitud</span>
              <input
                type="number"
                step="0.000001"
                value={formData.longitud ?? ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    longitud: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                placeholder="-86.8515"
              />
            </label>
          </div>
        </div>

        <div className="filter-actions" style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
          <button
            type="button"
            className="secondary"
            onClick={onClose}
            disabled={saving}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="primary"
            disabled={saving}
          >
            {saving ? "Guardando…" : formData.id ? "Guardar cambios" : "Crear obra"}
          </button>
        </div>
      </form>
    </div>
  );
}
