"use client";

import { useState } from "react";
import { KeyRound, ShieldAlert, User, Laptop } from "lucide-react";

interface SettingsViewProps {
  operator: string;
  accessCode: string;
  onOperator: (v: string) => void;
  onAccessCode: (v: string) => void;
}

export function SettingsView({
  operator,
  accessCode,
  onOperator,
  onAccessCode,
}: SettingsViewProps) {
  const [draft, setDraft] = useState(operator);

  return (
    <div className="settings-grid">
      <section className="card">
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
          <User size={22} style={{ color: "var(--brand)" }} />
          <h2 style={{ margin: 0 }}>Operador Activo</h2>
        </div>
        <p className="muted" style={{ marginBottom: "16px" }}>
          Este nombre identifica todas las acciones de captura y cambios de estado realizadas desde esta estación de trabajo.
        </p>
        <div className="setting-form">
          <label className="field">
            <span>Nombre del operador</span>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ej. Ing. Juan Pérez"
            />
          </label>
          <button
            type="button"
            className="primary"
            onClick={() => onOperator(draft.trim() || "Captura oficina")}
          >
            Guardar operador
          </button>
        </div>
      </section>

      <section className="card">
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
          <KeyRound size={22} style={{ color: "var(--brand)" }} />
          <h2 style={{ margin: 0 }}>Código de Acceso</h2>
        </div>
        <p className="muted" style={{ marginBottom: "16px" }}>
          Sólo completa el código si fue configurado y requerido durante la instalación del laboratorio.
        </p>
        <label className="field">
          <span>Código de operador</span>
          <input
            type="password"
            value={accessCode}
            onChange={(e) => onAccessCode(e.target.value)}
            autoComplete="off"
            placeholder="••••••••"
          />
        </label>
      </section>

      <section className="card">
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
          <Laptop size={22} style={{ color: "var(--brand)" }} />
          <h2 style={{ margin: 0 }}>Acerca de Ensalia</h2>
        </div>
        <dl className="detail-grid">
          <div>
            <dt>Plataforma</dt>
            <dd>Control de Calidad de Concreto</dd>
          </div>
          <div>
            <dt>Edición</dt>
            <dd>Operativa en la Nube</dd>
          </div>
          <div>
            <dt>Organización</dt>
            <dd>LABSICO</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}

