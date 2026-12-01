import { Prisma } from "@prisma/client";
import { prisma, ensureSqlitePragmas } from "../src/lib/prisma";
import * as fs from "fs";
import * as path from "path";

function escapeSql(value: any): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "NULL";
  if (typeof value === "boolean") return value ? "1" : "0";
  if (typeof value === "bigint") return value.toString();
  if (value instanceof Date) return `'${value.toISOString()}'`;
  if (Prisma.Decimal.isDecimal(value)) return value.toString();
  if (value instanceof Uint8Array || Buffer.isBuffer(value)) {
    return `X'${Buffer.from(value).toString("hex")}'`;
  }
  if (typeof value === "object") return `'${JSON.stringify(value).replace(/'/g, "''")}'`;
  return `'${String(value).replace(/'/g, "''")}'`;
}

async function dumpTable(tableName: string, client: any): Promise<string[]> {
  try {
    const rows = await client.$queryRawUnsafe(`SELECT * FROM "${tableName}";`);
    if (!Array.isArray(rows) || rows.length === 0) return [];
    
    const queries: string[] = [];
    for (const row of rows) {
      const keys = Object.keys(row);
      const cols = keys.map((k) => `"${k}"`).join(", ");
      const vals = keys.map((k) => escapeSql(row[k])).join(", ");
      queries.push(`INSERT OR IGNORE INTO "${tableName}" (${cols}) VALUES (${vals});`);
    }
    return queries;
  } catch (err: any) {
    // Si la tabla no existe en la base local, simplemente se omite
    return [];
  }
}

async function main() {
  await ensureSqlitePragmas(prisma);
  const outPath = path.resolve(process.cwd(), "prisma/d1_data_seed.sql");

  // Orden respetando foreign keys:
  const tables = [
    "Operador",
    "Catalogo",
    "PerfilCliente",
    "VersionPerfil",
    "ValorCatalogoPerfil",
    "SecuenciaFolio",
    "PublicacionPerfil",
    "RecursoPerfil",
    "Obra",
    "DispositivoMovil",
    "Colado",
    "Muestra",
    "Especimen",
    "EnsayeCompresion",
    "FotoEnsayeCompresion",
    "DespachoMuestra",
    "ItemDespachoMuestra",
    "FotoMuestra",
    "TipoEquipo",
    "Equipo",
    "AsignacionEquipo",
    "CalibracionEquipo",
    "DocumentoCalibracion",
    "MantenimientoEquipo",
    "DocumentoMantenimiento",
    "MovimientoEquipo",
    "CargaInventario",
    "EmisionHojaCampo",
    "EventoHojaCampo",
    "ArchivoHojaCampo",
    "Auditoria",
    "SuscripcionLocal",
    "ModuloFeatureFlag",
  ];

  const lines: string[] = [
    "-- Exportación dinámica de datos locales hacia Cloudflare D1",
    "PRAGMA foreign_keys = OFF;",
  ];
  let totalRows = 0;

  for (const table of tables) {
    const queries = await dumpTable(table, prisma);
    if (queries.length > 0) {
      lines.push(`\n-- ${table} (${queries.length} filas)`);
      lines.push(...queries);
      totalRows += queries.length;
      console.log(`Tabla "${table}": ${queries.length} registros exportados.`);
    }
  }

  lines.push("PRAGMA foreign_keys = ON;");
  fs.writeFileSync(outPath, lines.join("\n"), "utf8");
  console.log(`\nRespaldo completo generado: ${totalRows} filas en ${outPath}`);
}

main().catch(console.error);
