-- CreateTable
CREATE TABLE "Operador" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nombre" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "rol" TEXT NOT NULL DEFAULT 'OPERADOR_CAMPO',
    "pinHash" TEXT
);

-- CreateTable
CREATE TABLE "Catalogo" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tipo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Obra" (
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
    "actualizadoEn" DATETIME NOT NULL,
    CONSTRAINT "Obra_perfilClienteId_fkey" FOREIGN KEY ("perfilClienteId") REFERENCES "PerfilCliente" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Muestra" (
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

-- CreateTable
CREATE TABLE "Colado" (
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

-- CreateTable
CREATE TABLE "EmisionHojaCampo" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "muestraId" TEXT NOT NULL,
    "numeroControl" TEXT NOT NULL,
    "revision" INTEGER NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'EMITIDA',
    "versionMuestra" INTEGER NOT NULL,
    "perfilClienteId" TEXT,
    "versionPerfilId" TEXT,
    "plantillaCodigo" TEXT NOT NULL DEFAULT 'HOJA_CAMPO_CONCRETO',
    "plantillaVersion" INTEGER NOT NULL DEFAULT 1,
    "datosSnapshotJson" JSONB NOT NULL,
    "configuracionSnapshotJson" JSONB,
    "rutaPdf" TEXT NOT NULL,
    "pdfSha256" TEXT NOT NULL,
    "tamanoPdf" INTEGER NOT NULL,
    "tokenQrHash" TEXT NOT NULL,
    "emitidaPorId" TEXT NOT NULL,
    "emitidaEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sustituyeAId" TEXT,
    "motivoAnulacion" TEXT,
    "anuladaPorId" TEXT,
    "anuladaEn" DATETIME,
    CONSTRAINT "EmisionHojaCampo_muestraId_fkey" FOREIGN KEY ("muestraId") REFERENCES "Muestra" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "EmisionHojaCampo_emitidaPorId_fkey" FOREIGN KEY ("emitidaPorId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "EmisionHojaCampo_anuladaPorId_fkey" FOREIGN KEY ("anuladaPorId") REFERENCES "Operador" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "EmisionHojaCampo_sustituyeAId_fkey" FOREIGN KEY ("sustituyeAId") REFERENCES "EmisionHojaCampo" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "EventoHojaCampo" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "emisionId" TEXT NOT NULL,
    "operadorId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "detalleJson" JSONB,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "EventoHojaCampo_emisionId_fkey" FOREIGN KEY ("emisionId") REFERENCES "EmisionHojaCampo" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "EventoHojaCampo_operadorId_fkey" FOREIGN KEY ("operadorId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ArchivoHojaCampo" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "emisionId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "nombreSeguro" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "tamano" INTEGER NOT NULL,
    "hashSha256" TEXT NOT NULL,
    "rutaRelativa" TEXT NOT NULL,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ArchivoHojaCampo_emisionId_fkey" FOREIGN KEY ("emisionId") REFERENCES "EmisionHojaCampo" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PerfilCliente" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "clave" TEXT NOT NULL,
    "nombreInterno" TEXT NOT NULL,
    "esPlantillaSistema" BOOLEAN NOT NULL DEFAULT false,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "versionPublicadaId" TEXT,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL,
    CONSTRAINT "PerfilCliente_versionPublicadaId_fkey" FOREIGN KEY ("versionPublicadaId") REFERENCES "VersionPerfil" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ValorCatalogoPerfil" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "perfilId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "clave" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "metadataJson" JSONB,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL,
    CONSTRAINT "ValorCatalogoPerfil_perfilId_fkey" FOREIGN KEY ("perfilId") REFERENCES "PerfilCliente" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SecuenciaFolio" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "perfilId" TEXT NOT NULL,
    "clave" TEXT NOT NULL,
    "anio" INTEGER NOT NULL,
    "ultimoNumero" INTEGER NOT NULL DEFAULT 0,
    "actualizadoEn" DATETIME NOT NULL,
    CONSTRAINT "SecuenciaFolio_perfilId_fkey" FOREIGN KEY ("perfilId") REFERENCES "PerfilCliente" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VersionPerfil" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "perfilId" TEXT NOT NULL,
    "numeroVersion" INTEGER NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'BORRADOR',
    "basadaEnId" TEXT,
    "esquemaVersion" INTEGER NOT NULL DEFAULT 1,
    "configuracionJson" JSONB NOT NULL,
    "checksum" TEXT,
    "notas" TEXT,
    "creadaPorId" TEXT NOT NULL,
    "validadaPorId" TEXT,
    "publicadaPorId" TEXT,
    "creadaEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validadaEn" DATETIME,
    "publicadaEn" DATETIME,
    CONSTRAINT "VersionPerfil_perfilId_fkey" FOREIGN KEY ("perfilId") REFERENCES "PerfilCliente" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "VersionPerfil_basadaEnId_fkey" FOREIGN KEY ("basadaEnId") REFERENCES "VersionPerfil" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "VersionPerfil_creadaPorId_fkey" FOREIGN KEY ("creadaPorId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "VersionPerfil_validadaPorId_fkey" FOREIGN KEY ("validadaPorId") REFERENCES "Operador" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "VersionPerfil_publicadaPorId_fkey" FOREIGN KEY ("publicadaPorId") REFERENCES "Operador" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RecursoPerfil" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "versionPerfilId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "nombreSeguro" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "tamano" INTEGER NOT NULL,
    "hashSha256" TEXT NOT NULL,
    "rutaRelativa" TEXT NOT NULL,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RecursoPerfil_versionPerfilId_fkey" FOREIGN KEY ("versionPerfilId") REFERENCES "VersionPerfil" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PublicacionPerfil" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "perfilId" TEXT NOT NULL,
    "versionAnteriorId" TEXT,
    "versionNuevaId" TEXT NOT NULL,
    "operadorId" TEXT NOT NULL,
    "respaldoRuta" TEXT,
    "resultado" TEXT NOT NULL,
    "detalleJson" JSONB,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PublicacionPerfil_perfilId_fkey" FOREIGN KEY ("perfilId") REFERENCES "PerfilCliente" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "PublicacionPerfil_versionAnteriorId_fkey" FOREIGN KEY ("versionAnteriorId") REFERENCES "VersionPerfil" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "PublicacionPerfil_versionNuevaId_fkey" FOREIGN KEY ("versionNuevaId") REFERENCES "VersionPerfil" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "PublicacionPerfil_operadorId_fkey" FOREIGN KEY ("operadorId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Especimen" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "muestraId" TEXT NOT NULL,
    "numero" INTEGER NOT NULL,
    "edadDias" INTEGER,
    "tipo" TEXT NOT NULL,
    "numeroMolde" TEXT,
    "fechaEnsaye" DATETIME,
    CONSTRAINT "Especimen_muestraId_fkey" FOREIGN KEY ("muestraId") REFERENCES "Muestra" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TipoEquipo" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "requiereSerie" BOOLEAN NOT NULL DEFAULT true,
    "requiereCalibracion" BOOLEAN NOT NULL DEFAULT false,
    "esMolde" BOOLEAN NOT NULL DEFAULT false,
    "obligatorioEnMuestra" BOOLEAN NOT NULL DEFAULT false,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Equipo" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tipoId" TEXT NOT NULL,
    "numeroSerie" TEXT,
    "codigoInterno" TEXT NOT NULL,
    "marca" TEXT,
    "modelo" TEXT,
    "descripcion" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'DISPONIBLE',
    "ubicacion" TEXT,
    "fechaAlta" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaBaja" DATETIME,
    "motivoBaja" TEXT,
    "calibracionVigenteHasta" DATETIME,
    "frecuenciaCalibracionMeses" INTEGER,
    "frecuenciaMantenimientoMeses" INTEGER,
    "mantenimientoVigenteHasta" DATETIME,
    "notas" TEXT,
    "version" INTEGER NOT NULL DEFAULT 0,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL,
    "cargaInventarioId" TEXT,
    CONSTRAINT "Equipo_tipoId_fkey" FOREIGN KEY ("tipoId") REFERENCES "TipoEquipo" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Equipo_cargaInventarioId_fkey" FOREIGN KEY ("cargaInventarioId") REFERENCES "CargaInventario" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CargaInventario" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "idempotencyKey" TEXT NOT NULL,
    "operadorId" TEXT NOT NULL,
    "tipoId" TEXT NOT NULL,
    "metodo" TEXT NOT NULL,
    "estado" TEXT NOT NULL,
    "cantidadSolicitada" INTEGER NOT NULL,
    "cantidadCreada" INTEGER NOT NULL DEFAULT 0,
    "contenidoHash" TEXT NOT NULL,
    "parametrosJson" JSONB,
    "resultadoJson" JSONB,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completadoEn" DATETIME,
    CONSTRAINT "CargaInventario_operadorId_fkey" FOREIGN KEY ("operadorId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "CargaInventario_tipoId_fkey" FOREIGN KEY ("tipoId") REFERENCES "TipoEquipo" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AsignacionEquipo" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "muestraId" TEXT NOT NULL,
    "equipoId" TEXT NOT NULL,
    "especimenId" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'ASIGNADA',
    "asignadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "asignadoPorId" TEXT NOT NULL,
    "devueltoEn" DATETIME,
    "devueltoPorId" TEXT,
    "observacionesEntrega" TEXT,
    "observacionesDevolucion" TEXT,
    "tipoCodigoSnapshot" TEXT NOT NULL,
    "tipoNombreSnapshot" TEXT NOT NULL,
    "codigoInternoSnapshot" TEXT NOT NULL,
    "numeroSerieSnapshot" TEXT,
    CONSTRAINT "AsignacionEquipo_muestraId_fkey" FOREIGN KEY ("muestraId") REFERENCES "Muestra" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "AsignacionEquipo_equipoId_fkey" FOREIGN KEY ("equipoId") REFERENCES "Equipo" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "AsignacionEquipo_especimenId_fkey" FOREIGN KEY ("especimenId") REFERENCES "Especimen" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "AsignacionEquipo_asignadoPorId_fkey" FOREIGN KEY ("asignadoPorId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "AsignacionEquipo_devueltoPorId_fkey" FOREIGN KEY ("devueltoPorId") REFERENCES "Operador" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CalibracionEquipo" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "equipoId" TEXT NOT NULL,
    "fechaCalibracion" DATETIME NOT NULL,
    "vigenteHasta" DATETIME,
    "resultado" TEXT NOT NULL,
    "certificado" TEXT,
    "proveedor" TEXT,
    "observaciones" TEXT,
    "laboratorioCalibracion" TEXT,
    "numeroAcreditacion" TEXT,
    "incertidumbre" TEXT,
    "registradoPorId" TEXT NOT NULL,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CalibracionEquipo_equipoId_fkey" FOREIGN KEY ("equipoId") REFERENCES "Equipo" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "CalibracionEquipo_registradoPorId_fkey" FOREIGN KEY ("registradoPorId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MovimientoEquipo" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "equipoId" TEXT NOT NULL,
    "muestraId" TEXT,
    "cargaInventarioId" TEXT,
    "operadorId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "estadoAntes" TEXT,
    "estadoDespues" TEXT,
    "detalleJson" JSONB,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MovimientoEquipo_equipoId_fkey" FOREIGN KEY ("equipoId") REFERENCES "Equipo" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "MovimientoEquipo_muestraId_fkey" FOREIGN KEY ("muestraId") REFERENCES "Muestra" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "MovimientoEquipo_cargaInventarioId_fkey" FOREIGN KEY ("cargaInventarioId") REFERENCES "CargaInventario" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "MovimientoEquipo_operadorId_fkey" FOREIGN KEY ("operadorId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Auditoria" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "muestraId" TEXT,
    "operadorId" TEXT NOT NULL,
    "accion" TEXT NOT NULL,
    "estadoAntes" TEXT,
    "estadoDespues" TEXT,
    "motivo" TEXT,
    "cambiosJson" JSONB,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "coladoId" TEXT,
    CONSTRAINT "Auditoria_muestraId_fkey" FOREIGN KEY ("muestraId") REFERENCES "Muestra" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Auditoria_coladoId_fkey" FOREIGN KEY ("coladoId") REFERENCES "Colado" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Auditoria_operadorId_fkey" FOREIGN KEY ("operadorId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SuscripcionLocal" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "plan" TEXT NOT NULL DEFAULT 'STARTER',
    "estado" TEXT NOT NULL DEFAULT 'ACTIVA',
    "licenciaToken" TEXT,
    "titular" TEXT NOT NULL,
    "emisor" TEXT NOT NULL DEFAULT 'ENSALIA Cloud',
    "validaDesde" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validaHasta" DATETIME,
    "dispositivosMaximos" INTEGER NOT NULL DEFAULT 1,
    "firmaDigitalSha256" TEXT,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ModuloFeatureFlag" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "suscripcionId" TEXT NOT NULL,
    "modulo" TEXT NOT NULL,
    "habilitado" BOOLEAN NOT NULL DEFAULT false,
    "limitesJson" JSONB,
    "expiraEn" DATETIME,
    "actualizadoEn" DATETIME NOT NULL,
    CONSTRAINT "ModuloFeatureFlag_suscripcionId_fkey" FOREIGN KEY ("suscripcionId") REFERENCES "SuscripcionLocal" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DocumentoCalibracion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "calibracionId" TEXT NOT NULL,
    "nombreArchivo" TEXT NOT NULL,
    "nombreSeguro" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL DEFAULT 'application/pdf',
    "tamano" INTEGER NOT NULL,
    "hashSha256" TEXT NOT NULL,
    "rutaRelativa" TEXT NOT NULL,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "subidoPorId" TEXT NOT NULL,
    CONSTRAINT "DocumentoCalibracion_calibracionId_fkey" FOREIGN KEY ("calibracionId") REFERENCES "CalibracionEquipo" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "DocumentoCalibracion_subidoPorId_fkey" FOREIGN KEY ("subidoPorId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MantenimientoEquipo" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "equipoId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL DEFAULT 'PREVENTIVO',
    "estado" TEXT NOT NULL DEFAULT 'PROGRAMADO',
    "fechaProgramada" DATETIME NOT NULL,
    "fechaRealizada" DATETIME,
    "proximoMantenimiento" DATETIME,
    "proveedor" TEXT,
    "costo" DECIMAL,
    "descripcion" TEXT NOT NULL,
    "tareasRealizadas" TEXT,
    "piezasReemplazadas" TEXT,
    "registradoPorId" TEXT NOT NULL,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL,
    CONSTRAINT "MantenimientoEquipo_equipoId_fkey" FOREIGN KEY ("equipoId") REFERENCES "Equipo" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "MantenimientoEquipo_registradoPorId_fkey" FOREIGN KEY ("registradoPorId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DocumentoMantenimiento" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mantenimientoId" TEXT NOT NULL,
    "nombreArchivo" TEXT NOT NULL,
    "nombreSeguro" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL DEFAULT 'application/pdf',
    "tamano" INTEGER NOT NULL,
    "hashSha256" TEXT NOT NULL,
    "rutaRelativa" TEXT NOT NULL,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "subidoPorId" TEXT NOT NULL,
    CONSTRAINT "DocumentoMantenimiento_mantenimientoId_fkey" FOREIGN KEY ("mantenimientoId") REFERENCES "MantenimientoEquipo" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "DocumentoMantenimiento_subidoPorId_fkey" FOREIGN KEY ("subidoPorId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DespachoMuestra" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "folio" TEXT NOT NULL,
    "tipo" TEXT NOT NULL DEFAULT 'RECOLECCION_OBRA',
    "estado" TEXT NOT NULL DEFAULT 'PROGRAMADO',
    "fechaProgramada" DATETIME NOT NULL,
    "fechaSalida" DATETIME,
    "fechaRetorno" DATETIME,
    "choferOperadorId" TEXT NOT NULL,
    "vehiculo" TEXT,
    "placas" TEXT,
    "origen" TEXT,
    "destino" TEXT,
    "observaciones" TEXT,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL,
    CONSTRAINT "DespachoMuestra_choferOperadorId_fkey" FOREIGN KEY ("choferOperadorId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ItemDespachoMuestra" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "despachoId" TEXT NOT NULL,
    "muestraId" TEXT NOT NULL,
    "especimenId" TEXT,
    "estadoItem" TEXT NOT NULL DEFAULT 'PENDIENTE',
    "horaRecoleccion" DATETIME,
    "tempRecoleccionC" DECIMAL,
    "condicionEspecimen" TEXT,
    "observaciones" TEXT,
    "firmaRecibidoNombre" TEXT,
    "firmaRecibidoCargo" TEXT,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL,
    CONSTRAINT "ItemDespachoMuestra_despachoId_fkey" FOREIGN KEY ("despachoId") REFERENCES "DespachoMuestra" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ItemDespachoMuestra_muestraId_fkey" FOREIGN KEY ("muestraId") REFERENCES "Muestra" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ItemDespachoMuestra_especimenId_fkey" FOREIGN KEY ("especimenId") REFERENCES "Especimen" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "EnsayeCompresion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "especimenId" TEXT NOT NULL,
    "equipoPrensaId" TEXT,
    "operadorEnsayeId" TEXT NOT NULL,
    "fechaHoraEnsaye" DATETIME NOT NULL,
    "edadRealDias" INTEGER NOT NULL,
    "diametroMm" DECIMAL NOT NULL,
    "longitudMm" DECIMAL NOT NULL,
    "areaCm2" DECIMAL NOT NULL,
    "masaG" DECIMAL,
    "densidadKgM3" DECIMAL,
    "cargaMaximaKn" DECIMAL NOT NULL,
    "cargaMaximaKg" DECIMAL NOT NULL,
    "resistenciaKgCm2" DECIMAL NOT NULL,
    "porcentajeFc" DECIMAL,
    "tipoFalla" TEXT NOT NULL DEFAULT 'CONO_TIPO_1',
    "condicionHumedad" TEXT NOT NULL DEFAULT 'HUMEDO_SATURADO',
    "cumpleEspecificacion" BOOLEAN NOT NULL DEFAULT true,
    "observaciones" TEXT,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL,
    CONSTRAINT "EnsayeCompresion_especimenId_fkey" FOREIGN KEY ("especimenId") REFERENCES "Especimen" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "EnsayeCompresion_equipoPrensaId_fkey" FOREIGN KEY ("equipoPrensaId") REFERENCES "Equipo" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "EnsayeCompresion_operadorEnsayeId_fkey" FOREIGN KEY ("operadorEnsayeId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "FotoEnsayeCompresion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ensayeId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL DEFAULT 'ROTURA_FRACTURA',
    "nombreArchivo" TEXT NOT NULL,
    "nombreSeguro" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL DEFAULT 'image/webp',
    "tamano" INTEGER NOT NULL,
    "hashSha256" TEXT NOT NULL,
    "rutaRelativa" TEXT NOT NULL,
    "anchoPx" INTEGER,
    "altoPx" INTEGER,
    "capturadaEn" DATETIME,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "subidoPorId" TEXT NOT NULL,
    CONSTRAINT "FotoEnsayeCompresion_ensayeId_fkey" FOREIGN KEY ("ensayeId") REFERENCES "EnsayeCompresion" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "FotoEnsayeCompresion_subidoPorId_fkey" FOREIGN KEY ("subidoPorId") REFERENCES "Operador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DispositivoMovil" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "deviceUuid" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "modelo" TEXT,
    "plataforma" TEXT NOT NULL DEFAULT 'ANDROID',
    "appVersion" TEXT,
    "codigoEnrolamiento" TEXT,
    "codigoExpiraEn" DATETIME,
    "estado" TEXT NOT NULL DEFAULT 'PENDIENTE',
    "ultimoAcceso" DATETIME,
    "ipUltimoAcceso" TEXT,
    "tokenRevocadoEn" DATETIME,
    "operadorAsignadoId" TEXT,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL,
    CONSTRAINT "DispositivoMovil_operadorAsignadoId_fkey" FOREIGN KEY ("operadorAsignadoId") REFERENCES "Operador" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "FotoMuestra" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "muestraId" TEXT NOT NULL,
    "categoria" TEXT NOT NULL DEFAULT 'MUESTREO_OLLA',
    "nombreSeguro" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL DEFAULT 'image/jpeg',
    "tamanoBytes" INTEGER NOT NULL,
    "hashSha256" TEXT NOT NULL,
    "rutaRelativa" TEXT NOT NULL,
    "anchoPx" INTEGER,
    "altoPx" INTEGER,
    "latitud" REAL,
    "longitud" REAL,
    "precisionM" REAL,
    "exifJson" TEXT,
    "capturadaEnDispositivo" DATETIME NOT NULL,
    "sincronizadaEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dispositivoId" TEXT,
    "subidoPorId" TEXT,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FotoMuestra_muestraId_fkey" FOREIGN KEY ("muestraId") REFERENCES "Muestra" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "FotoMuestra_dispositivoId_fkey" FOREIGN KEY ("dispositivoId") REFERENCES "DispositivoMovil" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "FotoMuestra_subidoPorId_fkey" FOREIGN KEY ("subidoPorId") REFERENCES "Operador" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Operador_nombre_key" ON "Operador"("nombre");

-- CreateIndex
CREATE INDEX "Catalogo_tipo_activo_idx" ON "Catalogo"("tipo", "activo");

-- CreateIndex
CREATE UNIQUE INDEX "Catalogo_tipo_nombre_key" ON "Catalogo"("tipo", "nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Obra_codigo_key" ON "Obra"("codigo");

-- CreateIndex
CREATE INDEX "Obra_estado_actualizadoEn_idx" ON "Obra"("estado", "actualizadoEn");

-- CreateIndex
CREATE INDEX "Obra_nombreNormalizado_idx" ON "Obra"("nombreNormalizado");

-- CreateIndex
CREATE INDEX "Obra_clienteNormalizado_idx" ON "Obra"("clienteNormalizado");

-- CreateIndex
CREATE UNIQUE INDEX "Obra_clienteNormalizado_nombreNormalizado_key" ON "Obra"("clienteNormalizado", "nombreNormalizado");

-- CreateIndex
CREATE UNIQUE INDEX "Muestra_idMuestra_key" ON "Muestra"("idMuestra");

-- CreateIndex
CREATE INDEX "Muestra_fechaMuestreo_idx" ON "Muestra"("fechaMuestreo");

-- CreateIndex
CREATE INDEX "Muestra_cliente_obra_idx" ON "Muestra"("cliente", "obra");

-- CreateIndex
CREATE INDEX "Muestra_obraId_fechaMuestreo_idx" ON "Muestra"("obraId", "fechaMuestreo");

-- CreateIndex
CREATE INDEX "Muestra_obraId_estatusBitacora_idx" ON "Muestra"("obraId", "estatusBitacora");

-- CreateIndex
CREATE INDEX "Muestra_estatusBitacora_estatusRecoleccion_idx" ON "Muestra"("estatusBitacora", "estatusRecoleccion");

-- CreateIndex
CREATE INDEX "Muestra_perfilClienteId_versionPerfilId_idx" ON "Muestra"("perfilClienteId", "versionPerfilId");

-- CreateIndex
CREATE INDEX "Muestra_coladoId_creadoEn_idx" ON "Muestra"("coladoId", "creadoEn");

-- CreateIndex
CREATE UNIQUE INDEX "Muestra_coladoId_numeroDentroColado_key" ON "Muestra"("coladoId", "numeroDentroColado");

-- CreateIndex
CREATE UNIQUE INDEX "Colado_folio_key" ON "Colado"("folio");

-- CreateIndex
CREATE INDEX "Colado_fechaColado_idx" ON "Colado"("fechaColado");

-- CreateIndex
CREATE INDEX "Colado_cliente_obra_idx" ON "Colado"("cliente", "obra");

-- CreateIndex
CREATE INDEX "Colado_obraId_fechaColado_idx" ON "Colado"("obraId", "fechaColado");

-- CreateIndex
CREATE INDEX "Colado_estado_actualizadoEn_idx" ON "Colado"("estado", "actualizadoEn");

-- CreateIndex
CREATE UNIQUE INDEX "EmisionHojaCampo_numeroControl_key" ON "EmisionHojaCampo"("numeroControl");

-- CreateIndex
CREATE UNIQUE INDEX "EmisionHojaCampo_tokenQrHash_key" ON "EmisionHojaCampo"("tokenQrHash");

-- CreateIndex
CREATE UNIQUE INDEX "EmisionHojaCampo_sustituyeAId_key" ON "EmisionHojaCampo"("sustituyeAId");

-- CreateIndex
CREATE INDEX "EmisionHojaCampo_muestraId_estado_emitidaEn_idx" ON "EmisionHojaCampo"("muestraId", "estado", "emitidaEn");

-- CreateIndex
CREATE UNIQUE INDEX "EmisionHojaCampo_muestraId_revision_key" ON "EmisionHojaCampo"("muestraId", "revision");

-- CreateIndex
CREATE INDEX "EventoHojaCampo_emisionId_creadoEn_idx" ON "EventoHojaCampo"("emisionId", "creadoEn");

-- CreateIndex
CREATE UNIQUE INDEX "ArchivoHojaCampo_rutaRelativa_key" ON "ArchivoHojaCampo"("rutaRelativa");

-- CreateIndex
CREATE INDEX "ArchivoHojaCampo_emisionId_tipo_creadoEn_idx" ON "ArchivoHojaCampo"("emisionId", "tipo", "creadoEn");

-- CreateIndex
CREATE UNIQUE INDEX "PerfilCliente_clave_key" ON "PerfilCliente"("clave");

-- CreateIndex
CREATE UNIQUE INDEX "PerfilCliente_versionPublicadaId_key" ON "PerfilCliente"("versionPublicadaId");

-- CreateIndex
CREATE INDEX "PerfilCliente_activo_nombreInterno_idx" ON "PerfilCliente"("activo", "nombreInterno");

-- CreateIndex
CREATE INDEX "ValorCatalogoPerfil_perfilId_tipo_activo_orden_idx" ON "ValorCatalogoPerfil"("perfilId", "tipo", "activo", "orden");

-- CreateIndex
CREATE UNIQUE INDEX "ValorCatalogoPerfil_perfilId_tipo_clave_key" ON "ValorCatalogoPerfil"("perfilId", "tipo", "clave");

-- CreateIndex
CREATE UNIQUE INDEX "SecuenciaFolio_perfilId_clave_anio_key" ON "SecuenciaFolio"("perfilId", "clave", "anio");

-- CreateIndex
CREATE INDEX "VersionPerfil_perfilId_estado_idx" ON "VersionPerfil"("perfilId", "estado");

-- CreateIndex
CREATE UNIQUE INDEX "VersionPerfil_perfilId_numeroVersion_key" ON "VersionPerfil"("perfilId", "numeroVersion");

-- CreateIndex
CREATE INDEX "RecursoPerfil_versionPerfilId_tipo_idx" ON "RecursoPerfil"("versionPerfilId", "tipo");

-- CreateIndex
CREATE INDEX "PublicacionPerfil_perfilId_creadoEn_idx" ON "PublicacionPerfil"("perfilId", "creadoEn");

-- CreateIndex
CREATE INDEX "Especimen_fechaEnsaye_idx" ON "Especimen"("fechaEnsaye");

-- CreateIndex
CREATE UNIQUE INDEX "Especimen_muestraId_numero_key" ON "Especimen"("muestraId", "numero");

-- CreateIndex
CREATE UNIQUE INDEX "TipoEquipo_codigo_key" ON "TipoEquipo"("codigo");

-- CreateIndex
CREATE INDEX "TipoEquipo_activo_nombre_idx" ON "TipoEquipo"("activo", "nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Equipo_codigoInterno_key" ON "Equipo"("codigoInterno");

-- CreateIndex
CREATE INDEX "Equipo_tipoId_estado_idx" ON "Equipo"("tipoId", "estado");

-- CreateIndex
CREATE INDEX "Equipo_calibracionVigenteHasta_idx" ON "Equipo"("calibracionVigenteHasta");

-- CreateIndex
CREATE INDEX "Equipo_cargaInventarioId_idx" ON "Equipo"("cargaInventarioId");

-- CreateIndex
CREATE UNIQUE INDEX "CargaInventario_idempotencyKey_key" ON "CargaInventario"("idempotencyKey");

-- CreateIndex
CREATE INDEX "CargaInventario_creadoEn_idx" ON "CargaInventario"("creadoEn");

-- CreateIndex
CREATE INDEX "CargaInventario_tipoId_creadoEn_idx" ON "CargaInventario"("tipoId", "creadoEn");

-- CreateIndex
CREATE INDEX "AsignacionEquipo_muestraId_estado_idx" ON "AsignacionEquipo"("muestraId", "estado");

-- CreateIndex
CREATE INDEX "AsignacionEquipo_equipoId_estado_idx" ON "AsignacionEquipo"("equipoId", "estado");

-- CreateIndex
CREATE INDEX "AsignacionEquipo_especimenId_idx" ON "AsignacionEquipo"("especimenId");

-- CreateIndex
CREATE INDEX "CalibracionEquipo_equipoId_fechaCalibracion_idx" ON "CalibracionEquipo"("equipoId", "fechaCalibracion");

-- CreateIndex
CREATE INDEX "CalibracionEquipo_vigenteHasta_idx" ON "CalibracionEquipo"("vigenteHasta");

-- CreateIndex
CREATE INDEX "MovimientoEquipo_equipoId_creadoEn_idx" ON "MovimientoEquipo"("equipoId", "creadoEn");

-- CreateIndex
CREATE INDEX "MovimientoEquipo_muestraId_creadoEn_idx" ON "MovimientoEquipo"("muestraId", "creadoEn");

-- CreateIndex
CREATE INDEX "MovimientoEquipo_cargaInventarioId_creadoEn_idx" ON "MovimientoEquipo"("cargaInventarioId", "creadoEn");

-- CreateIndex
CREATE INDEX "Auditoria_muestraId_creadoEn_idx" ON "Auditoria"("muestraId", "creadoEn");

-- CreateIndex
CREATE INDEX "Auditoria_coladoId_creadoEn_idx" ON "Auditoria"("coladoId", "creadoEn");

-- CreateIndex
CREATE UNIQUE INDEX "SuscripcionLocal_licenciaToken_key" ON "SuscripcionLocal"("licenciaToken");

-- CreateIndex
CREATE INDEX "SuscripcionLocal_plan_estado_idx" ON "SuscripcionLocal"("plan", "estado");

-- CreateIndex
CREATE INDEX "ModuloFeatureFlag_modulo_habilitado_idx" ON "ModuloFeatureFlag"("modulo", "habilitado");

-- CreateIndex
CREATE UNIQUE INDEX "ModuloFeatureFlag_suscripcionId_modulo_key" ON "ModuloFeatureFlag"("suscripcionId", "modulo");

-- CreateIndex
CREATE UNIQUE INDEX "DocumentoCalibracion_calibracionId_key" ON "DocumentoCalibracion"("calibracionId");

-- CreateIndex
CREATE UNIQUE INDEX "DocumentoCalibracion_rutaRelativa_key" ON "DocumentoCalibracion"("rutaRelativa");

-- CreateIndex
CREATE INDEX "DocumentoCalibracion_calibracionId_creadoEn_idx" ON "DocumentoCalibracion"("calibracionId", "creadoEn");

-- CreateIndex
CREATE INDEX "MantenimientoEquipo_equipoId_fechaProgramada_idx" ON "MantenimientoEquipo"("equipoId", "fechaProgramada");

-- CreateIndex
CREATE INDEX "MantenimientoEquipo_estado_fechaProgramada_idx" ON "MantenimientoEquipo"("estado", "fechaProgramada");

-- CreateIndex
CREATE UNIQUE INDEX "DocumentoMantenimiento_rutaRelativa_key" ON "DocumentoMantenimiento"("rutaRelativa");

-- CreateIndex
CREATE INDEX "DocumentoMantenimiento_mantenimientoId_idx" ON "DocumentoMantenimiento"("mantenimientoId");

-- CreateIndex
CREATE UNIQUE INDEX "DespachoMuestra_folio_key" ON "DespachoMuestra"("folio");

-- CreateIndex
CREATE INDEX "DespachoMuestra_fechaProgramada_estado_idx" ON "DespachoMuestra"("fechaProgramada", "estado");

-- CreateIndex
CREATE INDEX "DespachoMuestra_choferOperadorId_estado_idx" ON "DespachoMuestra"("choferOperadorId", "estado");

-- CreateIndex
CREATE INDEX "ItemDespachoMuestra_muestraId_idx" ON "ItemDespachoMuestra"("muestraId");

-- CreateIndex
CREATE INDEX "ItemDespachoMuestra_despachoId_estadoItem_idx" ON "ItemDespachoMuestra"("despachoId", "estadoItem");

-- CreateIndex
CREATE UNIQUE INDEX "ItemDespachoMuestra_despachoId_muestraId_especimenId_key" ON "ItemDespachoMuestra"("despachoId", "muestraId", "especimenId");

-- CreateIndex
CREATE UNIQUE INDEX "EnsayeCompresion_especimenId_key" ON "EnsayeCompresion"("especimenId");

-- CreateIndex
CREATE INDEX "EnsayeCompresion_fechaHoraEnsaye_idx" ON "EnsayeCompresion"("fechaHoraEnsaye");

-- CreateIndex
CREATE INDEX "EnsayeCompresion_equipoPrensaId_idx" ON "EnsayeCompresion"("equipoPrensaId");

-- CreateIndex
CREATE INDEX "EnsayeCompresion_operadorEnsayeId_idx" ON "EnsayeCompresion"("operadorEnsayeId");

-- CreateIndex
CREATE UNIQUE INDEX "FotoEnsayeCompresion_rutaRelativa_key" ON "FotoEnsayeCompresion"("rutaRelativa");

-- CreateIndex
CREATE INDEX "FotoEnsayeCompresion_ensayeId_tipo_idx" ON "FotoEnsayeCompresion"("ensayeId", "tipo");

-- CreateIndex
CREATE UNIQUE INDEX "DispositivoMovil_deviceUuid_key" ON "DispositivoMovil"("deviceUuid");

-- CreateIndex
CREATE UNIQUE INDEX "DispositivoMovil_codigoEnrolamiento_key" ON "DispositivoMovil"("codigoEnrolamiento");

-- CreateIndex
CREATE INDEX "DispositivoMovil_estado_idx" ON "DispositivoMovil"("estado");

-- CreateIndex
CREATE INDEX "DispositivoMovil_codigoEnrolamiento_idx" ON "DispositivoMovil"("codigoEnrolamiento");

-- CreateIndex
CREATE UNIQUE INDEX "FotoMuestra_rutaRelativa_key" ON "FotoMuestra"("rutaRelativa");

-- CreateIndex
CREATE INDEX "FotoMuestra_muestraId_idx" ON "FotoMuestra"("muestraId");

-- CreateIndex
CREATE INDEX "FotoMuestra_dispositivoId_idx" ON "FotoMuestra"("dispositivoId");

-- CreateIndex
CREATE INDEX "FotoMuestra_categoria_idx" ON "FotoMuestra"("categoria");

