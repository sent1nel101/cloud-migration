/**
 * Home Page (/)
 *
 * Main landing page for FutureMap. Handles the career roadmap generation flow:
 * 1. Show hero + form for first-time visitors
 * 2. Show loading state while generating roadmap
 * 3. Display results + pricing after generation
 *
 * State Management:
 * - formSubmitted: Whether user has submitted the form
 * - roadmap: The generated AI roadmap data
 * - loading: Whether API call is in progress
 */

"use client"

import { useState, useEffect, Suspense } from "react"
import * as React from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import Header from "@/components/Header"
import InputForm from "@/components/InputForm"
import RoadmapDisplay from "@/components/RoadmapDisplay"
import PricingSection from "@/components/PricingSection"
import Footer from "@/components/Footer"
import type { CareerInput, Roadmap } from "@/types/index"

function HomeContent() {
  const router = useRouter()
  const { data: session, status } = useSession()

  // Track whether user has submitted the initial form
  const [formSubmitted, setFormSubmitted] = useState(false)
  // Stores the AI-generated roadmap object
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null)
  // Track API call loading state
  const [loading, setLoading] = useState(false)
  // Track API error messages
  const [errorMessage, setErrorMessage] = useState("")
  // Store prefill values from URL params
  const [prefillValues, setPrefillValues] = useState<
    Partial<CareerInput> | undefined
  >()
  // Ref to form section for scroll-to functionality
  const formSectionRef = React.useRef<HTMLDivElement>(null)
  const searchParams = useSearchParams()

  // Redirect logged-in users to dashboard
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      router.push("/dashboard")
    }
  }, [status, session, router])

  // Extract prefill values from URL params on mount
  useEffect(() => {
    const role = searchParams.get("role")
    const years = searchParams.get("years")
    const goals = searchParams.get("goals")
    const skills = searchParams.get("skills")
    const education = searchParams.get("education")

    if (role || years || goals || skills || education) {
      setPrefillValues({
        currentRole: role || undefined,
        yearsExperience: years ? parseInt(years) : undefined,
        goals: goals || undefined,
        skills: skills ? skills.split(",").map((s) => s.trim()) : undefined,
        educationLevel: education || undefined,
      })
    }
  }, [searchParams])

  /**
   * Scrolls the page to the form section with smooth animation.
   */
  const scrollToForm = () => {
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  /**
   * Submits career input form to /api/roadmap endpoint.
   * Generates AI roadmap and displays results on success.
   * Displays an inline error message on failure..
   *
   * @param formData - User's career information
   */
  const handleSubmit = async (formData: CareerInput) => {
    // Clear any previous error messages
    setErrorMessage("")
    setLoading(true)
    try {
      const response = await fetch("/api/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      // Handle API errors
      if (!response.ok) {
        if (response.status === 429) {
          const errorData = await response.json().catch(() => null)
          const seconds = errorData?.retryAfter

          if (
            typeof seconds === "number" &&
            Number.isFinite(seconds) &&
            seconds > 0
          ) {
            setErrorMessage(
              `Too many requests. Please try again in ${seconds} seconds.`,
            )
          } else {
            setErrorMessage(`Rate limit exceeded. Please try again later.`)
          }
        } else if (response.status === 400) {
          setErrorMessage("Please check your form details and try again.")
        } else {
          setErrorMessage(
            "Failed to generate roadmap. Please try again later.",
          )
        }
        return
      }

      // Parse and store the roadmap
      const data = await response.json()
      console.log("=== ROADMAP RESPONSE ===")
      console.log("Has skill_gaps?", !!data.skill_gaps)
      console.log("Has resource_categories?", !!data.resource_categories)
      console.log("Keys in response:", Object.keys(data))
      setRoadmap(data)
      setFormSubmitted(true)
    } catch {
      setErrorMessage("Failed to generate roadmap. Please try again later.")
    } finally {
      setLoading(false)
    }
  }

  // Show loading state while checking auth status
  if (status === "loading") {
    return (
      <div className="app-container">
        <Header />
        <main
          className="main-content"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "60vh",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                display: "inline-block",
                animation: "spin 1s linear infinite",
                borderRadius: "50%",
                width: "3rem",
                height: "3rem",
                borderBottom: "2px solid var(--primary-color)",
              }}
            ></div>
            <p style={{ marginTop: "1rem" }}>Loading...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="app-container">
      <Header />

      {!formSubmitted ? (
        <main className="main-content">
          {/* Hero Section */}
          <section className="hero">
            <div className="hero-content">
              <h1>Map Your Next Career Move</h1>
              <p>
                Changing fields, moving up, or starting over? Get a
                personalized roadmap for any career, from nursing and the
                trades to finance, teaching, and tech.
              </p>
              <button
                onClick={scrollToForm}
                className="hero-badge"
                style={{
                  cursor: "pointer",
                  border: "2px solid var(--primary-color)",
                  background: "rgba(59, 130, 246, 0.1)",
                  color: "white",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  fontSize: "1rem",
                  fontWeight: "600",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--primary-color)"
                  e.currentTarget.style.color = "white"
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(59, 130, 246, 0.1)"
                  e.currentTarget.style.color = "white"
                }}
              >
                ✓ Free Career Roadmap
              </button>
            </div>
          </section>

          {/* Input Form Section */}
          <section className="form-section" ref={formSectionRef}>
            <div className="container-md">
              <p role="alert">{errorMessage}</p>
              <InputForm
                onSubmit={handleSubmit}
                loading={loading}
                initialValues={prefillValues}
              />
            </div>
          </section>

          {/* Info Section */}
          <section className="info-section">
            <div className="container-md">
              <h2>How It Works</h2>
              <div className="info-grid">
                <div className="info-card">
                  <div className="info-card-number">1</div>
                  <h3>Share Your Profile</h3>
                  <p>
                    Tell us about your current role, skills, and career goals.
                  </p>
                </div>
                <div className="info-card">
                  <div className="info-card-number">2</div>
                  <h3>Personalized Analysis</h3>
                  <p>
                    We analyze your profile and build a path tailored to your
                    target career.
                  </p>
                </div>
                <div className="info-card">
                  <div className="info-card-number">3</div>
                  <h3>Your Roadmap</h3>
                  <p>
                    Get actionable steps, timelines, and skill recommendations.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Sign Up Benefits Section */}
          <section
            className="info-section"
            style={{
              background:
                "linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(79, 172, 254, 0.08) 100%)",
              borderTop: "1px solid rgba(59, 130, 246, 0.2)",
            }}
          >
            <div className="container-md">
              <div style={{ textAlign: "center", marginBottom: "2rem" }}>
                <h2>Save Your Progress & Unlock More Features</h2>
                <p
                  style={{
                    fontSize: "1.1rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  Create a free account to get the most out of FutureMap
                </p>
              </div>
              <div className="info-grid" style={{ marginBottom: "2rem" }}>
                <div
                  className="info-card"
                  style={{
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(59, 130, 246, 0.2)",
                  }}
                >
                  <h3>Save Multiple Roadmaps</h3>
                  <p>
                    Generate and save multiple career roadmaps. Compare
                    different career paths and come back to them anytime.
                  </p>
                </div>
                <div
                  className="info-card"
                  style={{
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(59, 130, 246, 0.2)",
                  }}
                >
                  <h3>Track Your Progress</h3>
                  <p>
                    Monitor your career transition with a personal dashboard.
                    Check off completed milestones and stay motivated.
                  </p>
                </div>
                <div
                  className="info-card"
                  style={{
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(59, 130, 246, 0.2)",
                  }}
                >
                  <h3>Upgrade When Ready</h3>
                  <p>
                    Start free and upgrade to Professional or Premium later for
                    personalized resume guidance templates and advanced
                    recommendations.
                  </p>
                </div>
              </div>
              <div style={{ textAlign: "center", padding: "1rem 0" }}>
                <button
                  onClick={() => router.push("/auth/signup")}
                  className="cta-button"
                  style={{
                    fontSize: "1.1rem",
                    padding: "14px 32px",
                  }}
                >
                  Create Free Account
                </button>
                <p
                  style={{
                    fontSize: "0.9rem",
                    color: "var(--text-secondary)",
                    marginTop: "1rem",
                  }}
                >
                  No credit card required • Takes 2 minutes • Free forever tier
                  available
                </p>
              </div>
            </div>
          </section>

          {/* Resume Upload CTA Section - HIDDEN FOR NOW */}
          {false && (
            <section
              className="info-section"
              style={{
                background:
                  "linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(79, 172, 254, 0.05) 100%)",
              }}
            >
              <div className="container-md">
                <div style={{ textAlign: "center", padding: "2rem 0" }}>
                  <h2>Fast Track Your Roadmap</h2>
                  <p style={{ fontSize: "1.1rem", marginBottom: "1.5rem" }}>
                    Upload your resume to auto-fill your profile details. Skip
                    manual data entry and get your personalized career roadmap
                    in seconds.
                  </p>
                  <p
                    style={{
                      fontSize: "0.95rem",
                      color: "var(--text-secondary)",
                      marginBottom: "1.5rem",
                    }}
                  >
                    Resume upload is available to registered users. Create a
                    free account to get started.
                  </p>
                  <button
                    onClick={() => router.push("/auth/signup")}
                    className="hero-badge"
                    style={{
                      cursor: "pointer",
                      border: "2px solid var(--primary-color)",
                      background: "var(--primary-color)",
                      color: "white",
                      padding: "12px 24px",
                      borderRadius: "8px",
                      fontSize: "1rem",
                      fontWeight: "600",
                      transition: "all 0.3s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = "0.9"
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = "1"
                    }}
                  >
                    Sign Up Free
                  </button>
                </div>
              </div>
            </section>
          )}
        </main>
      ) : (
        <main className="main-content" style={{ padding: "1.5rem" }}>
          {loading ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "6rem 0",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    display: "inline-block",
                    animation: "spin 1s linear infinite",
                    borderRadius: "50%",
                    width: "3rem",
                    height: "3rem",
                    borderBottom: "2px solid var(--primary-color)",
                  }}
                ></div>
                <p style={{ marginTop: "1rem", fontSize: "1rem" }}>
                  Generating your personalized career roadmap...
                </p>
              </div>
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          ) : roadmap ? (
            <>
              <RoadmapDisplay roadmap={roadmap} />
              <PricingSection />
              <button
                onClick={() => setFormSubmitted(false)}
                className="btn btn-secondary no-print"
                style={{ margin: "2rem auto", display: "block" }}
              >
                Generate Another Roadmap
              </button>
            </>
          ) : null}
        </main>
      )}

      <Footer />
    </div>
  )
}

export default function Home() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HomeContent />
    </Suspense>
  )
}
