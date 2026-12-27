/** @jest-environment node */
/// <reference types="jest" />
import { NextRequest } from "next/server"
import { POST } from "@/app/api/roadmap/route"
import Anthropic from "@anthropic-ai/sdk"
import { getCachedRoadmapContent } from "@/lib/roadmap-cache"

jest.mock("@anthropic-ai/sdk", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    messages: {
      create: jest
        .fn()
        .mockRejectedValue(new Error("Simulated provider failure")),
    },
  })),
}))

jest.mock("next-auth", () => ({
  getServerSession: jest.fn().mockResolvedValue(null),
}))
jest.mock("@/lib/auth", () => ({ authOptions: {} }))
jest.mock("@/lib/prisma", () => ({ prisma: {} }))
jest.mock("@/lib/roadmap-service", () => ({
  saveRoadmap: jest.fn(),
}))
jest.mock("@/lib/roadmap-cache", () => ({
  getCachedRoadmapContent: jest.fn().mockResolvedValue(null),
  saveRoadmapContentToCache: jest.fn(),
}))

test("returns 503 when AI target inference fails", async () => {
  const request = new NextRequest("http://localhost:3000/api/roadmap", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      currentRole: "Recent graduate",
      yearsExperience: 0,
      skills: ["JavaScript"],
      goals: "Become a software developer",
    }),
  })

  const response = await POST(request)

  // TODO: Assert that the HTTP status is 503.
  expect(response.status).toBe(503)
  // TODO: Assert that getCachedRoadmapContent was not called.
  expect(getCachedRoadmapContent).not.toHaveBeenCalled()
})

test("rejects a truncated target role", async () => {
  const create = jest.mocked(Anthropic).mock.results[0].value.messages
    .create as jest.Mock

  create.mockResolvedValueOnce({
    stop_reason: "max_tokens",
    content: [{ type: "text", text: "Software" }],
  })

  const request = new NextRequest("http://localhost:3000/api/roadmap", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      currentRole: "Recent graduate",
      yearsExperience: 0,
      skills: ["JavaScript"],
      goals: "Become a software developer",
    }),
  })

  const response = await POST(request)
  expect(response.status).toBe(503)
  expect(getCachedRoadmapContent).not.toHaveBeenCalled()
})

test("returns 503 when roadmap content generation fails", async () => {
  const create = jest.mocked(Anthropic).mock.results[0].value.messages
    .create as jest.Mock

  create.mockResolvedValueOnce({
    stop_reason: "end_turn",
    content: [{ type: "text", text: "Software Developer" }],
  })
  create.mockRejectedValueOnce(new Error("Content generation failed"))

  const request = new NextRequest("http://localhost:3000/api/roadmap", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      currentRole: "Recent graduate",
      yearsExperience: 0,
      skills: ["JavaScript"],
      goals: "Become a software developer",
    }),
  })

  const response = await POST(request)
  expect(response.status).toBe(503)
  const body = await response.json()
  expect(body).toHaveProperty("error")
  expect(body).not.toHaveProperty("title")
})
