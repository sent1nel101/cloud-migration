/** @jest-environment node */
/// <reference types="jest" />

import { GET } from "@/app/api/health/route"
import { prisma } from "@/lib/prisma"
import { checkRateLimit } from "@/lib/rate-limiter"

jest.mock("@/lib/prisma", () => ({
  prisma: { $queryRaw: jest.fn() },
}))
jest.mock("@/lib/rate-limiter", () => ({
  checkRateLimit: jest.fn(),
}))

const query = jest.mocked(prisma.$queryRaw)
const limit = jest.mocked(checkRateLimit)

beforeEach(() => {
  jest.resetAllMocks()
  limit.mockReturnValue({ allowed: true, remaining: 4, resetIn: 60_000 })
})

test("returns uncached 200 after a read-only database query", async () => {
  query.mockResolvedValue([{ "?column?": 1 }])
  const response = await GET()

  expect(response.status).toBe(200)
  expect(response.headers.get("Cache-Control")).toBe("no-store")
  expect(await response.json()).toEqual({ status: "ok" })
  expect(query).toHaveBeenCalledTimes(1)
  expect(query).toHaveBeenCalledWith(["SELECT 1"])
})

test("returns an uncached 503 without exposing database errors", async () => {
  query.mockRejectedValue(new Error("Simulated private connection detail"))
  const response = await GET()

  expect(response.status).toBe(503)
  expect(response.headers.get("Cache-Control")).toBe("no-store")
  expect(await response.json()).toEqual({ status: "unavailable" })
  expect(query).toHaveBeenCalledTimes(1)
})

test("limits repeated probes without querying the database", async () => {
  limit.mockReturnValue({ allowed: false, remaining: 0, resetIn: 1501 })
  const response = await GET()

  expect(response.status).toBe(429)
  expect(response.headers.get("Retry-After")).toBe("2")
  expect(response.headers.get("Cache-Control")).toBe("no-store")
  expect(await response.json()).toEqual({ status: "rate_limited" })
  expect(query).not.toHaveBeenCalled()
})
