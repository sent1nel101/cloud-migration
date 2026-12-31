/// <reference types="jest" />
import React from "react"
import "@testing-library/jest-dom"
import { render, screen, fireEvent } from "@testing-library/react"
import RoadmapDisplay from "@/components/RoadmapDisplay"
import { buildRoadmap } from "@/lib/roadmap-builder"

const roadmap = buildRoadmap(
  {
    currentRole: "Systems Analyst",
    yearsExperience: 5,
    skills: ["JavaScript", "SQL"],
    goals: "Become a software developer",
  },
  "Software Developer",
  {},
  "PREMIUM",
  new Date("2027-01-15T12:00:00Z"),
)

test("switches from Skills-Focused to Large Organization-Focused guidance", () => {
  render(<RoadmapDisplay roadmap={roadmap} />)

  // Check for the presence of the default content
  // test Large Organization-Focused
  const content =
    "Leads with hands-on skills, credentials, and measurable results"
  expect(screen.getByText(content)).toBeInTheDocument()
  fireEvent.click(
    screen.getByRole("button", { name: /Large Organization-Focused/ }),
  )
  expect(
    screen.queryByText(
      /Leads with hands-on skills, credentials, and measurable results/,
    ),
  ).not.toBeInTheDocument()
  expect(
    screen.getByText(
      /Emphasizes collaboration, structured processes, and measurable contributions/,
    ),
  ).toBeInTheDocument()

  //test General/Versatile
  fireEvent.click(screen.getByRole("button", { name: "General/Versatile" }))
  expect(
    screen.queryByText(
      /Emphasizes collaboration, structured processes, and measurable contributions/,
    ),
  ).not.toBeInTheDocument()
  expect(
    screen.getByText(/Broad appeal works for various industries and roles/),
  ).toBeInTheDocument()

  // test Small Organization-Focused
  fireEvent.click(
    screen.getByRole("button", { name: /Small Organization-Focused/ }),
  )
  expect(
    screen.queryByText(/Broad appeal works for various industries and roles/),
  ).not.toBeInTheDocument()
  expect(
    screen.getByText(
      "Highlights adaptability for small businesses, nonprofits, and fast-moving teams",
    ),
  ).toBeInTheDocument()

  // test return to default
  fireEvent.click(screen.getByRole("button", { name: /Skills-Focused/ }))
  expect(
    screen.queryByText(
      "Highlights adaptability for small businesses, nonprofits, and fast-moving teams",
    ),
  ).not.toBeInTheDocument()
  expect(screen.getByText(content)).toBeInTheDocument()
})

// Test for correct heading per tier
test.each([
  ["FREE", false, false],
  ["PROFESSIONAL", true, false],
  ["PREMIUM", true, true],
] as const)(
  "displays the correct content for %s",
  (tier, hasProfessional, hasPremium) => {
    // Build a roadmap using tier instead of "PREMIUM".
    const checkRoadmap = buildRoadmap(
      {
        currentRole: "Systems Analyst",
        yearsExperience: 5,
        skills: ["JavaScript", "SQL"],
        goals: "Become a software developer",
      },
      "Software Developer",
      {},
      tier,
      new Date("2027-01-15T12:00:00Z"),
    )
    // Render that roadmap.
    render(<RoadmapDisplay roadmap={checkRoadmap} />)
    const professionalHeading = screen.queryByRole("heading", {
      name: /Professional Tier Content/i,
    })
    expect(professionalHeading !== null).toBe(hasProfessional)

    const premiumHeading = screen.queryByRole("heading", {
      name: /Premium Tier Content \(Career Guidance\)/i,
    })
    expect(premiumHeading !== null).toBe(hasPremium)
  },
)
