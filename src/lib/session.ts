export const INTERNAL_ACCESS_COOKIE = "labsico_internal_access";

export type AccessRole = "ADMIN" | "OPERADOR_LAB" | "TECNICO" | "LECTURA_CLIENTE";

export interface SessionPayload {
  exp: number;
  rol: AccessRole;
  label?: string;
  codeId?: string;
}

function fromBase64Url(input: string): string {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = base64.length % 4 === 0 ? "" : "=".repeat(4 - (base64.length % 4));
  const binary = atob(base64 + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifySessionToken(
  token: string | undefined,
  secret: string | undefined
): Promise<SessionPayload | null> {
  if (!token || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sigHex] = parts;
  if (!payloadB64 || !sigHex) return null;

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const expectedSig = await crypto.subtle.sign("HMAC", key, encoder.encode(payloadB64));
    const expectedHex = toHex(expectedSig);

    if (!timingSafeEqualHex(expectedHex, sigHex.toLowerCase())) {
      return null;
    }

    const parsed = JSON.parse(fromBase64Url(payloadB64)) as Partial<SessionPayload>;
    if (typeof parsed.exp !== "number" || parsed.exp <= Date.now()) {
      return null;
    }

    const rol: AccessRole =
      parsed.rol === "OPERADOR_LAB" ||
      parsed.rol === "TECNICO" ||
      parsed.rol === "LECTURA_CLIENTE"
        ? parsed.rol
        : "ADMIN";

    return {
      exp: parsed.exp,
      rol,
      label: typeof parsed.label === "string" ? parsed.label : undefined,
      codeId: typeof parsed.codeId === "string" ? parsed.codeId : undefined,
    };
  } catch {
    return null;
  }
}

export async function hashAccessCode(code: string): Promise<string> {
  const encoder = new TextEncoder();
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(code.trim()));
  return toHex(digest);
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateRandomAccessCode(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let raw = "";
  for (let i = 0; i < bytes.length; i++) {
    raw += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `LAB-${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
}
