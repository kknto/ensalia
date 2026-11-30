"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  GitMerge,
  Layers,
  MapPin,
  Plus,
  Search,
  User,
  ExternalLink,
  Edit2,
  Trash2,
} from "lucide-react";
import { ObraFormModal, ObraFormData } from "./ObraFormModal";
import { ObraMergeModal } from "./ObraMergeModal";
import { ObraSelectorItem } from "@/features/samples/types";

interface ObraItem {
  id: string;
  nombre: string;
  cliente: string;
  ciudad?: string | null;
  direccion?: string | null;
  contactoNombre?: string | null;
  contactoTelefono?: string | null;
  contactoEmail?: string | null;
  estado: "ACTIVA" | "PAUSADA" | "CERRADA" | "ARCHIVADA";
  latitud?: number | null;
  longitud?: number | null;
  _count?: {
    muestras: number;
    colados: number;
  };
  totalMuestras?: number;
  totalColados?: number;
}

interface ObrasPanelProps {
  onOpenExpediente: (obraId: string) => void;
  onSetGlobalObra: (obraId: string) => void;
  activeObraId?: string;
  headers: () => Record<string, string>;
  onMessage: (msg: string, error?: boolean) => void;
}

export function ObrasPanel({
  onOpenExpediente,
  onSetGlobalObra,
  activeObraId,
  headers,
  onMessage,
}: ObrasPanelProps) {
  const [obras, setObras] = useState<ObraItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [estadoFilter, setEstadoFilter] = useState("");
  const [clienteFilter, setClienteFilter] = useState("");

  // Modales
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [selectedForEdit, setSelectedForEdit] = useState<ObraFormData | null>(null);
  const [mergeModalOpen, setMergeModalOpen] = useState(false);
  const [mergeOrigenId, setMergeOrigenId] = useState<string>("");

  const loadObras = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (estadoFilter) params.set("estado", estadoFilter);
      if (clienteFilter) params.set("cliente", clienteFilter);
      params.set("includeStats", "true");

      const res = await fetch(`/api/obras?${params}`, { headers: headers() });
      if (!res.ok) throw new Error("No se pudo cargar el catálogo de obras.");

      const data = await res.json();
      setObras(Array.isArray(data) ? data : data.obras || []);
    } catch (err) {
      onMessage(err instanceof Error ? err.message : "Error al cargar obras.", true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadObras();
  }, [estadoFilter, clienteFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void loadObras();
  };

  const clientesDisponibles = useMemo(() => {
    const set = new Set<string>();
    obras.forEach((o) => {
      if (o.cliente?.trim()) set.add(o.cliente.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [obras]);

  const obrasSelectorList: ObraSelectorItem[] = useMemo(() => {
    return obras.map((o) => ({
      id: o.id,
      nombre: o.nombre,
      cliente: o.cliente,
      ciudad: o.ciudad || undefined,
      estado: o.estado,
    }));
  }, [obras]);

  const handleCreateNew = () => {
    setSelectedForEdit(null);
    setFormModalOpen(true);
  };

  const handleEdit = (obra: ObraItem) => {
    setSelectedForEdit({
      id: obra.id,
      nombre: obra.nombre,
      cliente: obra.cliente,
      ciudad: obra.ciudad || undefined,
      direccion: obra.direccion || undefined,
      contactoNombre: obra.contactoNombre || undefined,
      contactoTelefono: obra.contactoTelefono || undefined,
      contactoEmail: obra.contactoEmail || undefined,
      estado: obra.estado,
      latitud: obra.latitud,
      longitud: obra.longitud,
    });
    setFormModalOpen(true);
  };

  const handleOpenMerge = (origenId?: string) => {
    setMergeOrigenId(origenId || "");
    setMergeModalOpen(true);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Barra de Búsqueda y Filtros */}
      <form className="card filters" onSubmit={handleSearch}>
        <label className="field">
          <span>Buscar</span>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <input
              placeholder="Buscar por nombre de obra, cliente o ciudad"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ paddingLeft: "36px" }}
            />
            <Search
              size={16}
              style={{
                position: "absolute",
                left: "12px",
                color: "var(--muted)",
                pointerEvents: "none",
              }}
            />
          </div>
        </label>

        <label className="field">
          <span>Estado</span>
          <select
            value={estadoFilter}
            onChange={(e) => setEstadoFilter(e.target.value)}
          >
            <option value="">Todos los estados</option>
            <option value="ACTIVA">Activas</option>
            <option value="PAUSADA">Pausadas</option>
            <option value="CERRADA">Cerradas</option>
            <option value="ARCHIVADA">Archivadas</option>
          </select>
        </label>

        <label className="field">
          <span>Cliente</span>
          <select
            value={clienteFilter}
            onChange={(e) => setClienteFilter(e.target.value)}
          >
            <option value="">Todos los clientes</option>
            {clientesDisponibles.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <div className="filter-actions" style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="submit"
            className="secondary"
            disabled={loading}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <Search size={16} />
            <span>{loading ? "Buscando…" : "Buscar"}</span>
          </button>

          <button
            type="button"
            className="secondary"
            onClick={() => handleOpenMerge()}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <GitMerge size={16} />
            <span>Fusionar duplicados</span>
          </button>

          <button
            type="button"
            className="primary"
            onClick={handleCreateNew}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <Plus size={16} />
            <span>Nueva obra</span>
          </button>
        </div>
      </form>

      {/* Grid de Obras */}
      {loading ? (
        <div className="card" style={{ padding: "48px 24px", textAlign: "center" }}>
          <p style={{ color: "var(--muted)", fontSize: "14px" }}>Cargando catálogo de obras…</p>
        </div>
      ) : obras.length === 0 ? (
        <div className="card empty" style={{ padding: "48px 24px", textAlign: "center" }}>
          <Building2 size={40} style={{ margin: "0 auto 12px", color: "var(--muted)", opacity: 0.6 }} />
          <strong style={{ display: "block", fontSize: "16px", marginBottom: "4px" }}>
            No se encontraron obras
          </strong>
          <span style={{ color: "var(--muted)", fontSize: "14px" }}>
            Crea una nueva obra o ajusta los criterios de búsqueda para visualizar registros.
          </span>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: "16px",
          }}
        >
          {obras.map((obra) => {
            const countMuestras = obra.totalMuestras ?? obra._count?.muestras ?? 0;
            const countColados = obra.totalColados ?? obra._count?.colados ?? 0;
            const isSelectedGlobal = activeObraId === obra.id;

            return (
              <div
                key={obra.id}
                className="card"
                style={{
                  padding: "16px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "12px",
                  borderLeft: isSelectedGlobal ? "4px solid var(--brand, #1e4b3c)" : undefined,
                  background: isSelectedGlobal ? "var(--paper-subtle, #f8fafc)" : undefined,
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        padding: "2px 7px",
                        borderRadius: "999px",
                        backgroundColor:
                          obra.estado === "ACTIVA"
                            ? "#dcfce7"
                            : obra.estado === "PAUSADA"
                            ? "#fef9c3"
                            : "#f1f5f9",
                        color:
                          obra.estado === "ACTIVA"
                            ? "#15803d"
                            : obra.estado === "PAUSADA"
                            ? "#a16207"
                            : "#475569",
                      }}
                    >
                      {obra.estado}
                    </span>

                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => handleEdit(obra)}
                      title="Editar datos de obra"
                      style={{ padding: "4px" }}
                    >
                      <Edit2 size={15} />
                    </button>
                  </div>

                  <strong style={{ fontSize: "16px", display: "block", color: "var(--ink)", marginBottom: "2px" }}>
                    {obra.nombre}
                  </strong>
                  <div style={{ fontSize: "13px", color: "var(--muted)", marginBottom: "8px" }}>
                    {obra.cliente}
                  </div>

                  {obra.ciudad && (
                    <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "12px", color: "var(--muted)", marginBottom: "4px" }}>
                      <MapPin size={13} />
                      <span>{obra.ciudad} {obra.direccion ? `· ${obra.direccion}` : ""}</span>
                    </div>
                  )}

                  {obra.latitud && obra.longitud && (
                    <div style={{ fontSize: "11px", color: "var(--muted)", fontFamily: "monospace" }}>
                      GPS: {obra.latitud.toFixed(4)}, {obra.longitud.toFixed(4)}
                    </div>
                  )}
                </div>

                {/* Métricas y Acciones */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "8px 0",
                      borderTop: "1px solid var(--line)",
                      borderBottom: "1px solid var(--line)",
                      fontSize: "12px",
                      marginBottom: "12px",
                    }}
                  >
                    <span><strong>{countMuestras}</strong> muestras</span>
                    <span><strong>{countColados}</strong> colados</span>
                  </div>

                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      className="primary"
                      onClick={() => onOpenExpediente(obra.id)}
                      style={{ flex: 1, display: "inline-flex", justifyContent: "center", alignItems: "center", gap: "6px", fontSize: "12px" }}
                    >
                      <ExternalLink size={14} />
                      <span>Expediente</span>
                    </button>

                    <button
                      type="button"
                      className={isSelectedGlobal ? "primary" : "secondary"}
                      onClick={() => onSetGlobalObra(isSelectedGlobal ? "" : obra.id)}
                      title={isSelectedGlobal ? "Quitar filtro de obra" : "Filtrar todo el laboratorio con esta obra"}
                      style={{ padding: "6px 10px", fontSize: "12px", display: "inline-flex", alignItems: "center", gap: "4px" }}
                    >
                      <Filter size={14} />
                      <span>{isSelectedGlobal ? "Filtrada" : "Filtrar"}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modales */}
      {formModalOpen && (
        <ObraFormModal
          isOpen={formModalOpen}
          initialData={selectedForEdit}
          clientesDisponibles={clientesDisponibles}
          onClose={() => setFormModalOpen(false)}
          onSaved={(saved) => {
            onMessage(`Obra "${saved.nombre}" guardada correctamente.`);
            void loadObras();
          }}
          headers={headers}
        />
      )}

      {mergeModalOpen && (
        <ObraMergeModal
          isOpen={mergeModalOpen}
          obras={obrasSelectorList}
          preselectedOrigenId={mergeOrigenId}
          onClose={() => setMergeModalOpen(false)}
          onMerged={(res) => {
            onMessage(`Fusión exitosa: ${res.resumen?.muestrasReasignadas || 0} muestras transferidas.`);
            void loadObras();
          }}
          headers={headers}
        />
      )}
    </div>
  );
}
