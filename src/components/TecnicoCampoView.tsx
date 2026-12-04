"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { Camera, CheckCircle2, Layers, LogOut, PlusCircle, RotateCw, Upload } from "lucide-react";

interface OfficeColado {
  id: string;
  folio: string;
  fechaColado: string;
  cliente: string;
  obra: string;
  obraId: string | null;
  elemento: string | null;
  localizacion: string | null;
  numeroTomas: number;
  _count: { muestras: number };
}

interface RecentCapture {
  id: string;
  obraNombre: string | null;
  clienteNombre: string | null;
  fechaColadoRef: string | null;
  estado: "PENDIENTE" | "EN_REVISION" | "PROCESADA" | "OBSERVADA";
  motivoObservacion: string | null;
  creadoEn: string;
}

async function compressImageFile(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const maxDim = 2048;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.82)
  );
  if (!blob) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
}

export function TecnicoCampoView({ label }: { label?: string }) {
  const [colados, setColados] = useState<OfficeColado[]>([]);
  const [recent, setRecent] = useState<RecentCapture[]>([]);
  const [selectedColado, setSelectedColado] = useState<OfficeColado | null>(null);
  const [isNewColado, setIsNewColado] = useState(false);

  const [clienteNombre, setClienteNombre] = useState("");
  const [obraNombre, setObraNombre] = useState("");
  const [fechaColadoRef, setFechaColadoRef] = useState(() => new Date().toISOString().slice(0, 10));
  const [notasCampo, setNotasCampo] = useState("");

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  async function loadData() {
    try {
      const [colRes, capRes] = await Promise.all([
        fetch("/api/tecnico/colados", { cache: "no-store" }),
        fetch("/api/capturas?estado=TODAS", { cache: "no-store" }),
      ]);
      if (colRes.ok) {
        const d = (await colRes.json()) as { colados?: OfficeColado[] };
        setColados(d.colados ?? []);
      }
      if (capRes.ok) {
        const d = (await capRes.json()) as { capturas?: RecentCapture[] };
        setRecent((d.capturas ?? []).slice(0, 15));
      }
    } catch {
      // ignore transient network errors on initial load
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  function pickOfficeColado(c: OfficeColado) {
    setSelectedColado(c);
    setIsNewColado(false);
    setClienteNombre(c.cliente);
    setObraNombre(c.obra);
    setFechaColadoRef(c.fechaColado.slice(0, 10));
    setError(null);
    setSavedMsg(null);
  }

  function pickNewColado() {
    setSelectedColado(null);
    setIsNewColado(true);
    setClienteNombre("");
    setObraNombre("");
    setFechaColadoRef(new Date().toISOString().slice(0, 10));
    setError(null);
    setSavedMsg(null);
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    if (!picked) return;
    setError(null);
    setSavedMsg(null);
    try {
      const compressed = await compressImageFile(picked);
      setFile(compressed);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(compressed));
      setRotation(0);
    } catch {
      setFile(picked);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(picked));
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedColado && !isNewColado) {
      setError("Selecciona un colado de la lista o toca '+ Colado nuevo'.");
      return;
    }
    if (!file) {
      setError("Toma o selecciona una fotografía de la hoja de campo.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setSavedMsg(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (selectedColado) {
        formData.append("coladoId", selectedColado.id);
        if (selectedColado.obraId) formData.append("obraId", selectedColado.obraId);
        formData.append("clienteNombre", selectedColado.cliente);
        formData.append("obraNombre", selectedColado.obra);
        formData.append("fechaColadoRef", selectedColado.fechaColado.slice(0, 10));
      } else {
        formData.append("clienteNombre", clienteNombre);
        formData.append("obraNombre", obraNombre);
        formData.append("fechaColadoRef", fechaColadoRef);
      }
      if (notasCampo.trim()) formData.append("notasCampo", notasCampo.trim());

      const res = await fetch("/api/capturas", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "No se pudo subir la fotografía.");

      setSavedMsg("Hoja enviada a oficina correctamente.");
      setFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setNotasCampo("");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al subir fotografía.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ minHeight: "100dvh", background: "var(--bg)", paddingBottom: "48px" }}>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          background: "var(--forest, #123d31)",
          color: "#fff",
          padding: "calc(10px + env(safe-area-inset-top, 0px)) 16px 10px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "10px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.16)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span className="brand-mark">E</span>
          <div>
            <strong style={{ display: "block", fontSize: "15px" }}>Ensalia · Campo</strong>
            <small style={{ color: "#bad1c8", fontSize: "12px" }}>{label || "Técnico"}</small>
          </div>
        </div>
        <a
          href="https://labsico.tech/accesos"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            color: "#fff",
            textDecoration: "none",
            fontSize: "13px",
            padding: "8px 12px",
            borderRadius: "10px",
            border: "1px solid rgba(255,255,255,0.22)",
          }}
        >
          <LogOut size={15} />
          <span>Salir</span>
        </a>
      </header>

      <main style={{ maxWidth: "680px", margin: "0 auto", padding: "16px 14px", display: "grid", gap: "16px" }}>
        {/* Paso 1: Colados de oficina o nuevo */}
        <section className="card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", flexWrap: "wrap", marginBottom: "10px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Layers size={20} style={{ color: "var(--brand)" }} />
              <h2 style={{ margin: 0, fontSize: "17px" }}>1. Elige el colado</h2>
            </div>
            <button
              type="button"
              className={isNewColado ? "" : "secondary"}
              onClick={pickNewColado}
              style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px" }}
            >
              <PlusCircle size={15} />
              <span>Colado nuevo</span>
            </button>
          </div>

          {colados.length === 0 ? (
            <p className="muted" style={{ fontSize: "13px", margin: 0 }}>
              No hay colados abiertos programados desde oficina. Toca <strong>Colado nuevo</strong> para registrar uno.
            </p>
          ) : (
            <div style={{ display: "grid", gap: "8px" }}>
              {colados.map((c) => {
                const active = selectedColado?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className="secondary"
                    onClick={() => pickOfficeColado(c)}
                    style={{
                      textAlign: "left",
                      padding: "12px",
                      borderRadius: "10px",
                      border: active ? "2px solid var(--brand)" : "1px solid var(--line)",
                      background: active ? "#ecfdf5" : "#fff",
                      display: "grid",
                      gap: "2px",
                    }}
                  >
                    <strong style={{ fontSize: "14px", color: "var(--ink)" }}>
                      {c.obra} · {c.folio}
                    </strong>
                    <span className="muted" style={{ fontSize: "12px" }}>
                      {c.cliente} · {c.fechaColado.slice(0, 10)}
                      {c.elemento ? ` · ${c.elemento}` : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Paso 2: Datos mínimos y foto */}
        {(selectedColado || isNewColado) && (
          <section className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
              <Camera size={20} style={{ color: "var(--brand)" }} />
              <h2 style={{ margin: 0, fontSize: "17px" }}>2. Datos y foto de la hoja</h2>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "grid", gap: "12px" }}>
              <div className="grid two">
                <label className="field">
                  <span>Cliente</span>
                  <input
                    type="text"
                    required
                    readOnly={Boolean(selectedColado)}
                    value={clienteNombre}
                    onChange={(e) => setClienteNombre(e.target.value)}
                    placeholder="Nombre del cliente"
                  />
                </label>
                <label className="field">
                  <span>Obra / Colado</span>
                  <input
                    type="text"
                    required
                    readOnly={Boolean(selectedColado)}
                    value={obraNombre}
                    onChange={(e) => setObraNombre(e.target.value)}
                    placeholder="Nombre de la obra"
                  />
                </label>
              </div>

              <div className="grid two">
                <label className="field">
                  <span>Fecha</span>
                  <input
                    type="date"
                    required
                    readOnly={Boolean(selectedColado)}
                    value={fechaColadoRef}
                    onChange={(e) => setFechaColadoRef(e.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Notas (opcional)</span>
                  <input
                    type="text"
                    value={notasCampo}
                    onChange={(e) => setNotasCampo(e.target.value)}
                    placeholder="Ej. 2 cilindros + 9 RV"
                  />
                </label>
              </div>

              <label className="field">
                <span>Fotografía de la hoja</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                />
              </label>

              {previewUrl && (
                <div style={{ border: "1px solid var(--line)", borderRadius: "10px", padding: "10px", background: "#f8fafc" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <span className="muted" style={{ fontSize: "12px" }}>
                      {file ? `${Math.round(file.size / 1024)} KB` : ""}
                    </span>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => setRotation((r) => (r + 90) % 360)}
                      style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "6px 10px", fontSize: "12px" }}
                    >
                      <RotateCw size={14} />
                      <span>Girar 90°</span>
                    </button>
                  </div>
                  <div style={{ overflow: "hidden", textAlign: "center" }}>
                    <img
                      src={previewUrl}
                      alt="Vista previa"
                      style={{
                        maxWidth: "100%",
                        maxHeight: "340px",
                        borderRadius: "8px",
                        transform: `rotate(${rotation}deg)`,
                      }}
                    />
                  </div>
                </div>
              )}

              {error && <div className="alert error">{error}</div>}
              {savedMsg && (
                <div className="alert ok" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <CheckCircle2 size={18} />
                  <span>{savedMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
              >
                <Upload size={16} />
                <span>{submitting ? "Enviando..." : "Enviar a oficina"}</span>
              </button>
            </form>
          </section>
        )}

        {/* Paso 3: Envíos recientes */}
        <section className="card">
          <h3 style={{ marginTop: 0, marginBottom: "10px", fontSize: "15px" }}>Envíos recientes</h3>
          {recent.length === 0 ? (
            <p className="muted" style={{ fontSize: "13px", margin: 0 }}>Aún no has enviado fotografías.</p>
          ) : (
            <div style={{ display: "grid", gap: "8px" }}>
              {recent.map((r) => (
                <div
                  key={r.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "10px",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid var(--line)",
                  }}
                >
                  <div>
                    <strong style={{ fontSize: "13px" }}>{r.obraNombre || "Sin obra"}</strong>
                    <div className="muted" style={{ fontSize: "12px" }}>
                      {r.clienteNombre || ""} · {r.fechaColadoRef || r.creadoEn.slice(0, 10)}
                    </div>
                    {r.estado === "OBSERVADA" && r.motivoObservacion && (
                      <div style={{ fontSize: "12px", color: "#b91c1c", marginTop: "2px" }}>
                        Retoma: {r.motivoObservacion}
                      </div>
                    )}
                  </div>
                  <span className={`badge ${r.estado === "PROCESADA" ? "ok" : ""}`}>{r.estado}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
