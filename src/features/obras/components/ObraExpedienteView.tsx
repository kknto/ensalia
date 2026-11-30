"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  MapPin,
  TrendingUp,
  Truck,
  User,
  Phone,
  Mail,
  Filter,
  BarChart2,
  AlertTriangle,
} from "lucide-react";
import { MapPoint } from "@/components/common/ObraMultiPinMap";
import { FeatureGate } from "@/features/subscriptions/components/FeatureGate";
import { CodigoModulo, NivelSuscripcion } from "@prisma/client";

// Importar mapa sin SSR para evitar errores de objeto `window` en Next.js
const ObraMultiPinMap = dynamic(
  () => import("@/components/common/ObraMultiPinMap").then((mod) => mod.ObraMultiPinMap),
  { ssr: false, loading: () => <div style={{ height: "420px", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8fafc", color: "var(--muted)" }}>Cargando mapa de georreferencia…</div> }
);

interface ObraExpedienteViewProps {
  obraId: string;
  onBack: () => void;
  onSetGlobalObra: (obraId: string) => void;
  onEditObra: (obra: any) => void;
  headers: () => Record<string, string>;
  onMessage: (msg: string, error?: boolean) => void;
}

export function ObraExpedienteView({
  obraId,
  onBack,
  onSetGlobalObra,
  onEditObra,
  headers,
  onMessage,
}: ObraExpedienteViewProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"resumen" | "colados" | "muestras" | "calidad" | "logistica">("resumen");

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetch(`/api/obras/${obraId}/expediente`, { headers: headers() })
      .then((res) => {
        if (!res.ok) throw new Error("No se pudo cargar el expediente de la obra.");
        return res.json();
      })
      .then((exp) => {
        if (active) {
          setData(exp);
        }
      })
      .catch((err) => {
        if (active) {
          onMessage(err.message, true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [obraId]);

  if (loading) {
    return (
      <div className="card" style={{ padding: "48px 24px", textAlign: "center" }}>
        <p style={{ color: "var(--muted)", fontSize: "15px" }}>Cargando expediente integral de obra…</p>
      </div>
    );
  }

  if (!data || !data.obra) {
    return (
      <div className="card" style={{ padding: "32px", textAlign: "center" }}>
        <p style={{ color: "var(--muted)", marginBottom: "16px" }}>No se encontró información para esta obra.</p>
        <button type="button" className="secondary" onClick={onBack}>
          ← Regresar al catálogo
        </button>
      </div>
    );
  }

  const { obra, kpis, puntosMapa, colados, muestras, calidadFc } = data;

  const puntos: MapPoint[] = Array.isArray(puntosMapa)
    ? puntosMapa.map((p: any) => ({
        id: p.id,
        tipo: p.tipo,
        titulo: p.titulo,
        subtitulo: p.subtitulo,
        latitud: p.latitud,
        longitud: p.longitud,
        precisionM: p.precisionM,
        fecha: p.fecha,
        estado: p.estado,
      }))
    : [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Barra de navegación superior del expediente */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <button
          type="button"
          className="secondary"
          onClick={onBack}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
          <ArrowLeft size={16} />
          <span>Volver al catálogo</span>
        </button>

        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <button
            type="button"
            className="secondary"
            onClick={() => onEditObra(obra)}
          >
            Editar datos de obra
          </button>
          <button
            type="button"
            className="primary"
            onClick={() => onSetGlobalObra(obra.id)}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <Filter size={16} />
            <span>Filtrar todo el laboratorio con esta obra</span>
          </button>
        </div>
      </div>

      {/* Tarjeta de Encabezado de la Obra */}
      <div className="card" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  padding: "3px 8px",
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
              <span style={{ color: "var(--muted)", fontSize: "14px" }}>{obra.cliente}</span>
            </div>
            <h2 style={{ fontSize: "22px", margin: 0, fontWeight: 700 }}>{obra.nombre}</h2>
            {obra.ciudad && (
              <p style={{ color: "var(--muted)", fontSize: "13px", marginTop: "2px" }}>
                {obra.ciudad} {obra.direccion ? `· ${obra.direccion}` : ""}
              </p>
            )}
          </div>

          {/* Contacto */}
          {(obra.contactoNombre || obra.contactoTelefono || obra.contactoEmail) && (
            <div
              style={{
                fontSize: "12px",
                color: "var(--muted)",
                background: "var(--paper-subtle, #f8fafc)",
                padding: "8px 12px",
                borderRadius: "6px",
                border: "1px solid var(--line)",
                minWidth: "200px",
              }}
            >
              <div style={{ fontWeight: 600, color: "var(--ink)", marginBottom: "4px" }}>Contacto en Obra:</div>
              {obra.contactoNombre && <div style={{ display: "flex", alignItems: "center", gap: "6px" }}><User size={13} /> {obra.contactoNombre}</div>}
              {obra.contactoTelefono && <div style={{ display: "flex", alignItems: "center", gap: "6px" }}><Phone size={13} /> {obra.contactoTelefono}</div>}
              {obra.contactoEmail && <div style={{ display: "flex", alignItems: "center", gap: "6px" }}><Mail size={13} /> {obra.contactoEmail}</div>}
            </div>
          )}
        </div>

        {/* KPIs de la Obra */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
            gap: "12px",
            marginTop: "8px",
            paddingTop: "12px",
            borderTop: "1px solid var(--line)",
          }}
        >
          <div>
            <div style={{ fontSize: "11px", color: "var(--muted)", textTransform: "uppercase" }}>Muestras</div>
            <div style={{ fontSize: "20px", fontWeight: 700, color: "var(--brand, #1e4b3c)" }}>{kpis.totalMuestras}</div>
          </div>
          <div>
            <div style={{ fontSize: "11px", color: "var(--muted)", textTransform: "uppercase" }}>Colados</div>
            <div style={{ fontSize: "20px", fontWeight: 700 }}>{kpis.totalColados}</div>
          </div>
          <div>
            <div style={{ fontSize: "11px", color: "var(--muted)", textTransform: "uppercase" }}>Volumen Colado</div>
            <div style={{ fontSize: "20px", fontWeight: 700 }}>{kpis.volumenTotalM3 ? `${kpis.volumenTotalM3} m³` : "0 m³"}</div>
          </div>
          <div>
            <div style={{ fontSize: "11px", color: "var(--muted)", textTransform: "uppercase" }}>Especímenes</div>
            <div style={{ fontSize: "20px", fontWeight: 700 }}>{kpis.totalEspecimenes}</div>
          </div>
          <div>
            <div style={{ fontSize: "11px", color: "var(--muted)", textTransform: "uppercase" }}>Ensayados</div>
            <div style={{ fontSize: "20px", fontWeight: 700, color: "#16a34a" }}>{kpis.especimenesEnsayados}</div>
          </div>
          <div>
            <div style={{ fontSize: "11px", color: "var(--muted)", textTransform: "uppercase" }}>Primer Registro</div>
            <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--muted)", marginTop: "4px" }}>
              {kpis.primerMuestreo ? kpis.primerMuestreo.slice(0, 10) : "N/D"}
            </div>
          </div>
          <div>
            <div style={{ fontSize: "11px", color: "var(--muted)", textTransform: "uppercase" }}>Último Registro</div>
            <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--muted)", marginTop: "4px" }}>
              {kpis.ultimoMuestreo ? kpis.ultimoMuestreo.slice(0, 10) : "N/D"}
            </div>
          </div>
        </div>
      </div>

      {/* Pestañas de Navegación del Expediente */}
      <div style={{ display: "flex", gap: "8px", borderBottom: "1px solid var(--line)", paddingBottom: "2px" }}>
        {[
          { key: "resumen", label: "Resumen y Mapa", icon: MapPin },
          { key: "colados", label: `Colados (${colados?.length || 0})`, icon: Layers },
          { key: "muestras", label: `Muestras (${muestras?.length || 0})`, icon: CheckCircle2 },
          { key: "calidad", label: "Calidad y Curvas f'c", icon: BarChart2 },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            className={activeTab === key ? "primary" : "secondary"}
            onClick={() => setActiveTab(key as any)}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px" }}
          >
            <Icon size={15} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Contenido según Pestaña */}
      {activeTab === "resumen" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div className="card" style={{ padding: "16px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "12px" }}>
              Georreferencia Multi-Pin OpenStreetMap
            </h3>
            {puntos.length > 0 ? (
              <ObraMultiPinMap
                puntos={puntos}
                centroInicial={
                  obra.latitud && obra.longitud
                    ? [obra.latitud, obra.longitud]
                    : undefined
                }
                height="460px"
              />
            ) : (
              <div style={{ padding: "32px", textAlign: "center", background: "#f8fafc", borderRadius: "6px" }}>
                <MapPin size={32} style={{ color: "var(--muted)", margin: "0 auto 8px" }} />
                <p style={{ color: "var(--muted)", fontSize: "14px" }}>
                  Esta obra no tiene coordenadas registradas en su sede ni muestras con GPS capturado.
                </p>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => onEditObra(obra)}
                  style={{ marginTop: "12px" }}
                >
                  Capturar coordenadas de obra
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "colados" && (
        <div className="card" style={{ padding: "16px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "12px" }}>Colados de la Obra</h3>
          {colados && colados.length > 0 ? (
            <div style={{ overflowX: "auto" }}>
              <table className="table" style={{ width: "100%", fontSize: "13px" }}>
                <thead>
                  <tr>
                    <th>Folio</th>
                    <th>Fecha</th>
                    <th>Elemento</th>
                    <th>Volumen m³</th>
                    <th>Tomas</th>
                    <th>Muestras</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {colados.map((c: any) => (
                    <tr key={c.id}>
                      <td><strong>{c.folio}</strong></td>
                      <td>{c.fechaColado ? c.fechaColado.slice(0, 10) : "N/D"}</td>
                      <td>{c.elemento || "Sin elemento"}</td>
                      <td>{c.volumenM3 != null ? `${c.volumenM3} m³` : "-"}</td>
                      <td>{c.numeroTomas}</td>
                      <td>{c._count?.muestras || c.muestras?.length || 0}</td>
                      <td>
                        <span className={`status ${(c.estado || "BORRADOR").toLowerCase()}`}>
                          {c.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ color: "var(--muted)", fontSize: "14px" }}>No hay colados registrados en esta obra.</p>
          )}
        </div>
      )}

      {activeTab === "muestras" && (
        <div className="card" style={{ padding: "16px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: 600, marginBottom: "12px" }}>Muestras Tomadas en Obra</h3>
          {muestras && muestras.length > 0 ? (
            <div style={{ overflowX: "auto" }}>
              <table className="table" style={{ width: "100%", fontSize: "13px" }}>
                <thead>
                  <tr>
                    <th>ID Muestra</th>
                    <th>No. Muestra</th>
                    <th>Fecha Muestreo</th>
                    <th>f'c Diseño</th>
                    <th>Rev. (cm)</th>
                    <th>Especímenes</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {muestras.map((m: any) => (
                    <tr key={m.id}>
                      <td><strong>{m.idMuestra}</strong></td>
                      <td>{m.noMuestra}</td>
                      <td>{m.fechaMuestreo ? m.fechaMuestreo.slice(0, 10) : "N/D"}</td>
                      <td>{m.fcKgCm2 ? `${m.fcKgCm2} kg/cm²` : "-"}</td>
                      <td>{m.revenimientoObtenido ?? m.revenimientoCm ?? "-"}</td>
                      <td>{m.especimenes?.length || 0}</td>
                      <td>
                        <span className={`status ${(m.estatusBitacora || "BORRADOR").toLowerCase()}`}>
                          {m.estatusBitacora}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ color: "var(--muted)", fontSize: "14px" }}>No hay muestras registradas en esta obra.</p>
          )}
        </div>
      )}

      {activeTab === "calidad" && (
        <FeatureGate
          module={CodigoModulo.CURVAS_FC_FOTOS}
          title="Control de Calidad Estadístico de Obra"
          description="El desglose estadístico ACI 214R y análisis de curvas f'c por obra forman parte del Plan Profesional."
          requiredTier={NivelSuscripcion.PROFESIONAL}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {calidadFc && calidadFc.length > 0 ? (
              calidadFc.map((grupo: any) => (
                <div key={grupo.fcDiseno} className="card" style={{ padding: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                    <h4 style={{ margin: 0, fontSize: "15px", fontWeight: 700 }}>
                      Diseño f'c = {grupo.fcDiseno} kg/cm² ({grupo.totalEnsayes} especímenes)
                    </h4>
                    <span
                      style={{
                        padding: "3px 8px",
                        borderRadius: "999px",
                        fontSize: "11px",
                        fontWeight: 700,
                        background:
                          grupo.calificacionAci === "EXCELENTE"
                            ? "#dcfce7"
                            : grupo.calificacionAci === "MUY_BUENO"
                            ? "#dbeafe"
                            : grupo.calificacionAci === "BUENO"
                            ? "#fef9c3"
                            : "#fee2e2",
                        color:
                          grupo.calificacionAci === "EXCELENTE"
                            ? "#15803d"
                            : grupo.calificacionAci === "MUY_BUENO"
                            ? "#1d4ed8"
                            : grupo.calificacionAci === "BUENO"
                            ? "#a16207"
                            : "#b91c1c",
                      }}
                    >
                      ACI 214R: {grupo.calificacionAci.replaceAll("_", " ")}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                      gap: "12px",
                      background: "var(--paper-subtle, #f8fafc)",
                      padding: "12px",
                      borderRadius: "6px",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: "11px", color: "var(--muted)" }}>Resistencia Media</div>
                      <div style={{ fontSize: "18px", fontWeight: 700 }}>{grupo.media} kg/cm²</div>
                    </div>
                    <div>
                      <div style={{ fontSize: "11px", color: "var(--muted)" }}>Desv. Estándar (s)</div>
                      <div style={{ fontSize: "18px", fontWeight: 700 }}>{grupo.desviacionEstandar}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: "11px", color: "var(--muted)" }}>Coef. Variación (V)</div>
                      <div style={{ fontSize: "18px", fontWeight: 700 }}>{grupo.coeficienteVariacionPct}%</div>
                    </div>
                    <div>
                      <div style={{ fontSize: "11px", color: "var(--muted)" }}>Rango [Mín - Máx]</div>
                      <div style={{ fontSize: "15px", fontWeight: 600, marginTop: "2px" }}>
                        {grupo.minimo} - {grupo.maximo}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="card" style={{ padding: "24px", textAlign: "center" }}>
                <p style={{ color: "var(--muted)", fontSize: "14px" }}>
                  Aún no hay suficientes ensayes de probetas registrados para calcular estadísticas ACI 214R en esta obra.
                </p>
              </div>
            )}
          </div>
        </FeatureGate>
      )}
    </div>
  );
}
