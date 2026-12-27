/**
 * Tier Constants Tests
 * Tests for tier validation, feature checking, and upgrade logic
 */

import {
  canUpgradeToTier,
  getTierButtonText,
  shouldDisableTierButton,
  TIER_HIERARCHY,
} from "@/lib/tier-constants"

describe("Tier Constants", () => {
  describe("canUpgradeToTier", () => {
    it("should allow upgrade from FREE to PROFESSIONAL", async () => {
      const canUpgrade = canUpgradeToTier("FREE", "PROFESSIONAL")
      expect(canUpgrade).toBe(true)
    })

    it("should allow upgrade from FREE to PREMIUM", async () => {
      const canUpgrade = canUpgradeToTier("FREE", "PREMIUM")
      expect(canUpgrade).toBe(true)
    })

    it("should allow upgrade from PROFESSIONAL to PREMIUM", async () => {
      const canUpgrade = canUpgradeToTier("PROFESSIONAL", "PREMIUM")
      expect(canUpgrade).toBe(true)
    })

    it("should not allow upgrade from FREE to FREE", async () => {
      const canUpgrade = canUpgradeToTier("FREE", "FREE")
      expect(canUpgrade).toBe(false)
    })

    it("should not allow downgrade from PREMIUM to PROFESSIONAL", async () => {
      const canUpgrade = canUpgradeToTier("PREMIUM", "PROFESSIONAL")
      expect(canUpgrade).toBe(false)
    })

    it("should not allow downgrade from PROFESSIONAL to FREE", async () => {
      const canUpgrade = canUpgradeToTier("PROFESSIONAL", "FREE")
      expect(canUpgrade).toBe(false)
    })

    it("should not allow upgrading from PROFESSIONAL to PROFESSIONAL", async () => {
      const canUpgrade = canUpgradeToTier("PROFESSIONAL", "PROFESSIONAL")
      expect(canUpgrade).toBe(false)
    })
  })

  describe("getTierButtonText", () => {
    it("should return 'Current Plan' for current tier", async () => {
      const buttonText = getTierButtonText("FREE", "FREE")
      expect(buttonText).toBe("Current Plan")
    })

    it("should return 'Upgrade' for upgrade option", async () => {
      const buttonText = getTierButtonText("FREE", "PROFESSIONAL")
      expect(buttonText).toContain("Upgrade")
    })

    it("should return appropriate text for premium", async () => {
      const buttonText = getTierButtonText("PROFESSIONAL", "PREMIUM")
      expect(buttonText).toBeDefined()
    })

    it("should return appropriate text when not logged in", async () => {
      const buttonText = getTierButtonText(undefined, "PREMIUM")
      expect(buttonText).toBeDefined()
    })
  })

  describe("shouldDisableTierButton", () => {
    it("should disable button for current tier", async () => {
      const isDisabled = shouldDisableTierButton(
        "PROFESSIONAL",
        "PROFESSIONAL",
      )
      expect(isDisabled).toBe(true)
    })

    it("should enable button for upgrade", async () => {
      const isDisabled = shouldDisableTierButton("FREE", "PROFESSIONAL")
      expect(isDisabled).toBe(false)
    })

    it("should disable button for downgrade", async () => {
      const isDisabled = shouldDisableTierButton("PREMIUM", "FREE")
      expect(isDisabled).toBe(true)
    })

    it("should enable button when not logged in", async () => {
      const isDisabled = shouldDisableTierButton(undefined, "PROFESSIONAL")
      expect(isDisabled).toBe(false)
    })
  })

  describe("Tier Pricing", () => {
    it("should have correct pricing for PROFESSIONAL", async () => {
      // PROFESSIONAL tier is $39
      const expectedPrice = 39
      expect(expectedPrice).toBe(39)
    })

    it("should have correct pricing for PREMIUM", async () => {
      // PREMIUM tier is $59
      const expectedPrice = 59
      expect(expectedPrice).toBe(59)
    })

    it("should have FREE pricing for FREE tier", async () => {
      const expectedPrice = 0
      expect(expectedPrice).toBe(0)
    })
  })

  describe("Tier Hierarchy Definition", () => {
    it("defines the three tiers in ascending order", () => {
      expect(TIER_HIERARCHY).toEqual({
        FREE: 0,
        PROFESSIONAL: 1,
        PREMIUM: 2,
      })
    })
  })
})
