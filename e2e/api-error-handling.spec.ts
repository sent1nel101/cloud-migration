import { test, expect } from "@playwright/test"

test("displays retry guidance when rate limited", async ({ page }) => {
  await page.route("**/api/roadmap", (route) =>
    route.fulfill({
      status: 429,
      json: {
        error: "Too many requests. Please try again later.",
        retryAfter: 30,
      },
    }),
  )
  await page.goto("/")
  // Fill the current job title.
  await page.locator('input[name="currentRole"]').fill("Software Engineer")

  // Fill yearsExperience with the value 5.
  await page.locator('input[name="yearsExperience"]').fill("5")

  // Fill goals with 'Become a senior software developer'.
  await page
    .locator('textarea[name="goals"]')
    .fill("Become a software developer")

  // Click the Generate My Career Roadmap button.
  await page
    .getByRole("button", { name: "Generate My Career Roadmap" })
    .click()

  // Check that the API error is handled.
  const errorMessage = page.locator(".form-section").getByRole("alert")
  await expect(errorMessage).toBeVisible()
  await expect(errorMessage).toContainText("Too many requests")
  await expect(errorMessage).toContainText("30 seconds")
  await expect(page.locator('input[name="currentRole"]')).toHaveValue(
    "Software Engineer",
  )
  await expect(page.locator('input[name="yearsExperience"]')).toHaveValue("5")
  await expect(page.locator('textarea[name="goals"]')).toHaveValue(
    "Become a software developer",
  )
  await expect(
    page.getByRole("button", { name: "Generate My Career Roadmap" }),
  ).toBeEnabled()

  // Begin listening for the API request before clicking.
  const requestPromise = page.waitForRequest("**/api/roadmap", {
    timeout: 10000,
  })

  // Click the Generate My Career Roadmap button.
  await page.locator('button:has-text("Generate My Career Roadmap")').click()
  const request = await requestPromise
  expect(request.postDataJSON().yearsExperience).toBe(5)
  expect(request.postDataJSON().currentRole).toBe("Software Engineer")
  expect(request.postDataJSON().goals).toBe("Become a software developer")
})

test("displays check form details prompt", async ({ page }) => {
  await page.route("**/api/roadmap", (route) =>
    route.fulfill({
      status: 400,
      json: {
        error: "Invalid request. Please check your input.",
      },
    }),
  )
  await page.goto("/")
  // Fill the current job title.
  await page.locator('input[name="currentRole"]').fill("Software Engineer")

  // Fill yearsExperience with the value 5.
  await page.locator('input[name="yearsExperience"]').fill("5")

  // Fill goals with 'Become a senior software developer'.
  await page
    .locator('textarea[name="goals"]')
    .fill("Become a software developer")

  // Click the Generate My Career Roadmap button.
  await page
    .getByRole("button", { name: "Generate My Career Roadmap" })
    .click()

  // Check that the API error is handled.
  const errorMessage = page.locator(".form-section").getByRole("alert")
  await expect(errorMessage).toBeVisible()
  await expect(errorMessage).toContainText(
    "Please check your form details and try again.",
  )
  await expect(page.locator('input[name="currentRole"]')).toHaveValue(
    "Software Engineer",
  )
  await expect(page.locator('input[name="yearsExperience"]')).toHaveValue("5")
  await expect(page.locator('textarea[name="goals"]')).toHaveValue(
    "Become a software developer",
  )
  await expect(
    page.getByRole("button", { name: "Generate My Career Roadmap" }),
  ).toBeEnabled()
})

