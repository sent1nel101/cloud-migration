import { buildRoadmap } from "@/lib/roadmap-builder"
import { test, expect } from "@playwright/test"

test("hides non-roadmap content when printing", async ({ page }) => {
  const roadmap = buildRoadmap(
    {
      currentRole: "Systems Analyst",
      yearsExperience: 5,
      skills: ["JavaScript", "SQL"],
      goals: "Become a software developer",
    },
    "Software Developer",
    {},
    "FREE",
  )

  await page.route("**/api/roadmap", (route) =>
    route.fulfill({ status: 200, json: roadmap }),
  )
  await page.goto("/")
  // Fill the current job title.
  await page.locator('input[name="currentRole"]').fill("Systems Analyst")

  // Fill yearsExperience with the value 5.
  await page.locator('input[name="yearsExperience"]').fill("5")

  // Fill goals with 'Become a software developer'.
  await page
    .locator('textarea[name="goals"]')
    .fill("Become a software developer")

  // Click the Generate My Career Roadmap button.
  await page
    .getByRole("button", { name: "Generate My Career Roadmap" })
    .click()

  // assert that the roadmap title is visible after clicking the Generate My Career Roadmap button
  await expect(
    page.getByRole("heading", { name: roadmap.title }),
  ).toBeVisible()

  // assert that the Choose Your Path heading and Generate Another Roadmap button are visible after clicking the Generate My Career Roadmap button
  await expect(
    page.getByRole("heading", { name: "Choose Your Path" }),
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: "Generate Another Roadmap" }),
  ).toBeVisible()
  // assert that the print roadmap button is visible in screen media
  const printButton = page.getByRole("button", { name: /Print Roadmap/i })
  await expect(printButton).toBeVisible()

  // Begin testing print media formatting
  await page.emulateMedia({ media: "print" })

  //expect pricing section to be hidden when print button is clicked
  await expect(page.locator(".pricing-section")).toBeHidden()

  //expect roadmap to remain visible when print button is clicked
  await expect(
    page.getByRole("heading", { name: roadmap.title }),
  ).toBeVisible()

  //Assert that the roadmap title remains visible, but those Choose Your Path and Generate Another Roadmap buttons are hidden
  await expect(
    page.getByRole("heading", { name: "Choose Your Path" }),
  ).not.toBeVisible()
  await expect(
    page.getByRole("button", { name: "Generate Another Roadmap" }),
  ).not.toBeVisible()
  // assert that the print roadmap button is visible in screen media
  await expect(printButton).not.toBeVisible()

  //assert that the roadmap title, Choose Your Path heading, and print roadmap button are visible after returning to screen media
  await page.emulateMedia({ media: "screen" })
  await expect(
    page.getByRole("heading", { name: roadmap.title }),
  ).toBeVisible()
  await expect(
    page.getByRole("heading", { name: "Choose Your Path" }),
  ).toBeVisible()
  await expect(
    page.getByRole("button", { name: "Generate Another Roadmap" }),
  ).toBeVisible()
  await expect(printButton).toBeVisible()
})
