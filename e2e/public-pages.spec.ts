import { test, expect } from "@playwright/test"

for (const path of ["/pricing", "/features"]) {
  test(`redirects legacy ${path} to the current pricing page`, async ({ page }) => {
    await page.goto(path)
    await expect(page).toHaveURL(/\/features-pricing\/?$/)
    await expect(page.getByRole("heading", { name: "Features & Pricing" })).toBeVisible()
  })
}

test("describes Premium guidance accurately and discloses usage limits", async ({ page }) => {
  await page.goto("/features-pricing")
  const premiumCard = page.locator(".pricing-card").filter({
    has: page.getByRole("heading", { name: "Premium", exact: true }),
  })
  await expect(premiumCard).toContainText("59")
  await expect(premiumCard).toContainText("Four resume guidance templates")
  await expect(premiumCard).toContainText("Professional community resources")
  await expect(premiumCard).not.toContainText("Multiple resume versions")
  await expect(premiumCard).not.toContainText("Certification roadmap by ROI")
  await expect(page.locator(".pricing-faq")).toContainText("subject to usage limits")
})
