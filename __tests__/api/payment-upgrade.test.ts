/** @jest-environment node */
/// <reference types="jest" />
import { NextRequest } from "next/server"
import { POST } from "@/app/api/payment/route"
import { prisma } from "@/lib/prisma"

const mockCreateIntent = jest.fn().mockResolvedValue({
  id: "pi_test",
  client_secret: "mock_secret",
})

jest.mock("stripe", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    paymentIntents: {
      create: (...args: unknown[]) => mockCreateIntent(...args),
    },
  })),
}))

jest.mock("next-auth", () => ({
  getServerSession: jest.fn(async () => ({
    user: { id: "test-user", email: "test@example.com", tier: "FREE" },
  })),
}))
jest.mock("@/lib/auth", () => ({ authOptions: {} }))
jest.mock("@/lib/payment-service", () => ({
  createPayment: jest.fn(async () => ({ id: "payment-test" })),
}))

// test("uses the server's Premium price", async () => {
//   const request = new NextRequest("http://localhost/api/payment", {
//     method: "POST",
//     body: JSON.stringify({ tier: "PREMIUM", amount: 100 }),
//   })
//   const response = await POST(request)
//   expect(response.status).toBe(200)
//   expect(mockCreateIntent).toHaveBeenCalledWith(
//     expect.objectContaining({ amount: 5900, currency: "usd" }),
//   )
// })
test.each([
  ["FREE", "PROFESSIONAL", 3900],
  ["FREE", "PREMIUM", 5900],
  ["PROFESSIONAL", "PREMIUM", 5900],
])(
  "charges the correct price from %s to %s",
  async (currentTier, targetTier, expectedAmount) => {
    ;(prisma.user.findUnique as jest.Mock).mockResolvedValue({
      tier: currentTier,
    })
    // Send targetTier with amount: 100.
    const request = new NextRequest("http://localhost/api/payment", {
      method: "POST",
      body: JSON.stringify({ tier: targetTier, amount: 100 }),
    })
    // Assert status 200 and Stripe amount: expectedAmount.
    const response = await POST(request)
    expect(response.status).toBe(200)
    expect(mockCreateIntent).toHaveBeenCalledWith(
      expect.objectContaining({ amount: expectedAmount, currency: "usd" }),
    )
  },
)

jest.mock("@/lib/prisma", () => ({
  prisma: { user: { findUnique: jest.fn() } },
}))

beforeEach(() => {
  ;(prisma.user.findUnique as jest.Mock).mockResolvedValue({ tier: "FREE" })
  mockCreateIntent.mockClear()
})

test.each([
  ["PREMIUM", "PROFESSIONAL"],
  ["PREMIUM", "PREMIUM"],
  ["PROFESSIONAL", "PROFESSIONAL"],
])("rejects purchase from %s to %s", async (currentTier, targetTier) => {
  ;(prisma.user.findUnique as jest.Mock).mockResolvedValue({
    tier: currentTier,
  })
  const request = new NextRequest("http://localhost/api/payment", {
    method: "POST",
    body: JSON.stringify({ tier: targetTier }),
  })
  const response = await POST(request)
  expect(response.status).toBe(409)
  expect(mockCreateIntent).not.toHaveBeenCalled()
})
