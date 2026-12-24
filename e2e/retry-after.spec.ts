import { test, expect } from "@playwright/test"

test("returns consistent retry timing in seconds", async ({ request }) => {
  const headers = {
    "X-Forwarded-For": `test-rate-limit-${Date.now()}`,
  }
  // Use request.post() against the local API.
  // Send five requests with data: {} and verify 400.
  for (let i = 0; i < 5; i++) {
    const response = await request.post("http://localhost:3000/api/roadmap", {
      headers,
      data: {},
      maxRedirects: 0,
    })
    expect(response.status()).toBe(400)
  }
  // Send a sixth and assert 429.
  const response = await request.post("http://localhost:3000/api/roadmap", {
    headers,
    data: {},
  })
  expect(response.status()).toBe(429)
  // Compare the response header to the body's retryAfter.
  const retryAfter = response.headers()["retry-after"]
  const body = await response.json()
  expect(Number.isInteger(body.retryAfter)).toBe(true)
  expect(retryAfter).toBe(body.retryAfter.toString()) // 1 hour in seconds
})
