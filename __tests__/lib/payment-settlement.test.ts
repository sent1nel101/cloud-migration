/** @jest-environment node */
/// <reference types="jest" />
import { prisma } from "@/lib/prisma"
import { failPayment, confirmPayment } from "@/lib/payment-service"

jest.mock("@/lib/prisma", () => {
  const db = {
    payment: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn().mockResolvedValue({ count: 1 }),
    },
    user: {
      update: jest.fn().mockResolvedValue({ tier: "PROFESSIONAL" }),
      updateMany: jest.fn().mockResolvedValue({ count: 0 }),
    },
  }
  return {
    prisma: {
      ...db,
      $transaction: jest.fn(async (fn) => fn(db)),
    },
  }
})

test("a delayed Professional payment cannot downgrade a Premium user", async () => {
  const payment = {
    stripePaymentId: "pi_test",
    userId: "test-user",
    tier: "PROFESSIONAL",
    status: "PENDING",
    amount: 3900,
    currency: "usd",
  }
  ;(prisma.payment.findUnique as jest.Mock).mockResolvedValue(payment)
  ;(prisma.payment.update as jest.Mock).mockResolvedValue({
    ...payment,
    status: "SUCCEEDED",
  })

  await confirmPayment("pi_test", 3900, "usd")

  expect(prisma.user.update).not.toHaveBeenCalled()
  expect(prisma.user.updateMany).toHaveBeenCalledWith({
    where: { id: "test-user", tier: { in: ["FREE"] } },
    data: { tier: "PROFESSIONAL" },
  })
})

beforeEach(() => jest.clearAllMocks())

test("does not process an already successful payment again", async () => {
  const payment = {
    stripePaymentId: "pi_test",
    userId: "test-user",
    tier: "PREMIUM",
    status: "SUCCEEDED",
    amount: 5900,
    currency: "usd",
    paidAt: new Date("2026-12-29T12:00:00Z"),
  }
  ;(prisma.payment.findUnique as jest.Mock).mockResolvedValue(payment)

  const result = await confirmPayment("pi_test", 5900, "usd")
  expect(result).toEqual(payment)
  expect(prisma.payment.update).not.toHaveBeenCalled()
  expect(prisma.payment.updateMany).not.toHaveBeenCalled()
  expect(prisma.user.updateMany).not.toHaveBeenCalled()
})

test.each([
  [100, "usd"],
  [5900, "eur"],
])(
  "rejects mismatched settlement: %s %s",
  async (receivedAmount, currency) => {
    ;(prisma.payment.findUnique as jest.Mock).mockResolvedValue({
      stripePaymentId: "pi_test",
      userId: "test-user",
      tier: "PREMIUM",
      status: "PENDING",
      amount: 5900,
      currency: "usd",
    })
    await expect(
      confirmPayment("pi_test", receivedAmount as number, currency as string),
    ).rejects.toThrow("Payment amount or currency mismatch")
    expect(prisma.payment.updateMany).not.toHaveBeenCalled()
    expect(prisma.user.updateMany).not.toHaveBeenCalled()
  },
)

test("does not mark a successful payment as failed", async () => {
  ;(prisma.payment.updateMany as jest.Mock).mockResolvedValueOnce({ count: 0 })
  await failPayment("pi_test")

  expect(prisma.payment.update).not.toHaveBeenCalled()
  expect(prisma.payment.updateMany).toHaveBeenCalledWith({
    where: { stripePaymentId: "pi_test", status: "PENDING" },
    data: { status: "FAILED" },
  })
  expect(prisma.user.updateMany).not.toHaveBeenCalled()
})

test("confirms a valid Premium payment and upgrades an eligible user", async () => {
  const payment = {
    stripePaymentId: "pi_test",
    userId: "test-user",
    tier: "PREMIUM",
    status: "PENDING",
    amount: 5900,
    currency: "usd",
  }
  const confirmed = { ...payment, status: "SUCCEEDED", paidAt: new Date() }

  ;(prisma.payment.findUnique as jest.Mock)
    .mockResolvedValueOnce(payment)
    .mockResolvedValueOnce(confirmed)
  ;(prisma.payment.updateMany as jest.Mock).mockResolvedValueOnce({ count: 1 })
  ;(prisma.user.updateMany as jest.Mock).mockResolvedValueOnce({ count: 1 })

  expect(await confirmPayment("pi_test", 5900, "usd")).toEqual(confirmed)
  expect(prisma.$transaction).toHaveBeenCalledTimes(1)
  expect(prisma.payment.updateMany).toHaveBeenCalledWith({
    where: {
      stripePaymentId: "pi_test",
      status: { in: ["PENDING", "FAILED"] },
    },
    data: { status: "SUCCEEDED", paidAt: expect.any(Date) },
  })
  expect(prisma.user.updateMany).toHaveBeenCalledWith({
    where: { id: "test-user", tier: { in: ["FREE", "PROFESSIONAL"] } },
    data: { tier: "PREMIUM" },
  })
})
