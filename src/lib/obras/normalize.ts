/**
 * Utilidades de normalización para catálogo de Obras y Clientes en ENSALIA.
 * 
 * En SQLite, la comparación con LIKE o contains solo es insensible a mayúsculas
 * para caracteres ASCII (A-Z/a-z). Esta función normaliza cualquier cadena eliminando
 * diacríticos/acentos (NFD), colapsando espacios múltiples o saltos de línea y pasando
 * a minúsculas, garantizando índices únicos consistentes y búsquedas rápidas.
 */
export function normalizeCatalogText(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/**
 * Genera una tupla clave para deduplicar o comparar cliente y obra
 */
export function getObraUniqueKey(cliente: string, obra: string): {
  clienteNormalizado: string;
  nombreNormalizado: string;
} {
  return {
    clienteNormalizado: normalizeCatalogText(cliente),
    nombreNormalizado: normalizeCatalogText(obra),
  };
}
