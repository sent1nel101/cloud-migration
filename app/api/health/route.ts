import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { checkRateLimit } from "@/lib/rate-limiter"

// A status check must execute a fresh query, not return a cached response.
export const dynamic = "force-dynamic"
export const runtime = "nodejs"
export const maxDuration = 15

const headers = { "Cache-Control": "no-store" }

export async function GET() {
  // Bound repeated probes per server instance without reading user data.
  const limit = checkRateLimit("database-health", {
    maxRequests: 5,
    windowMs: 60_000,
  })

  if (!limit.allowed) {
    return NextResponse.json(
      { status: "rate_limited" },
      {
        status: 429,
        headers: {
          ...headers,
          "Retry-After": String(Math.max(1, Math.ceil(limit.resetIn / 1000))),
        },
      },
    )
  }

  try {
    // Check connectivity only: no user records, writes or AI requests.
    await prisma.$queryRaw`SELECT 1`
    return NextResponse.json({ status: "ok" }, { status: 200, headers })
  } catch {
    // Do not disclose database errors, connection details or credentials.
    return NextResponse.json(
      { status: "unavailable" },
      { status: 503, headers },
    )
  }
}
