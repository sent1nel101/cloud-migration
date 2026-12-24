import { test, expect } from "@playwright/test"

for (const years of [0, 1, 69, 70]) {
  // Move your existing test body here.
  test(`accepts ${years} years of experience`, async ({ page }) => {
    await page.route("**/api/roadmap", (route) =>
      route.fulfill({ status: 503, json: { error: "Mock response" } }),
    )

    await page.goto("/")
    // Fill the current job title.
    await page.locator('input[name="currentRole"]').fill("Recent graduate")

    // Fill yearsExperience with current value from array.
    await page.locator('input[name="yearsExperience"]').fill(String(years))

    // Fill goals with 'Become a software developer'.
    await page
      .locator('textarea[name="goals"]')
      .fill("Become a software developer")

    // Begin listening for the API request before clicking.
    const requestPromise = page.waitForRequest("**/api/roadmap", {
      timeout: 10000,
    })

    // Click the Generate My Career Roadmap button.
    await page.locator('button:has-text("Generate My Career Roadmap")').click()
    const request = await requestPromise
    expect(request.postDataJSON().yearsExperience).toBe(years)
  })
}
for (const years of [-1, 5.5, 71]) {
  test(`rejects ${years} years of experience`, async ({ page }) => {
    await page.route("**/api/roadmap", (route) =>
      route.fulfill({ status: 503, json: { error: "Mock response" } }),
    )

    await page.goto("/")
    // Fill the current job title.
    await page.locator('input[name="currentRole"]').fill("Recent graduate")

    // Fill yearsExperience with current value from array.
    await page.locator('input[name="yearsExperience"]').fill(String(years))

    // Fill goals with 'Become a software developer'.
    await page
      .locator('textarea[name="goals"]')
      .fill("Become a software developer")

    const experience = page.locator('input[name="yearsExperience"]')
    expect(
      await experience.evaluate((input: HTMLInputElement) =>
        input.checkValidity(),
      ),
    ).toBe(false)
  })
}

test("rejects missing job title", async ({ page }) => {
  await page.route("**/api/roadmap", (route) =>
    route.fulfill({ status: 503, json: { error: "Mock response" } }),
  )
  await page.goto("/")
  // Fill the current job title.
  await page.locator('input[name="currentRole"]').fill("")

  // Fill yearsExperience with the value 5.
  await page.locator('input[name="yearsExperience"]').fill("5")

  // Fill goals with 'Become a software developer'.
  await page
    .locator('textarea[name="goals"]')
    .fill("Become a software developer")

  // Check that the currentRole input is invalid.
  const currentRole = page.locator('input[name="currentRole"]')
  expect(
    await currentRole.evaluate((input: HTMLInputElement) =>
      input.checkValidity(),
    ),
  ).toBe(false)
})

test("rejects missing years of experience", async ({ page }) => {
  await page.route("**/api/roadmap", (route) =>
    route.fulfill({ status: 503, json: { error: "Mock response" } }),
  )
  await page.goto("/")
  // Fill the current job title.
  await page.locator('input[name="currentRole"]').fill("Recent graduate")

  // Fill yearsExperience with an empty value.
  await page.locator('input[name="yearsExperience"]').fill("")

  // Fill goals with 'Become a software developer'.
  await page
    .locator('textarea[name="goals"]')
    .fill("Become a software developer")

  // Check that the yearsExperience input is invalid.
  const yearsExperience = page.locator('input[name="yearsExperience"]')
  await expect(yearsExperience).toHaveValue("")
  expect(
    await yearsExperience.evaluate((input: HTMLInputElement) =>
      input.checkValidity(),
    ),
  ).toBe(false)
})
