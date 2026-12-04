import "server-only";

import type { NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/api-guard";
import { fetchBackend } from "@/lib/api/backend";
import { BACKEND_ENDPOINTS } from "@/lib/api/endpoints";

const headers = { "Cache-Control": "no-store" };

export async function forwardInventory(
  request: NextRequest,
  method: "GET" | "POST" | "PATCH",
  batch?: { id: string; action: "movements" | "quarantine" },
) {
  const auth = await authorizeApi("common");
  if (auth.response) {
    auth.response.headers.set("Cache-Control", "no-store");
    return auth.response;
  }

  if (batch && !/^[a-f\d]{24}$/i.test(batch.id)) {
    return Response.json({ error: "Invalid batch ID" }, { status: 400, headers });
  }
  const query = new URLSearchParams();
  if (method === "GET") {
    const fields = batch ? ["after"] : ["after", "includeProduct", "product", "warehouseCode"];
    for (const field of fields) {
      for (const value of request.nextUrl.searchParams.getAll(field)) query.append(field, value);
    }
  }
  const batchPath = batch ? "/" + batch.id + "/" + batch.action : "";
  const upstreamPath = BACKEND_ENDPOINTS.INVENTORY + batchPath + (query.size ? "?" + query : "");

  try {
    // The backend checks the current employee role for batch creation.
    const upstream = await fetchBackend(upstreamPath, {
      method,
      accessToken: auth.session.accessToken,
      body: method === "GET" ? undefined : await request.text(),
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(12_000)]),
    });
    const contentType = upstream.headers.get("Content-Type");
    return new Response(upstream.body, {
      status: upstream.status,
      headers: contentType ? { ...headers, "Content-Type": contentType } : headers,
    });
  } catch {
    return Response.json({ error: "Inventory service unavailable. Please try again." }, {
      status: 502,
      headers,
    });
  }
}
