/// <reference types="jest" />
import React from "react"
import "@testing-library/jest-dom"
import { render, screen, fireEvent } from "@testing-library/react"
import RoadmapDisplay from "@/components/RoadmapDisplay"
import { buildRoadmap } from "@/lib/roadmap-builder"
import { mock } from "node:test"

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

// Test for correct resource links
test("shows the correct resource links", () => {
  render(<RoadmapDisplay roadmap={roadmap} />)

  // Check for the presence of the resource link
  const resourceLink = screen.getByRole("link", {
    name: /Search for Software Developer discussions on Reddit/i,
  })

  // expect the link to have the correct href
  expect(resourceLink).toHaveAttribute(
    "href",
    "https://www.reddit.com/search/?q=Software%20Developer",
  )
  // expect target to be _blank
  expect(resourceLink).toHaveAttribute("target", "_blank")
  // expect rel to be noopener noreferrer
  expect(resourceLink).toHaveAttribute("rel", "noopener noreferrer")
})

// Test for correct resource links for curated community resources
test("shows the correct resource links", () => {
  const roadmap = buildRoadmap(
    {
      currentRole: "Systems Analyst",
      yearsExperience: 5,
      skills: ["JavaScript", "SQL"],
      goals: "Become a DevOps Engineer",
    },
    "DevOps Engineer",
    {},
    "PREMIUM",
    new Date("2027-01-15T12:00:00Z"),
  )
  render(<RoadmapDisplay roadmap={roadmap} />)

  // Check for the presence of the resource link for curated community resources
  const resourceLink = screen.getByRole("link", {
    name: /CNCF Platform Engineering Community/i,
  })

  // expect the link to have the correct href
  expect(resourceLink).toHaveAttribute(
    "href",
    "https://contribute.cncf.io/community/tcgs/platform-engineering/",
  )
  // expect target to be _blank
  expect(resourceLink).toHaveAttribute("target", "_blank")
  // expect rel to be noopener noreferrer
  expect(resourceLink).toHaveAttribute("rel", "noopener noreferrer")
})

// test roadmap print function fires when button is clicked
test("prints the roadmap when the print button is clicked", () => {
  render(<RoadmapDisplay roadmap={roadmap} />)
  const testRoadmap = jest.spyOn(window, "print").mockImplementation(() => {})
  const printButton = screen.getByRole("button", { name: /Print Roadmap/i })
  fireEvent.click(printButton)
  expect(testRoadmap).toHaveBeenCalledTimes(1)
  testRoadmap.mockRestore()
})
