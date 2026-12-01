import { NextRequest, NextResponse } from "next/server";
import { MAINNET_RELAY_API } from "@relayprotocol/relay-sdk";

// Relay routes the browser reaches through this proxy, which adds the server-side API key.
const ALLOWED_ROUTES: Record<string, string> = {
  "quote/v3": "POST",
  "execute/permits/v2": "POST",
  "intents/status/v3": "GET",
  "transactions/index": "POST",
};

async function proxy(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const route = (await params).path.join("/");
  if (ALLOWED_ROUTES[route] !== request.method) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.RELAY_API_KEY) headers["x-api-key"] = process.env.RELAY_API_KEY;

  const response = await fetch(
    `${MAINNET_RELAY_API}/${route}${request.nextUrl.search}`,
    {
      method: request.method,
      headers,
      body: request.method === "POST" ? await request.text() : undefined,
      cache: "no-store",
    },
  );

  return new NextResponse(response.body, {
    status: response.status,
    headers: { "Content-Type": response.headers.get("Content-Type") ?? "application/json" },
  });
}

export { proxy as GET, proxy as POST };
