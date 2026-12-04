"use client";

import { FormEvent, useEffect, useState } from "react";
import { Copy, KeyRound, Plus, ShieldCheck, Trash2 } from "lucide-react";

interface AccessCodeRow {
  id: string;
  prefijo: string;
  etiqueta: string;
  rol: "ADMIN" | "OPERADOR_LAB" | "TECNICO" | "LECTURA_CLIENTE";
  usosMaximos: number;
  usosActuales: number;
  expiraEn: string | null;
  activo: boolean;
  creadoEn: string;
  ultimoUsoEn: string | null;
}

const ROLE_LABELS: Record<AccessCodeRow["rol"], string> = {
  ADMIN: "Administrador",
  OPERADOR_LAB: "Operador de laboratorio",
  TECNICO: "Técnico en campo",
  LECTURA_CLIENTE: "Lectura / Cliente",
};

export function AdminAccessPanel() {
  const [codes, setCodes] = useState<AccessCodeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [etiqueta, setEtiqueta] = useState("");
  const [rol, setRol] = useState<AccessCodeRow["rol"]>("OPERADOR_LAB");
  const [usosMaximos, setUsosMaximos] = useState(1);
  const [expiraEnHoras, setExpiraEnHoras] = useState<string>("24");
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function loadCodes() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/access-codes", { cache: "no-store" });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "No se pudieron cargar los códigos.");
      }
      const data = (await res.json()) as { codes: AccessCodeRow[] };
      setCodes(data.codes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error cargando códigos.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadCodes();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setGeneratedCode(null);
    setCopied(false);

    try {
      const res = await fetch("/api/admin/access-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          etiqueta,
          rol,
          usosMaximos: Number(usosMaximos) || 0,
          expiraEnHoras: expiraEnHoras ? Number(expiraEnHoras) : null,
        }),
      });
      const data = (await res.json()) as { code?: string; error?: string };
      if (!res.ok || !data.code) {
        throw new Error(data.error || "No se pudo generar el código.");
      }
      setGeneratedCode(data.code);
      setEtiqueta("");
      await loadCodes();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear código.");
    }
  }

  async function handleRevoke(id: string) {
    setError(null);
    try {
      const res = await fetch(`/api/admin/access-codes/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("No se pudo revocar el código.");
      await loadCodes();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al revocar código.");
    }
  }

  async function copyCode() {
    if (!generatedCode) return;
    await navigator.clipboard.writeText(generatedCode);
    setCopied(true);
  }

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <section className="card">
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
          <ShieldCheck size={22} style={{ color: "var(--brand)" }} />
          <h2 style={{ margin: 0 }}>Control de Accesos y Códigos Únicos</h2>
        </div>
        <p className="muted" style={{ marginBottom: "16px" }}>
          Genera códigos de acceso únicos o temporales para ingresar desde{" "}
          <code>labsico.tech/accesos</code>. Por seguridad, el código completo se muestra una sola vez al crearlo.
        </p>

        <form onSubmit={handleCreate} className="grid two">
          <label className="field">
            <span>Usuario / Etiqueta</span>
            <input
              type="text"
              required
              minLength={2}
              value={etiqueta}
              onChange={(e) => setEtiqueta(e.target.value)}
              placeholder="Ej. Juan Pérez - Obra Norte"
            />
          </label>
          <label className="field">
            <span>Rol</span>
            <select
              value={rol}
              onChange={(e) => setRol(e.target.value as AccessCodeRow["rol"])}
            >
              <option value="TECNICO">Técnico en campo (vista simplificada)</option>
              <option value="OPERADOR_LAB">Operador de laboratorio</option>
              <option value="LECTURA_CLIENTE">Lectura / Cliente</option>
              <option value="ADMIN">Administrador</option>
            </select>
          </label>
          <label className="field">
            <span>Usos máximos (0 = ilimitado)</span>
            <input
              type="number"
              min={0}
              max={1000}
              value={usosMaximos}
              onChange={(e) => setUsosMaximos(Number(e.target.value))}
            />
          </label>
          <label className="field">
            <span>Vigencia (horas, vacío = sin límite)</span>
            <input
              type="number"
              min={1}
              value={expiraEnHoras}
              onChange={(e) => setExpiraEnHoras(e.target.value)}
            />
          </label>
          <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-start" }}>
            <button type="submit" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <Plus size={16} />
              <span>Generar código único</span>
            </button>
          </div>
        </form>

        {generatedCode && (
          <div
            style={{
              marginTop: "16px",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              padding: "14px",
              borderRadius: "10px",
              border: "1px solid #a7f3d0",
              background: "#ecfdf5",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <KeyRound size={20} style={{ color: "#047857" }} />
              <div>
                <div style={{ fontSize: "12px", fontWeight: 600, color: "#065f46" }}>
                  Código generado (cópialo ahora, no volverá a mostrarse):
                </div>
                <div style={{ fontFamily: "monospace", fontSize: "18px", fontWeight: 700, color: "#022c22" }}>
                  {generatedCode}
                </div>
              </div>
            </div>
            <button
              type="button"
              className="secondary"
              onClick={copyCode}
              style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
            >
              <Copy size={14} />
              <span>{copied ? "Copiado" : "Copiar"}</span>
            </button>
          </div>
        )}

        {error && (
          <div className="alert error" style={{ marginTop: "14px" }}>
            {error}
          </div>
        )}
      </section>

      <section className="card table-wrap">
        <h3 style={{ marginTop: 0, marginBottom: "12px" }}>Códigos registrados</h3>
        {loading ? (
          <p className="muted">Cargando códigos...</p>
        ) : codes.length === 0 ? (
          <p className="muted">No hay códigos generados aún.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Prefijo</th>
                <th>Etiqueta</th>
                <th>Rol</th>
                <th>Usos</th>
                <th>Estado</th>
                <th style={{ textAlign: "right" }}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {codes.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontFamily: "monospace", fontSize: "12px" }}>{c.prefijo}****</td>
                  <td><strong>{c.etiqueta}</strong></td>
                  <td>{ROLE_LABELS[c.rol]}</td>
                  <td>{c.usosActuales} / {c.usosMaximos === 0 ? "∞" : c.usosMaximos}</td>
                  <td>
                    <span className={`badge ${c.activo ? "ok" : ""}`}>
                      {c.activo ? "Activo" : "Revocado / Agotado"}
                    </span>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    {c.activo && (
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => handleRevoke(c.id)}
                        style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "6px 10px", fontSize: "12px" }}
                      >
                        <Trash2 size={14} />
                        <span>Revocar</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
