import { createHash } from "node:crypto";
import { parseMultipart, type UploadedFile } from "../multipart.ts";

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function redirect(location: string, headers: Record<string, string> = {}): Response {
  return new Response(null, { status: 302, headers: { Location: location, ...headers } });
}

export function xml(body: string, contentType: string): Response {
  return new Response(body, { headers: { "Content-Type": contentType } });
}

/** A page number from ?page=, at least 1. */
export function pageParam(url: URL): number {
  return Math.max(1, parseInt(url.searchParams.get("page") ?? "1", 10) || 1);
}

/** Bytes with an ETag, answering If-None-Match with a 304. */
export function etagged(request: Request, data: Buffer | Uint8Array, contentType: string, cacheControl = "no-cache"): Response {
  const etag = `"${createHash("md5").update(data).digest("hex")}"`;
  if (request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304 });
  }
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(data.byteLength),
      "Cache-Control": cacheControl,
      ETag: etag,
    },
  });
}

/** Pass a storage download through, keeping its type, name and length. */
export async function passThrough(upstream: Response): Promise<Response> {
  if (!upstream.ok) return new Response(null, { status: upstream.status });
  const headers: Record<string, string> = {};
  for (const h of ["content-type", "content-disposition", "content-length"]) {
    const v = upstream.headers.get(h);
    if (v) headers[h] = v;
  }
  return new Response(new Uint8Array(await upstream.arrayBuffer()), { headers });
}

/** A multipart upload's file, with the parser the app has always used. */
export async function uploadedFile(request: Request): Promise<UploadedFile | null> {
  const body = Buffer.from(await request.arrayBuffer());
  return parseMultipart(body, request.headers.get("content-type") ?? "");
}
