"use client";

import { FormEvent, useEffect, useState } from "react";
import { Copy, KeyRound, Plus, ShieldCheck, Trash2 } from "lucide-react";

interface AccessCodeRow {
  id: string;
  prefijo: string;
  etiqueta: string;
  rol: "ADMIN" | "OPERADOR_LAB" | "LECTURA_CLIENTE";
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
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-sky-700" />
          <h2 className="text-lg font-semibold text-slate-900">
            Control de Accesos y Códigos Únicos
          </h2>
        </div>
        <p className="mb-4 text-sm text-slate-600">
          Genera códigos de acceso únicos o temporales para ingresar desde{" "}
          <span className="font-mono text-slate-800">labsico.tech/accesos</span>. Por seguridad, el
          código completo se muestra una sola vez al crearlo.
        </p>

        <form onSubmit={handleCreate} className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Usuario / Etiqueta
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={etiqueta}
              onChange={(e) => setEtiqueta(e.target.value)}
              placeholder="Ej. Juan Pérez - Obra Norte"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Rol</label>
            <select
              value={rol}
              onChange={(e) => setRol(e.target.value as AccessCodeRow["rol"])}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="OPERADOR_LAB">Operador de laboratorio</option>
              <option value="LECTURA_CLIENTE">Lectura / Cliente</option>
              <option value="ADMIN">Administrador</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Usos máximos (0 = ilimitado)
            </label>
            <input
              type="number"
              min={0}
              max={1000}
              value={usosMaximos}
              onChange={(e) => setUsosMaximos(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Vigencia (horas, vacío = sin límite)
            </label>
            <input
              type="number"
              min={1}
              value={expiraEnHoras}
              onChange={(e) => setExpiraEnHoras(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-4">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-4 py-2 text-sm font-medium text-white hover:bg-sky-800"
            >
              <Plus className="h-4 w-4" />
              Generar código único
            </button>
          </div>
        </form>

        {generatedCode && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-emerald-700" />
              <div>
                <div className="text-xs font-medium text-emerald-800">
                  Código generado (cópialo ahora, no volverá a mostrarse):
                </div>
                <div className="font-mono text-lg font-bold text-emerald-950">{generatedCode}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={copyCode}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
            >
              <Copy className="h-3.5 w-3.5" />
              {copied ? "Copiado" : "Copiar"}
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700">
            {error}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Códigos registrados</h3>
        {loading ? (
          <p className="text-sm text-slate-500">Cargando códigos...</p>
        ) : codes.length === 0 ? (
          <p className="text-sm text-slate-500">No hay códigos generados aún.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2 pr-4">Prefijo</th>
                  <th className="py-2 pr-4">Etiqueta</th>
                  <th className="py-2 pr-4">Rol</th>
                  <th className="py-2 pr-4">Usos</th>
                  <th className="py-2 pr-4">Estado</th>
                  <th className="py-2 text-right">Acción</th>
                </tr>
              </thead>
              <tbody>
                {codes.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100">
                    <td className="py-2 pr-4 font-mono text-xs">{c.prefijo}****</td>
                    <td className="py-2 pr-4 font-medium text-slate-800">{c.etiqueta}</td>
                    <td className="py-2 pr-4 text-slate-600">{ROLE_LABELS[c.rol]}</td>
                    <td className="py-2 pr-4 text-slate-600">
                      {c.usosActuales} / {c.usosMaximos === 0 ? "∞" : c.usosMaximos}
                    </td>
                    <td className="py-2 pr-4">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                          c.activo
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {c.activo ? "Activo" : "Revocado / Agotado"}
                      </span>
                    </td>
                    <td className="py-2 text-right">
                      {c.activo && (
                        <button
                          type="button"
                          onClick={() => handleRevoke(c.id)}
                          className="inline-flex items-center gap-1 rounded border border-rose-200 px-2 py-1 text-xs text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Revocar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
