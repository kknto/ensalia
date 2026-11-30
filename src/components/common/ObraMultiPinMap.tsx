"use client";

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface MapPoint {
  id: string;
  tipo: "SEDE" | "COLADO" | "MUESTRA";
  titulo: string;
  subtitulo?: string;
  latitud: number;
  longitud: number;
  precisionM?: number | null;
  fecha?: string;
  estado?: string;
}

interface ObraMultiPinMapProps {
  puntos: MapPoint[];
  centroInicial?: [number, number];
  zoomInicial?: number;
  height?: string;
  onSelectPunto?: (punto: MapPoint) => void;
}

export function ObraMultiPinMap({
  puntos,
  centroInicial,
  zoomInicial = 13,
  height = "420px",
  onSelectPunto,
}: ObraMultiPinMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [offlineNotice, setOfflineNotice] = useState(false);
  const tileErrorFiredRef = useRef(false);

  useEffect(() => {
    if (!containerRef.current) return;

    // Si ya existe instancia previa, destruirla antes de recrear
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Calcular centro inicial
    const validPoints = puntos.filter(
      (p) => typeof p.latitud === "number" && typeof p.longitud === "number" && !isNaN(p.latitud) && !isNaN(p.longitud)
    );

    const defaultCenter: [number, number] = centroInicial || (
      validPoints.length > 0
        ? [validPoints[0].latitud, validPoints[0].longitud]
        : [21.1619, -86.8515] // Cancún / Quintana Roo por defecto
    );

    const map = L.map(containerRef.current, {
      center: defaultCenter,
      zoom: zoomInicial,
      zoomControl: true,
      attributionControl: true,
    });

    mapInstanceRef.current = map;

    // TileLayer OpenStreetMap
    const tileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contribuyentes',
    });

    tileLayer.on("tileerror", () => {
      if (!tileErrorFiredRef.current) {
        tileErrorFiredRef.current = true;
        setOfflineNotice(true);
      }
    });

    tileLayer.addTo(map);

    // Definición de iconos SVG nativos con L.divIcon para evitar problemas de assets bundler
    const createSvgIcon = (tipo: "SEDE" | "COLADO" | "MUESTRA") => {
      let bg = "#16a34a"; // verde muestra
      let glyph = "M";
      if (tipo === "SEDE") {
        bg = "#d97706"; // ámbar planta/sede
        glyph = "H";
      } else if (tipo === "COLADO") {
        bg = "#2563eb"; // azul colado
        glyph = "C";
      }

      const html = `
        <div style="
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          background-color: ${bg};
          border: 2px solid #ffffff;
          box-shadow: 0 2px 6px rgba(0,0,0,0.35);
        ">
          <span style="
            transform: rotate(45deg);
            color: #ffffff;
            font-size: 13px;
            font-weight: 700;
            font-family: sans-serif;
          ">${glyph}</span>
        </div>
      `;

      return L.divIcon({
        html,
        className: `custom-pin-${tipo.toLowerCase()}`,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
      });
    };

    const markersGroup = L.featureGroup();

    validPoints.forEach((p) => {
      const icon = createSvgIcon(p.tipo);
      const marker = L.marker([p.latitud, p.longitud], { icon });

      const popupContent = `
        <div style="font-family: var(--ensalia-font, sans-serif); font-size: 13px; min-width: 170px;">
          <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
            <span style="
              display: inline-block;
              font-size: 10px;
              font-weight: 700;
              text-transform: uppercase;
              padding: 2px 6px;
              border-radius: 4px;
              color: #ffffff;
              background-color: ${p.tipo === "SEDE" ? "#d97706" : p.tipo === "COLADO" ? "#2563eb" : "#16a34a"};
            ">${p.tipo}</span>
            <strong>${p.titulo}</strong>
          </div>
          ${p.subtitulo ? `<div style="color: #64748b; margin-bottom: 4px;">${p.subtitulo}</div>` : ""}
          ${p.fecha ? `<div style="font-size: 11px; color: #64748b;">Fecha: ${p.fecha.slice(0, 10)}</div>` : ""}
          <div style="font-size: 11px; color: #64748b; margin-top: 2px;">
            Coord: ${p.latitud.toFixed(5)}, ${p.longitud.toFixed(5)}
            ${p.precisionM ? ` (±${Math.round(p.precisionM)}m)` : ""}
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);

      if (onSelectPunto) {
        marker.on("click", () => onSelectPunto(p));
      }

      marker.addTo(markersGroup);
    });

    markersGroup.addTo(map);

    // Auto-fit bounds si hay al menos un punto
    if (validPoints.length === 1) {
      map.setView([validPoints[0].latitud, validPoints[0].longitud], 14);
    } else if (validPoints.length > 1) {
      const bounds = markersGroup.getBounds();
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
    }

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [puntos, centroInicial, zoomInicial, onSelectPunto]);

  return (
    <div style={{ position: "relative", width: "100%", borderRadius: "var(--radius-md, 8px)", overflow: "hidden", border: "1px solid var(--line)" }}>
      {offlineNotice && (
        <div
          style={{
            position: "absolute",
            top: "10px",
            left: "10px",
            right: "10px",
            zIndex: 1000,
            background: "rgba(254, 243, 199, 0.95)",
            color: "#92400e",
            padding: "8px 12px",
            borderRadius: "6px",
            fontSize: "12px",
            boxShadow: "0 2px 5px rgba(0,0,0,0.15)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>
            <strong>Modo sin conexión a mapas:</strong> La capa de imágenes satelitales/calles no pudo cargarse, pero los puntos y coordenadas se conservan en esta PC.
          </span>
          <button
            type="button"
            onClick={() => setOfflineNotice(false)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontWeight: "bold",
              color: "#92400e",
              padding: "2px 6px",
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Leyenda de pines */}
      <div
        style={{
          position: "absolute",
          bottom: "10px",
          left: "10px",
          zIndex: 1000,
          background: "rgba(255, 255, 255, 0.92)",
          padding: "6px 10px",
          borderRadius: "6px",
          fontSize: "11px",
          boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
          display: "flex",
          gap: "12px",
          alignItems: "center",
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
          <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#d97706", display: "inline-block" }} />
          Sede / Oficina
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
          <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#2563eb", display: "inline-block" }} />
          Colados
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
          <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#16a34a", display: "inline-block" }} />
          Muestras GPS
        </span>
      </div>

      <div ref={containerRef} style={{ width: "100%", height, background: "#f8fafc" }} />
    </div>
  );
}
