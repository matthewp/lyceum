import type { APIRoute } from "astro";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { validateToken } from "../auth.ts";
import { createMcpServer } from "../mcp.ts";
import { baseUrl, storage } from "../lib/context.ts";
import { json } from "../lib/http.ts";

function unauthorized(): Response {
  return new Response(null, {
    status: 401,
    headers: { "WWW-Authenticate": `Bearer resource_metadata="${baseUrl}/.well-known/oauth-authorization-server"` },
  });
}

// Stateless: a server and transport per request.
export const POST: APIRoute = async ({ request }) => {
  if (!validateToken(request.headers.get("authorization") ?? undefined)) return unauthorized();
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  const server = createMcpServer(storage, baseUrl);
  await server.connect(transport);
  try {
    return await transport.handleRequest(request);
  } finally {
    await server.close();
  }
};

const notAllowed: APIRoute = ({ request }) => {
  if (!validateToken(request.headers.get("authorization") ?? undefined)) return unauthorized();
  return json({ jsonrpc: "2.0", error: { code: -32000, message: "Method not allowed." }, id: null }, 405);
};
export const GET = notAllowed;
export const DELETE = notAllowed;