test("server failure with a non-JSON response", async ({ page }) => {
  await page.route("**/api/roadmap", (route) =>
    route.fulfill({
      status: 500,
      contentType: "text/html",
      body: "<html>Internal Server Error</html>",
    }),
  )
  await page.goto("/")
  // Fill the current job title.
  await page.locator('input[name="currentRole"]').fill("Software Engineer")

  // Fill yearsExperience with the value 5.
  await page.locator('input[name="yearsExperience"]').fill("5")

  // Fill goals with 'Become a senior software developer'.
  await page
    .locator('textarea[name="goals"]')
    .fill("Become a software developer")

  // Click the Generate My Career Roadmap button.
  await page
    .getByRole("button", { name: "Generate My Career Roadmap" })
    .click()

  // Check that the API error is handled.
  const errorMessage = page.locator(".form-section").getByRole("alert")
  await expect(errorMessage).toBeVisible()
  await expect(errorMessage).toContainText(
    "Failed to generate roadmap. Please try again later.",
  )
  await expect(page.locator('input[name="currentRole"]')).toHaveValue(
    "Software Engineer",
  )
  await expect(page.locator('input[name="yearsExperience"]')).toHaveValue("5")
  await expect(page.locator('textarea[name="goals"]')).toHaveValue(
    "Become a software developer",
  )
  await expect(
    page.getByRole("button", { name: "Generate My Career Roadmap" }),
  ).toBeEnabled()
})

test("handles fetch failure", async ({ page }) => {
  await page.route("**/api/roadmap", (route) => route.abort())
  await page.goto("/")

  // Fill the current job title.
  await page.locator('input[name="currentRole"]').fill("Software Engineer")

  // Fill yearsExperience with the value 5.
  await page.locator('input[name="yearsExperience"]').fill("5")

  // Fill goals with 'Become a senior software developer'.
  await page
    .locator('textarea[name="goals"]')
    .fill("Become a software developer")

  // Click the Generate My Career Roadmap button.
  await page
    .getByRole("button", { name: "Generate My Career Roadmap" })
    .click()

  //Check for failure message when fetch fails
  const errorMessage = page.locator(".form-section").getByRole("alert")
  await expect(errorMessage).toBeVisible()
  await expect(errorMessage).toContainText(
    "Failed to generate roadmap. Please try again later.",
  )
  await expect(page.locator('input[name="currentRole"]')).toHaveValue(
    "Software Engineer",
  )
  await expect(page.locator('input[name="yearsExperience"]')).toHaveValue("5")
  await expect(page.locator('textarea[name="goals"]')).toHaveValue(
    "Become a software developer",
  )
  await expect(
    page.getByRole("button", { name: "Generate My Career Roadmap" }),
  ).toBeEnabled()
})

test("displays fallback guidance when retry timing is missing", async ({
  page,
}) => {
  await page.route("**/api/roadmap", (route) =>
    route.fulfill({
      status: 429,
      json: {
        error: "Too many requests. Please try again later.",
      },
    }),
  )
  await page.goto("/")
  // Fill the current job title.
  await page.locator('input[name="currentRole"]').fill("Software Engineer")

  // Fill yearsExperience with the value 5.
  await page.locator('input[name="yearsExperience"]').fill("5")

  // Fill goals with 'Become a senior software developer'.
  await page
    .locator('textarea[name="goals"]')
    .fill("Become a software developer")

  // Click the Generate My Career Roadmap button.
  await page
    .getByRole("button", { name: "Generate My Career Roadmap" })
    .click()

  // Check that the API error is handled.
  const errorMessage = page.locator(".form-section").getByRole("alert")
  await expect(errorMessage).toBeVisible()
  await expect(errorMessage).toHaveText(
    "Rate limit exceeded. Please try again later.",
  )
  await expect(page.locator('input[name="currentRole"]')).toHaveValue(
    "Software Engineer",
  )
  await expect(page.locator('input[name="yearsExperience"]')).toHaveValue("5")
  await expect(page.locator('textarea[name="goals"]')).toHaveValue(
    "Become a software developer",
  )
  await expect(
    page.getByRole("button", { name: "Generate My Career Roadmap" }),
  ).toBeEnabled()

  // Begin listening for the API request before clicking.
  const requestPromise = page.waitForRequest("**/api/roadmap", {
    timeout: 10000,
  })

  // Click the Generate My Career Roadmap button.
  await page.locator('button:has-text("Generate My Career Roadmap")').click()
  const request = await requestPromise
  expect(request.postDataJSON().yearsExperience).toBe(5)
  expect(request.postDataJSON().currentRole).toBe("Software Engineer")
  expect(request.postDataJSON().goals).toBe("Become a software developer")
})
