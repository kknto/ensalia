import fs from "node:fs/promises";
import path from "node:path";

interface R2PutOptions {
  httpMetadata?: { contentType?: string };
}

interface R2ObjectBody {
  arrayBuffer(): Promise<ArrayBuffer>;
  httpMetadata?: { contentType?: string };
}

interface R2BucketLike {
  put(key: string, value: ArrayBuffer | Uint8Array, options?: R2PutOptions): Promise<unknown>;
  get(key: string): Promise<R2ObjectBody | null>;
}

const CLOUDFLARE_CONTEXT_SYMBOL = Symbol.for("__cloudflare-context__");

function getR2Bucket(): R2BucketLike | undefined {
  const globalObj = globalThis as unknown as Record<symbol, { env?: { FILES_BUCKET?: R2BucketLike } } | undefined>;
  return globalObj[CLOUDFLARE_CONTEXT_SYMBOL]?.env?.FILES_BUCKET;
}

function getLocalCapturasRoot(): string {
  return path.resolve(process.env.ENSALIA_DOCUMENTS_DIR || path.join(process.cwd(), "storage", "capturas"));
}

export async function putCaptureObject(
  key: string,
  bytes: Uint8Array,
  contentType: string
): Promise<void> {
  const bucket = getR2Bucket();
  if (bucket) {
    await bucket.put(key, bytes, { httpMetadata: { contentType } });
    return;
  }

  const target = path.resolve(getLocalCapturasRoot(), key);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, bytes);
}

export async function getCaptureObject(
  key: string
): Promise<{ bytes: Uint8Array; contentType: string } | null> {
  const bucket = getR2Bucket();
  if (bucket) {
    const obj = await bucket.get(key);
    if (!obj) return null;
    const buf = await obj.arrayBuffer();
    return {
      bytes: new Uint8Array(buf),
      contentType: obj.httpMetadata?.contentType || "image/jpeg",
    };
  }

  try {
    const target = path.resolve(getLocalCapturasRoot(), key);
    const buf = await fs.readFile(target);
    return { bytes: new Uint8Array(buf), contentType: "image/jpeg" };
  } catch {
    return null;
  }
}
