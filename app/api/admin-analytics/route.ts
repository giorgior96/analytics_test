import { NextResponse } from "next/server";

const proxyTarget = (
  process.env.BOATS_API_PROXY_TARGET || "https://batoo-api.65-108-208-5.nip.io"
).replace(/\/$/, "");

export async function GET(request: Request) {
  const adminKey = process.env.BATOO_ADMIN_API_KEY;

  if (!adminKey) {
    return NextResponse.json(
      {
        ok: false,
        error: "BATOO_ADMIN_API_KEY is not configured.",
      },
      { status: 501 },
    );
  }

  const incomingUrl = new URL(request.url);
  const targetUrl = new URL("/api/v1/admin/search_analytics/summary", proxyTarget);

  for (const [key, value] of incomingUrl.searchParams.entries()) {
    targetUrl.searchParams.append(key, value);
  }

  const response = await fetch(targetUrl, {
    headers: {
      "X-Admin-Api-Key": adminKey,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  const body = await response.text();

  return new NextResponse(body, {
    status: response.status,
    headers: {
      "content-type": response.headers.get("content-type") || "application/json",
    },
  });
}
