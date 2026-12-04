"use client";

import { ChangeEvent, FormEvent, useState } from "react";
import { Camera, CheckCircle2, RotateCw, Upload } from "lucide-react";
import type { ObraSelectorItem } from "@/features/samples/types";

interface CapturaCampoPanelProps {
  obras: ObraSelectorItem[];
  onSuccess?: () => void;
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

export function CapturaCampoPanel({ obras, onSuccess }: CapturaCampoPanelProps) {
  const [modo, setModo] = useState<"existente" | "rapido">("existente");
  const [obraId, setObraId] = useState("");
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
      if (modo === "existente") {
        const selected = obras.find((o) => o.id === obraId);
        if (!selected) {
          throw new Error("Selecciona una obra registrada o cambia a Pre-colado rápido.");
        }
        formData.append("obraId", selected.id);
        formData.append("obraNombre", selected.nombre);
        formData.append("clienteNombre", selected.cliente);
      } else {
        formData.append("clienteNombre", clienteNombre);
        formData.append("obraNombre", obraNombre);
      }
      formData.append("fechaColadoRef", fechaColadoRef);
      if (notasCampo.trim()) formData.append("notasCampo", notasCampo.trim());

      const res = await fetch("/api/capturas", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "No se pudo subir la fotografía.");

      setSavedMsg("Fotografía enviada a oficina correctamente.");
      setFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setNotasCampo("");
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al subir fotografía.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card" style={{ maxWidth: "680px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
        <Camera size={22} style={{ color: "var(--brand)" }} />
        <h2 style={{ margin: 0 }}>Enviar Foto de Hoja de Campo</h2>
      </div>
      <p className="muted" style={{ marginBottom: "16px" }}>
        Toma una foto legible de tu hoja física, enlázala con la obra y envíala para que oficina capture los datos.
      </p>

      <div className="actions" style={{ marginBottom: "16px" }}>
        <button
          type="button"
          className={modo === "existente" ? "" : "secondary"}
          onClick={() => setModo("existente")}
        >
          Obra registrada
        </button>
        <button
          type="button"
          className={modo === "rapido" ? "" : "secondary"}
          onClick={() => setModo("rapido")}
        >
          Pre-colado rápido (3 datos)
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "14px" }}>
        {modo === "existente" ? (
          <label className="field">
            <span>Obra / Cliente</span>
            <select value={obraId} onChange={(e) => setObraId(e.target.value)} required>
              <option value="">Selecciona una obra...</option>
              {obras.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nombre} — {o.cliente}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <div className="grid two">
            <label className="field">
              <span>Cliente</span>
              <input
                type="text"
                required
                value={clienteNombre}
                onChange={(e) => setClienteNombre(e.target.value)}
                placeholder="Ej. Ignitia Desarrollos"
              />
            </label>
            <label className="field">
              <span>Obra</span>
              <input
                type="text"
                required
                value={obraNombre}
                onChange={(e) => setObraNombre(e.target.value)}
                placeholder="Ej. Casas del Bienestar"
              />
            </label>
          </div>
        )}

        <div className="grid two">
          <label className="field">
            <span>Fecha del colado</span>
            <input
              type="date"
              required
              value={fechaColadoRef}
              onChange={(e) => setFechaColadoRef(e.target.value)}
            />
          </label>
          <label className="field">
            <span>Notas rápidas (opcional)</span>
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
          <div style={{ border: "1px solid var(--line)", borderRadius: "12px", padding: "10px", background: "#f8fafc" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <span className="muted" style={{ fontSize: "12px" }}>
                Vista previa ({file ? `${Math.round(file.size / 1024)} KB` : ""})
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
                alt="Vista previa de hoja de campo"
                style={{
                  maxWidth: "100%",
                  maxHeight: "360px",
                  borderRadius: "8px",
                  transform: `rotate(${rotation}deg)`,
                  transition: "transform 0.2s ease",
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

        <div>
          <button
            type="submit"
            disabled={submitting}
            style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
          >
            <Upload size={16} />
            <span>{submitting ? "Enviando..." : "Enviar a oficina"}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
