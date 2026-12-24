import { gunzipSync, gzipSync } from "node:zlib";

/** Compressed JSON: keeps the whole base well under the shared cache's per-entry size limit. */
export const pack = (value: unknown): string => gzipSync(JSON.stringify(value)).toString("base64");

export const unpack = <T>(packed: string): T => JSON.parse(gunzipSync(Buffer.from(packed, "base64")).toString("utf8")) as T;
