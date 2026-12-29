/// <reference types="jest" />
import React from "react"
import "@testing-library/jest-dom"
import { render, screen, within } from "@testing-library/react"
import PricingSection from "@/components/PricingSection"

let mockUserTier = "PREMIUM"
jest.mock("next-auth/react", () => ({
  useSession: () => ({
    data: { user: { tier: mockUserTier } },
    status: "authenticated",
  }),
}))
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
}))

test("prevents Premium users from downgrading to Professional", () => {
  render(<PricingSection />)

  const professionalCard = screen
    .getByRole("heading", { name: "Professional" })
    .closest(".pricing-card") as HTMLElement

  const button = within(professionalCard).getByRole("button")
  expect(button).toBeDisabled()
  expect(button).toHaveTextContent("Downgrade Not Available")
})

test("prevents Professional users from upgrading to Professional", () => {
  mockUserTier = "PROFESSIONAL"
  render(<PricingSection />)

  const professionalCard = screen
    .getByRole("heading", { name: "Professional" })
    .closest(".pricing-card") as HTMLElement

  const button = within(professionalCard).getByRole("button")
  expect(button).toBeDisabled()
  expect(button).toHaveTextContent("Current Plan")
})

test("allows Free users to upgrade to Professional and Premium", () => {
  mockUserTier = "FREE"
  render(<PricingSection />)

  const professionalCard = screen
    .getByRole("heading", { name: "Professional" })
    .closest(".pricing-card") as HTMLElement

  const premiumCard = screen
    .getByRole("heading", { name: "Premium" })
    .closest(".pricing-card") as HTMLElement

  const professionalButton = within(professionalCard).getByRole("button")
  const premiumButton = within(premiumCard).getByRole("button")

  expect(professionalButton).not.toBeDisabled()
  expect(professionalButton).toHaveTextContent("Upgrade to Professional")
  expect(premiumButton).not.toBeDisabled()
  expect(premiumButton).toHaveTextContent("Get Premium")
})
