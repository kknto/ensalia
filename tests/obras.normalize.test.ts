import assert from "node:assert/strict";
import test from "node:test";
import { normalizeCatalogText, getObraUniqueKey } from "../src/lib/obras/normalize";

test("normalizeCatalogText normaliza acentos, mayusculas y espacios dobles", () => {
  assert.equal(normalizeCatalogText("Cimentación Torre Ñ"), "cimentacion torre n");
  assert.equal(normalizeCatalogText("  TORRE   NORTE  \t\n"), "torre norte");
  assert.equal(normalizeCatalogText("ÁÉÍÓÚ Üñáéíóú"), "aeiou unaeiou");
  assert.equal(normalizeCatalogText(""), "");
  assert.equal(normalizeCatalogText(null), "");
  assert.equal(normalizeCatalogText(undefined), "");
});

test("getObraUniqueKey produce tupla normalizada determinista", () => {
  const k1 = getObraUniqueKey("Constructora Peninsular S.A.", "Puente Nizuc - Lote 4");
  const k2 = getObraUniqueKey("CONSTRUCTORA  PENINSULAR s.a.", "puente nizuc - lote 4");
  assert.deepEqual(k1, k2);
  assert.equal(k1.clienteNormalizado, "constructora peninsular s.a.");
  assert.equal(k1.nombreNormalizado, "puente nizuc - lote 4");
});
