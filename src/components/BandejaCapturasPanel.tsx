"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, Inbox, RotateCw, ZoomIn, ZoomOut } from "lucide-react";

interface CapturaItem {
  id: string;
  mimeType: string;
  tamanoBytes: number;
  estado: "PENDIENTE" | "EN_REVISION" | "PROCESADA" | "OBSERVADA";
  motivoObservacion: string | null;
  notasCampo: string | null;
  clienteNombre: string | null;
  obraNombre: string | null;
  fechaColadoRef: string | null;
  subidoPorNombre: string | null;
  creadoEn: string;
}

export function BandejaCapturasPanel() {
  const [items, setItems] = useState<CapturaItem[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [filter, setFilter] = useState<string>("PENDIENTE");
  const [selected, setSelected] = useState<CapturaItem | null>(null);
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(true);
  const [obsText, setObsText] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load(estado = filter) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/capturas?estado=${encodeURIComponent(estado)}`, { cache: "no-store" });
      if (!res.ok) throw new Error("No se pudieron cargar las capturas.");
      const data = (await res.json()) as { capturas: CapturaItem[]; pendingCount: number };
      setItems(data.capturas);
      setPendingCount(data.pendingCount);
      if (data.capturas.length > 0 && (!selected || !data.capturas.some((c) => c.id === selected.id))) {
        setSelected(data.capturas[0]);
        setRotation(0);
        setZoom(1);
      } else if (data.capturas.length === 0) {
        setSelected(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error cargando bandeja.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load(filter);
  }, [filter]);

  async function updateStatus(id: string, estado: CapturaItem["estado"], motivoObservacion?: string) {
    setError(null);
    try {
      const res = await fetch(`/api/capturas/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado, motivoObservacion: motivoObservacion ?? null }),
      });
      if (!res.ok) throw new Error("No se pudo actualizar el estado.");
      setObsText("");
      await load(filter);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al actualizar.");
    }
  }

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <section className="card">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Inbox size={22} style={{ color: "var(--brand)" }} />
            <h2 style={{ margin: 0 }}>Bandeja de Hojas en Campo ({pendingCount} pendientes)</h2>
          </div>
          <div className="actions">
            {["PENDIENTE", "OBSERVADA", "PROCESADA", "TODAS"].map((est) => (
              <button
                key={est}
                type="button"
                className={filter === est ? "" : "secondary"}
                onClick={() => setFilter(est)}
              >
                {est === "TODAS" ? "Todas" : est}
              </button>
            ))}
          </div>
        </div>
      </section>

      {error && <div className="alert error">{error}</div>}

      <div className="grid two">
        <section className="card table-wrap">
          <h3 style={{ marginTop: 0, marginBottom: "12px" }}>Fotografías recibidas</h3>
          {loading ? (
            <p className="muted">Cargando...</p>
          ) : items.length === 0 ? (
            <p className="muted">No hay fotografías en esta vista.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Obra / Cliente</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => {
                      setSelected(item);
                      setRotation(0);
                      setZoom(1);
                    }}
                    style={{
                      cursor: "pointer",
                      background: selected?.id === item.id ? "#ecfdf5" : undefined,
                    }}
                  >
                    <td>
                      <strong>{item.obraNombre || "Sin obra"}</strong>
                      <small style={{ display: "block", color: "var(--muted)" }}>
                        {item.clienteNombre || "Sin cliente"} · {item.subidoPorNombre || "Campo"}
                      </small>
                    </td>
                    <td>{item.fechaColadoRef || item.creadoEn.slice(0, 10)}</td>
                    <td>
                      <span className={`badge ${item.estado === "PROCESADA" ? "ok" : ""}`}>
                        {item.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="card">
          {selected ? (
            <div style={{ display: "grid", gap: "12px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                <div>
                  <strong style={{ fontSize: "16px" }}>{selected.obraNombre}</strong>
                  <div className="muted" style={{ fontSize: "13px" }}>
                    {selected.clienteNombre} · {selected.fechaColadoRef}
                  </div>
                  {selected.notasCampo && (
                    <div style={{ fontSize: "13px", marginTop: "4px" }}>
                      <strong>Nota:</strong> {selected.notasCampo}
                    </div>
                  )}
                </div>
                <div className="actions">
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    title="Girar 90°"
                  >
                    <RotateCw size={15} />
                  </button>
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))}
                    title="Acercar"
                  >
                    <ZoomIn size={15} />
                  </button>
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => setZoom((z) => Math.max(0.75, z - 0.25))}
                    title="Alejar"
                  >
                    <ZoomOut size={15} />
                  </button>
                  <a
                    href={`/api/capturas/${selected.id}/imagen`}
                    download={`hoja-campo-${selected.id}.jpg`}
                    className="secondary"
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "8px 12px", borderRadius: "10px", textDecoration: "none", border: "1px solid var(--line)" }}
                  >
                    <Download size={15} />
                    <span>Descargar</span>
                  </a>
                </div>
              </div>

              <div
                style={{
                  border: "1px solid var(--line)",
                  borderRadius: "10px",
                  background: "#0f172a",
                  overflow: "auto",
                  maxHeight: "460px",
                  padding: "12px",
                  textAlign: "center",
                }}
              >
                <img
                  src={`/api/capturas/${selected.id}/imagen`}
                  alt={`Hoja de campo ${selected.obraNombre || selected.id}`}
                  style={{
                    maxWidth: "100%",
                    transform: `rotate(${rotation}deg) scale(${zoom})`,
                    transformOrigin: "center center",
                    transition: "transform 0.2s ease",
                  }}
                />
              </div>

              <div className="actions">
                <button
                  type="button"
                  onClick={() => updateStatus(selected.id, "PROCESADA")}
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                >
                  <CheckCircle2 size={16} />
                  <span>Marcar como Procesada</span>
                </button>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", flex: 1 }}>
                  <input
                    type="text"
                    value={obsText}
                    onChange={(e) => setObsText(e.target.value)}
                    placeholder="Motivo de retoma (ej. borrosa)"
                    style={{ flex: 1, minWidth: "160px" }}
                  />
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => updateStatus(selected.id, "OBSERVADA", obsText || "Imagen poco legible")}
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                  >
                    <AlertTriangle size={16} />
                    <span>Pedir Retoma</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <p className="muted">Selecciona una fotografía de la lista para revisarla.</p>
          )}
        </section>
      </div>
    </div>
  );
}
