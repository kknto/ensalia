"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, FilePlus2, Inbox, RotateCw, X, ZoomIn, ZoomOut } from "lucide-react";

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
  const [captureOpen, setCaptureOpen] = useState(false);
  const [savingMuestra, setSavingMuestra] = useState(false);
  const [createdFolios, setCreatedFolios] = useState<string[]>([]);
  const [form, setForm] = useState({
    cliente: "",
    obra: "",
    fechaMuestreo: new Date().toISOString().slice(0, 10),
    noMuestra: "1",
    elemento: "Columna",
    remision: "",
    camion: "",
    fcKgCm2: "250",
    volumenM3: "8",
    revenimientoCm: "18",
    revenimientoObtenido: "18",
    tempConcretoC: "30",
    concretera: "Holcim",
    cemento: "CPC-40",
    tipoConcreto: "Normal",
    tmaMm: "20",
    observaciones: "",
    cantidadEspecimenes: "4",
    tipoEspecimen: "CILINDRO_15X30" as "CILINDRO_15X30" | "CILINDRO_10X20" | "VIGA_50X15X15",
  });

  function openCaptureForm(item: CapturaItem) {
    setForm((prev) => ({
      ...prev,
      cliente: item.clienteNombre || "",
      obra: item.obraNombre || "",
      fechaMuestreo: item.fechaColadoRef || item.creadoEn.slice(0, 10),
      observaciones: item.notasCampo || "",
      noMuestra: "1",
      remision: "",
      camion: "",
    }));
    setCreatedFolios([]);
    setError(null);
    setCaptureOpen(true);
  }

  async function handleCreateMuestra(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSavingMuestra(true);
    setError(null);
    try {
      const count = Math.max(1, Math.min(4, Number(form.cantidadEspecimenes) || 4));
      const defaultAges = [7, 14, 28, 28];
      const especimenes = Array.from({ length: count }, (_, idx) => ({
        numero: idx + 1,
        tipo: form.tipoEspecimen,
        edadDias: defaultAges[idx] ?? 28,
      }));
      const res = await fetch("/api/muestras", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cliente: form.cliente.trim() || "Sin cliente",
          obra: form.obra.trim() || "Sin obra",
          fechaMuestreo: new Date(`${form.fechaMuestreo}T12:00:00`).toISOString(),
          noMuestra: form.noMuestra.trim() || "1",
          elemento: form.elemento.trim() || "Elemento",
          remision: form.remision.trim() || null,
          camion: form.camion.trim() || null,
          fcKgCm2: Number(form.fcKgCm2) || 250,
          volumenM3: Number(form.volumenM3) || null,
          revenimientoCm: Number(form.revenimientoCm) || null,
          revenimientoObtenido: Number(form.revenimientoObtenido) || null,
          tempConcretoC: Number(form.tempConcretoC) || null,
          concretera: form.concretera.trim() || null,
          cemento: form.cemento.trim() || null,
          tipoConcreto: form.tipoConcreto.trim() || "Normal",
          tmaMm: Number(form.tmaMm) || null,
          observaciones: form.observaciones.trim() || null,
          numeroEspecimenes: count,
          especimenes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo crear la muestra.");
      setCreatedFolios((prev) => [...prev, data.idMuestra || "Creada"]);
      setForm((prev) => ({ ...prev, noMuestra: String((Number(prev.noMuestra) || 1) + 1), remision: "", camion: "" }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear muestra.");
    } finally {
      setSavingMuestra(false);
    }
  }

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
        {!captureOpen && (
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
        )}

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
                  onClick={() => openCaptureForm(selected)}
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "var(--brand)" }}
                >
                  <FilePlus2 size={16} />
                  <span>Capturar muestra desde esta foto</span>
                </button>
                <button
                  type="button"
                  className="secondary"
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

        {captureOpen && selected && (
          <section className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <h3 style={{ margin: 0 }}>Nueva Muestra desde Hoja de Campo</h3>
              <button type="button" className="secondary" onClick={() => setCaptureOpen(false)} title="Cerrar formulario">
                <X size={16} />
              </button>
            </div>

            {createdFolios.length > 0 && (
              <div className="alert" style={{ background: "#ecfdf5", border: "1px solid #10b981", color: "#065f46", marginBottom: "12px" }}>
                <strong>Muestras creadas:</strong> {createdFolios.join(", ")}. Puedes agregar otra remisión de esta misma hoja o marcarla como procesada.
              </div>
            )}

            <form onSubmit={handleCreateMuestra} style={{ display: "grid", gap: "10px" }}>
              <div className="grid two" style={{ gap: "10px" }}>
                <label>
                  <span>Cliente</span>
                  <input value={form.cliente} onChange={(e) => setForm({ ...form, cliente: e.target.value })} required />
                </label>
                <label>
                  <span>Obra</span>
                  <input value={form.obra} onChange={(e) => setForm({ ...form, obra: e.target.value })} required />
                </label>
              </div>

              <div className="grid two" style={{ gap: "10px" }}>
                <label>
                  <span>Fecha de muestreo</span>
                  <input type="date" value={form.fechaMuestreo} onChange={(e) => setForm({ ...form, fechaMuestreo: e.target.value })} required />
                </label>
                <label>
                  <span>Elemento</span>
                  <input value={form.elemento} onChange={(e) => setForm({ ...form, elemento: e.target.value })} required />
                </label>
              </div>

              <div className="grid two" style={{ gap: "10px" }}>
                <label>
                  <span>Remisión</span>
                  <input value={form.remision} onChange={(e) => setForm({ ...form, remision: e.target.value })} placeholder="Ej. 44692061" />
                </label>
                <label>
                  <span>Camión</span>
                  <input value={form.camion} onChange={(e) => setForm({ ...form, camion: e.target.value })} placeholder="Ej. 5189" />
                </label>
              </div>

              <div className="grid two" style={{ gap: "10px" }}>
                <label>
                  <span>No. Muestra</span>
                  <input value={form.noMuestra} onChange={(e) => setForm({ ...form, noMuestra: e.target.value })} required />
                </label>
                <label>
                  <span>f&apos;c proyecto (kg/cm²)</span>
                  <input type="number" value={form.fcKgCm2} onChange={(e) => setForm({ ...form, fcKgCm2: e.target.value })} required />
                </label>
              </div>

              <div className="grid two" style={{ gap: "10px" }}>
                <label>
                  <span>Volumen (m³)</span>
                  <input type="number" step="0.1" value={form.volumenM3} onChange={(e) => setForm({ ...form, volumenM3: e.target.value })} />
                </label>
                <label>
                  <span>Rev. obtenido (cm)</span>
                  <input type="number" step="0.5" value={form.revenimientoObtenido} onChange={(e) => setForm({ ...form, revenimientoObtenido: e.target.value })} />
                </label>
              </div>

              <div className="grid two" style={{ gap: "10px" }}>
                <label>
                  <span>Temp. concreto (°C)</span>
                  <input type="number" step="0.1" value={form.tempConcretoC} onChange={(e) => setForm({ ...form, tempConcretoC: e.target.value })} />
                </label>
                <label>
                  <span>Concretera</span>
                  <input value={form.concretera} onChange={(e) => setForm({ ...form, concretera: e.target.value })} />
                </label>
              </div>

              <div className="grid two" style={{ gap: "10px" }}>
                <label>
                  <span>Cemento</span>
                  <input value={form.cemento} onChange={(e) => setForm({ ...form, cemento: e.target.value })} />
                </label>
                <label>
                  <span>Tipo de concreto</span>
                  <input value={form.tipoConcreto} onChange={(e) => setForm({ ...form, tipoConcreto: e.target.value })} required />
                </label>
              </div>

              <div className="grid two" style={{ gap: "10px" }}>
                <label>
                  <span>Especímenes (1-4)</span>
                  <input type="number" min={1} max={4} value={form.cantidadEspecimenes} onChange={(e) => setForm({ ...form, cantidadEspecimenes: e.target.value })} />
                </label>
                <label>
                  <span>Tipo de molde</span>
                  <select value={form.tipoEspecimen} onChange={(e) => setForm({ ...form, tipoEspecimen: e.target.value as "CILINDRO_15X30" | "CILINDRO_10X20" | "VIGA_50X15X15" })}>
                    <option value="CILINDRO_15X30">Cilindro 15x30 cm</option>
                    <option value="CILINDRO_10X20">Cilindro 10x20 cm</option>
                    <option value="VIGA_50X15X15">Viga 50x15x15 cm</option>
                  </select>
                </label>
              </div>

              <label>
                <span>Observaciones</span>
                <input value={form.observaciones} onChange={(e) => setForm({ ...form, observaciones: e.target.value })} />
              </label>

              <div className="actions" style={{ marginTop: "6px" }}>
                <button type="submit" disabled={savingMuestra}>
                  {savingMuestra ? "Guardando..." : "Guardar Muestra"}
                </button>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => {
                    void updateStatus(selected.id, "PROCESADA");
                    setCaptureOpen(false);
                  }}
                >
                  <CheckCircle2 size={15} />
                  <span>Finalizar y Marcar Procesada</span>
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}
