-- Clean any leftover temp tables
DROP TABLE IF EXISTS "new_Muestra";
DROP TABLE IF EXISTS "new_Colado";

-- CreateTable
CREATE TABLE IF NOT EXISTS "Obra" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "codigo" TEXT,
    "nombre" TEXT NOT NULL,
    "nombreNormalizado" TEXT NOT NULL,
    "cliente" TEXT NOT NULL,
    "clienteNormalizado" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'ACTIVA',
    "ciudad" TEXT,
    "direccion" TEXT,
    "coordenadasTexto" TEXT,
    "latitud" REAL,
    "longitud" REAL,
    "precisionM" REAL,
    "radioM" INTEGER DEFAULT 250,
    "fcDisenoDefault" DECIMAL,
    "residenteObra" TEXT,
    "telefonoResidente" TEXT,
    "observaciones" TEXT,
    "perfilClienteId" TEXT,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Obra_perfilClienteId_fkey" FOREIGN KEY ("perfilClienteId") REFERENCES "PerfilCliente" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;

CREATE TABLE "new_Colado" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "folio" TEXT NOT NULL,
    "fechaColado" DATETIME NOT NULL,
    "cliente" TEXT NOT NULL,
    "obra" TEXT NOT NULL,
    "localizacion" TEXT,
    "procedencia" TEXT,
    "elemento" TEXT,
    "ciudad" TEXT,
    "coordenadasColado" TEXT,
    "direccion" TEXT,
    "sistema" TEXT,
    "revenimientoCm" DECIMAL,
    "toleranciaRevenimiento" TEXT,
    "volumenM3" DECIMAL,
    "fcKgCm2" DECIMAL,
    "tipoConcreto" TEXT,
    "concretera" TEXT,
    "tmaMm" DECIMAL,
    "cemento" TEXT,
    "observaciones" TEXT,
    "numeroTomas" INTEGER NOT NULL DEFAULT 1,
    "estado" TEXT NOT NULL DEFAULT 'ABIERTO',
    "esSintetico" BOOLEAN NOT NULL DEFAULT false,
    "version" INTEGER NOT NULL DEFAULT 0,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL,
    "cerradoEn" DATETIME,
    "anuladoEn" DATETIME,
    "creadorId" TEXT NOT NULL,
    "perfilClienteId" TEXT,
    "versionPerfilId" TEXT,
    "configuracionSnapshotJson" JSONB,
    "latitud" REAL,
    "longitud" REAL,
    "precisionM" REAL,
    "altitudM" REAL,
    "gpsCapturadoEn" DATETIME,
    "gpsEstado" TEXT,
    "obraId" TEXT,
    CONSTRAINT "Colado_creadorId_fkey" FOREIGN KEY ("creadorId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Colado_perfilClienteId_fkey" FOREIGN KEY ("perfilClienteId") REFERENCES "PerfilCliente" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Colado_versionPerfilId_fkey" FOREIGN KEY ("versionPerfilId") REFERENCES "VersionPerfil" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Colado_obraId_fkey" FOREIGN KEY ("obraId") REFERENCES "Obra" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Colado" ("actualizadoEn", "altitudM", "anuladoEn", "cemento", "cerradoEn", "ciudad", "cliente", "concretera", "configuracionSnapshotJson", "coordenadasColado", "creadoEn", "creadorId", "direccion", "elemento", "esSintetico", "estado", "fcKgCm2", "fechaColado", "folio", "gpsCapturadoEn", "gpsEstado", "id", "latitud", "localizacion", "longitud", "numeroTomas", "obra", "observaciones", "perfilClienteId", "precisionM", "procedencia", "revenimientoCm", "sistema", "tipoConcreto", "tmaMm", "toleranciaRevenimiento", "version", "versionPerfilId", "volumenM3") SELECT "actualizadoEn", "altitudM", "anuladoEn", "cemento", "cerradoEn", "ciudad", "cliente", "concretera", "configuracionSnapshotJson", "coordenadasColado", "creadoEn", "creadorId", "direccion", "elemento", "esSintetico", "estado", "fcKgCm2", "fechaColado", "folio", "gpsCapturadoEn", "gpsEstado", "id", "latitud", "localizacion", "longitud", "numeroTomas", "obra", "observaciones", "perfilClienteId", "precisionM", "procedencia", "revenimientoCm", "sistema", "tipoConcreto", "tmaMm", "toleranciaRevenimiento", "version", "versionPerfilId", "volumenM3" FROM "Colado";
DROP TABLE "Colado";
ALTER TABLE "new_Colado" RENAME TO "Colado";
CREATE UNIQUE INDEX "Colado_folio_key" ON "Colado"("folio");
CREATE INDEX "Colado_fechaColado_idx" ON "Colado"("fechaColado");
CREATE INDEX "Colado_cliente_obra_idx" ON "Colado"("cliente", "obra");
CREATE INDEX "Colado_obraId_fechaColado_idx" ON "Colado"("obraId", "fechaColado");
CREATE INDEX "Colado_estado_actualizadoEn_idx" ON "Colado"("estado", "actualizadoEn");

CREATE TABLE "new_Muestra" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "idMuestra" TEXT NOT NULL,
    "fechaMuestreo" DATETIME NOT NULL,
    "cliente" TEXT NOT NULL,
    "obra" TEXT NOT NULL,
    "localizacion" TEXT,
    "procedencia" TEXT,
    "elemento" TEXT,
    "ciudad" TEXT,
    "coordenadasColado" TEXT,
    "direccion" TEXT,
    "sistema" TEXT,
    "revenimientoCm" DECIMAL,
    "toleranciaRevenimiento" TEXT,
    "fcKgCm2" DECIMAL,
    "edadCilindro" INTEGER,
    "tipoConcreto" TEXT NOT NULL,
    "concretera" TEXT,
    "tmaMm" DECIMAL,
    "cemento" TEXT,
    "noMuestra" TEXT NOT NULL,
    "remision" TEXT,
    "camion" TEXT,
    "volumenM3" DECIMAL,
    "salidaPlanta" DATETIME,
    "llegadaObra" DATETIME,
    "inicioDescarga" DATETIME,
    "finDescarga" DATETIME,
    "elaboracionMuestra" DATETIME,
    "revenimientoObtenido" DECIMAL,
    "revenimientoObtenido2" DECIMAL,
    "tempAmbienteC" DECIMAL,
    "observaciones" TEXT,
    "contenidoAirePct" DECIMAL,
    "placaRevenimiento" BOOLEAN NOT NULL DEFAULT false,
    "conoRevenimiento" BOOLEAN NOT NULL DEFAULT false,
    "varilla" BOOLEAN NOT NULL DEFAULT false,
    "cucharon" BOOLEAN NOT NULL DEFAULT false,
    "termometro" BOOLEAN NOT NULL DEFAULT false,
    "carretilla" BOOLEAN NOT NULL DEFAULT false,
    "equipoContenidoAire" BOOLEAN NOT NULL DEFAULT false,
    "cilindro15x30" BOOLEAN NOT NULL DEFAULT false,
    "e15x30" BOOLEAN NOT NULL DEFAULT false,
    "cilindro10x20" BOOLEAN NOT NULL DEFAULT false,
    "e10x20" BOOLEAN NOT NULL DEFAULT false,
    "viga50x15x15" BOOLEAN NOT NULL DEFAULT false,
    "v50" BOOLEAN NOT NULL DEFAULT false,
    "numeroEspecimenes" INTEGER,
    "laboratoristaCampo" TEXT,
    "residenteObra" TEXT,
    "tempConcretoC" DECIMAL,
    "ubicacion" TEXT,
    "estatusBitacora" TEXT NOT NULL DEFAULT 'BORRADOR',
    "estatusRecoleccion" TEXT NOT NULL DEFAULT 'PENDIENTE',
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL,
    "revisadoEn" DATETIME,
    "cerradoEn" DATETIME,
    "creadorId" TEXT NOT NULL,
    "revisorId" TEXT,
    "cerradorId" TEXT,
    "version" INTEGER NOT NULL DEFAULT 0,
    "inventarioGestionado" BOOLEAN NOT NULL DEFAULT false,
    "perfilClienteId" TEXT,
    "versionPerfilId" TEXT,
    "configuracionSnapshotJson" JSONB,
    "coladoId" TEXT,
    "numeroDentroColado" INTEGER,
    "latitud" REAL,
    "longitud" REAL,
    "precisionM" REAL,
    "altitudM" REAL,
    "gpsCapturadoEn" DATETIME,
    "gpsEstado" TEXT,
    "dispositivoOrigenId" TEXT,
    "obraId" TEXT,
    CONSTRAINT "Muestra_creadorId_fkey" FOREIGN KEY ("creadorId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Muestra_revisorId_fkey" FOREIGN KEY ("revisorId") REFERENCES "Operador" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Muestra_cerradorId_fkey" FOREIGN KEY ("cerradorId") REFERENCES "Operador" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Muestra_perfilClienteId_fkey" FOREIGN KEY ("perfilClienteId") REFERENCES "PerfilCliente" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Muestra_versionPerfilId_fkey" FOREIGN KEY ("versionPerfilId") REFERENCES "VersionPerfil" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Muestra_coladoId_fkey" FOREIGN KEY ("coladoId") REFERENCES "Colado" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Muestra_dispositivoOrigenId_fkey" FOREIGN KEY ("dispositivoOrigenId") REFERENCES "DispositivoMovil" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Muestra_obraId_fkey" FOREIGN KEY ("obraId") REFERENCES "Obra" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Muestra" ("actualizadoEn", "altitudM", "camion", "carretilla", "cemento", "cerradoEn", "cerradorId", "cilindro10x20", "cilindro15x30", "ciudad", "cliente", "coladoId", "concretera", "configuracionSnapshotJson", "conoRevenimiento", "contenidoAirePct", "coordenadasColado", "creadoEn", "creadorId", "cucharon", "direccion", "dispositivoOrigenId", "e10x20", "e15x30", "edadCilindro", "elaboracionMuestra", "elemento", "equipoContenidoAire", "estatusBitacora", "estatusRecoleccion", "fcKgCm2", "fechaMuestreo", "finDescarga", "gpsCapturadoEn", "gpsEstado", "id", "idMuestra", "inicioDescarga", "inventarioGestionado", "laboratoristaCampo", "latitud", "llegadaObra", "localizacion", "longitud", "noMuestra", "numeroDentroColado", "numeroEspecimenes", "obra", "observaciones", "perfilClienteId", "placaRevenimiento", "precisionM", "procedencia", "remision", "residenteObra", "revenimientoCm", "revenimientoObtenido", "revenimientoObtenido2", "revisadoEn", "revisorId", "salidaPlanta", "sistema", "tempAmbienteC", "tempConcretoC", "termometro", "tipoConcreto", "tmaMm", "toleranciaRevenimiento", "ubicacion", "v50", "varilla", "version", "versionPerfilId", "viga50x15x15", "volumenM3") SELECT "actualizadoEn", "altitudM", "camion", "carretilla", "cemento", "cerradoEn", "cerradorId", "cilindro10x20", "cilindro15x30", "ciudad", "cliente", "coladoId", "concretera", "configuracionSnapshotJson", "conoRevenimiento", "contenidoAirePct", "coordenadasColado", "creadoEn", "creadorId", "cucharon", "direccion", "dispositivoOrigenId", "e10x20", "e15x30", "edadCilindro", "elaboracionMuestra", "elemento", "equipoContenidoAire", "estatusBitacora", "estatusRecoleccion", "fcKgCm2", "fechaMuestreo", "finDescarga", "gpsCapturadoEn", "gpsEstado", "id", "idMuestra", "inicioDescarga", "inventarioGestionado", "laboratoristaCampo", "latitud", "llegadaObra", "localizacion", "longitud", "noMuestra", "numeroDentroColado", "numeroEspecimenes", "obra", "observaciones", "perfilClienteId", "placaRevenimiento", "precisionM", "procedencia", "remision", "residenteObra", "revenimientoCm", "revenimientoObtenido", "revenimientoObtenido2", "revisadoEn", "revisorId", "salidaPlanta", "sistema", "tempAmbienteC", "tempConcretoC", "termometro", "tipoConcreto", "tmaMm", "toleranciaRevenimiento", "ubicacion", "v50", "varilla", "version", "versionPerfilId", "viga50x15x15", "volumenM3" FROM "Muestra";
DROP TABLE "Muestra";
ALTER TABLE "new_Muestra" RENAME TO "Muestra";
CREATE UNIQUE INDEX "Muestra_idMuestra_key" ON "Muestra"("idMuestra");
CREATE INDEX "Muestra_fechaMuestreo_idx" ON "Muestra"("fechaMuestreo");
CREATE INDEX "Muestra_cliente_obra_idx" ON "Muestra"("cliente", "obra");
CREATE INDEX "Muestra_obraId_fechaMuestreo_idx" ON "Muestra"("obraId", "fechaMuestreo");
CREATE INDEX "Muestra_obraId_estatusBitacora_idx" ON "Muestra"("obraId", "estatusBitacora");
CREATE INDEX "Muestra_estatusBitacora_estatusRecoleccion_idx" ON "Muestra"("estatusBitacora", "estatusRecoleccion");
CREATE INDEX "Muestra_perfilClienteId_versionPerfilId_idx" ON "Muestra"("perfilClienteId", "versionPerfilId");
CREATE INDEX "Muestra_coladoId_creadoEn_idx" ON "Muestra"("coladoId", "creadoEn");
CREATE UNIQUE INDEX "Muestra_coladoId_numeroDentroColado_key" ON "Muestra"("coladoId", "numeroDentroColado");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Obra_codigo_key" ON "Obra"("codigo");
CREATE INDEX IF NOT EXISTS "Obra_estado_actualizadoEn_idx" ON "Obra"("estado", "actualizadoEn");
CREATE INDEX IF NOT EXISTS "Obra_nombreNormalizado_idx" ON "Obra"("nombreNormalizado");
CREATE INDEX IF NOT EXISTS "Obra_clienteNormalizado_idx" ON "Obra"("clienteNormalizado");
CREATE UNIQUE INDEX IF NOT EXISTS "Obra_clienteNormalizado_nombreNormalizado_key" ON "Obra"("clienteNormalizado", "nombreNormalizado");

-- Backfill determinista de Obras a partir de datos historicos existentes en Colado y Muestra
INSERT OR IGNORE INTO "Obra" (
    "id",
    "nombre",
    "nombreNormalizado",
    "cliente",
    "clienteNormalizado",
    "estado",
    "ciudad",
    "direccion",
    "coordenadasTexto",
    "latitud",
    "longitud",
    "precisionM",
    "creadoEn",
    "actualizadoEn"
)
SELECT
    'obra_' || lower(hex(randomblob(12))) AS "id",
    TRIM(sub."obra") AS "nombre",
    LOWER(TRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(sub."obra", 'á', 'a'), 'é', 'e'), 'í', 'i'), 'ó', 'o'), 'ú', 'u'), 'ñ', 'n'), 'ü', 'u'))) AS "nombreNormalizado",
    TRIM(sub."cliente") AS "cliente",
    LOWER(TRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(sub."cliente", 'á', 'a'), 'é', 'e'), 'í', 'i'), 'ó', 'o'), 'ú', 'u'), 'ñ', 'n'), 'ü', 'u'))) AS "clienteNormalizado",
    'ACTIVA' AS "estado",
    sub."ciudad",
    sub."direccion",
    sub."coordenadasColado" AS "coordenadasTexto",
    sub."latitud",
    sub."longitud",
    sub."precisionM",
    CURRENT_TIMESTAMP AS "creadoEn",
    CURRENT_TIMESTAMP AS "actualizadoEn"
FROM (
    SELECT "cliente", "obra", "ciudad", "direccion", "coordenadasColado", "latitud", "longitud", "precisionM" FROM "Colado" WHERE "obra" IS NOT NULL AND TRIM("obra") != ''
    UNION
    SELECT "cliente", "obra", "ciudad", "direccion", "coordenadasColado", "latitud", "longitud", "precisionM" FROM "Muestra" WHERE "obra" IS NOT NULL AND TRIM("obra") != ''
) sub
GROUP BY
    LOWER(TRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(sub."cliente", 'á', 'a'), 'é', 'e'), 'í', 'i'), 'ó', 'o'), 'ú', 'u'), 'ñ', 'n'), 'ü', 'u'))),
    LOWER(TRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(sub."obra", 'á', 'a'), 'é', 'e'), 'í', 'i'), 'ó', 'o'), 'ú', 'u'), 'ñ', 'n'), 'ü', 'u')));

-- Actualizar obraId en Colado existente
UPDATE "Colado"
SET "obraId" = (
    SELECT o."id" FROM "Obra" o
    WHERE o."clienteNormalizado" = LOWER(TRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE("Colado"."cliente", 'á', 'a'), 'é', 'e'), 'í', 'i'), 'ó', 'o'), 'ú', 'u'), 'ñ', 'n'), 'ü', 'u')))
      AND o."nombreNormalizado" = LOWER(TRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE("Colado"."obra", 'á', 'a'), 'é', 'e'), 'í', 'i'), 'ó', 'o'), 'ú', 'u'), 'ñ', 'n'), 'ü', 'u')))
    LIMIT 1
)
WHERE "obraId" IS NULL;

-- Actualizar obraId en Muestra existente
UPDATE "Muestra"
SET "obraId" = (
    SELECT o."id" FROM "Obra" o
    WHERE o."clienteNormalizado" = LOWER(TRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE("Muestra"."cliente", 'á', 'a'), 'é', 'e'), 'í', 'i'), 'ó', 'o'), 'ú', 'u'), 'ñ', 'n'), 'ü', 'u')))
      AND o."nombreNormalizado" = LOWER(TRIM(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE("Muestra"."obra", 'á', 'a'), 'é', 'e'), 'í', 'i'), 'ó', 'o'), 'ú', 'u'), 'ñ', 'n'), 'ü', 'u')))
    LIMIT 1
)
WHERE "obraId" IS NULL;

PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
