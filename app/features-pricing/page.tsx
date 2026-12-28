"use client"

import Link from "next/link"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Header from "@/components/Header"
import Footer from "@/components/Footer"
import {
  canUpgradeToTier,
  getTierButtonText,
  shouldDisableTierButton,
  type TierLevel,
} from "@/lib/tier-constants"

export default function FeaturesPricing() {
  const { data: session } = useSession()
  const router = useRouter()
  const userTier = (session?.user as any)?.tier || undefined

  const handleUpgrade = (tier: TierLevel) => {
    // Free tier - no payment needed
    if (tier === "FREE") {
      router.push("/")
      return
    }

    // Not logged in - redirect to signin
    if (!userTier) {
      router.push("/auth/signin")
      return
    }

    // Check if user can upgrade to this tier
    if (!canUpgradeToTier(userTier, tier)) {
      alert(
        "You cannot downgrade to a lower tier. Please contact support if you need to modify your plan.",
      )
      return
    }

    // Proceed to checkout
    router.push(`/checkout?tier=${tier}`)
  }
  return (
    <div className="app-container">
      <Header />
      <main className="main-content">
        <div className="page-container">
          <h1>Features & Pricing</h1>

          <section className="intro-section">
            <p>
              FutureMap provides comprehensive AI-powered career planning at
              every stage. Choose the plan that's right for you.
            </p>
          </section>

          {/* PRICING SECTION */}
          <section className="features-pricing-section">
            <h2>Pricing Plans</h2>

            <div className="pricing-grid">
              <div className="pricing-card">
                {userTier === "FREE" && (
                  <div className="current-plan-badge">✓ Current Plan</div>
                )}
                <div className="pricing-header">
                  <h3>Free</h3>
                  <div className="price">
                    <span className="currency">$</span>
                    <span className="amount">0</span>
                    <span className="period">forever</span>
                  </div>
                </div>

                <div className="pricing-features">
                  <p className="feature-intro">Forever free, no credit card</p>
                  <ul>
                    <li>✓ Full 4-phase career roadmap</li>
                    <li>✓ Complete skill gaps analysis</li>
                    <li>✓ Recommended career paths</li>
                    <li>✓ Personalized timeline</li>
                    <li>✓ Printable PDF roadmap</li>
                    {/* Resume upload hidden for now */}
                    <li>✗ Course &amp; training links</li>
                    <li>✗ Resume optimization</li>
                  </ul>
                </div>
                <button
                  onClick={() => handleUpgrade("FREE")}
                  className="pricing-button"
                  disabled={shouldDisableTierButton(userTier, "FREE")}
                  style={
                    shouldDisableTierButton(userTier, "FREE")
                      ? { opacity: 0.6, cursor: "not-allowed" }
                      : {}
                  }
                >
                  {getTierButtonText(userTier, "FREE")}
                </button>
              </div>

              <div className="pricing-card featured">
                <div className="popular-badge">Most Popular</div>
                {userTier === "PROFESSIONAL" && (
                  <div className="current-plan-badge">✓ Current Plan</div>
                )}
                <div className="pricing-header">
                  <h3>Professional</h3>
                  <div className="price">
                    <span className="currency">$</span>
                    <span className="amount">39</span>
                    <span className="period">one-time</span>
                  </div>
                </div>

                <div className="pricing-features">
                  <p className="feature-intro">Detailed roadmap + resources</p>
                  <ul>
                    <li>✓ Everything in Free</li>
                    <li>
                      ✓ Course &amp; training links for your target career
                    </li>
                    <li>✓ Portfolio project ideas</li>
                    <li>✓ Skills gap prioritized by demand</li>
                    <li>✓ Resume tailoring suggestions</li>
                    <li>✗ Personalized resume guidance</li>
                  </ul>
                </div>
                <button
                  onClick={() => handleUpgrade("PROFESSIONAL")}
                  className="pricing-button pricing-button-primary"
                  disabled={shouldDisableTierButton(userTier, "PROFESSIONAL")}
                  style={
                    shouldDisableTierButton(userTier, "PROFESSIONAL")
                      ? { opacity: 0.6, cursor: "not-allowed" }
                      : {}
                  }
                >
                  {getTierButtonText(userTier, "PROFESSIONAL")}
                </button>
              </div>

              <div className="pricing-card">
                {userTier === "PREMIUM" && (
                  <div className="current-plan-badge">✓ Current Plan</div>
                )}
                <div className="pricing-header">
                  <h3>Premium</h3>
                  <div className="price">
                    <span className="currency">$</span>
                    <span className="amount">59</span>
                    <span className="period">one-time</span>
                  </div>
                </div>

                <div className="pricing-features">
                  <p className="feature-intro">
                    Complete career transformation
                  </p>
                  <ul>
                    <li>✓ Everything in Professional</li>
                    <li>✓ Personalized resume guidance</li>
                    <li>✓ Four resume guidance templates</li>
                    <li>✓ LinkedIn profile optimization</li>
                    <li>✓ Professional community resources</li>
                    <li>✓ One revision/update (3 months)</li>
                  </ul>
                </div>
                <button
                  onClick={() => handleUpgrade("PREMIUM")}
                  className="pricing-button"
                  disabled={shouldDisableTierButton(userTier, "PREMIUM")}
                  style={
                    shouldDisableTierButton(userTier, "PREMIUM")
                      ? { opacity: 0.6, cursor: "not-allowed" }
                      : {}
                  }
                >
                  {getTierButtonText(userTier, "PREMIUM")}
                </button>
              </div>
            </div>
          </section>

          {/* FEATURES BY TIER */}
          <section className="features-section">
            <h2>Features by Tier</h2>

            <div className="features-grid">
              <div className="feature-tier">
                <h3>Free Tier</h3>
                <div className="feature-list">
                  <div className="feature-item">
                    <h4>4-Phase Career Roadmap</h4>
                    <p>
                      Get a personalized 4-phase migration path tailored to
                      your career goals
                    </p>
                  </div>
                  <div className="feature-item">
                    <h4>Complete Skill Gap Analysis</h4>
                    <p>
                      Identify exactly what skills you need to develop for your
                      target role
                    </p>
                  </div>
                  <div className="feature-item">
                    <h4>Personalized Timeline</h4>
                    <p>
                      Realistic month-by-month timeline to complete your career
                      transition
                    </p>
                  </div>
                  <div className="feature-item">
                    <h4>Recommended Career Paths</h4>
                    <p>
                      Explore alternative roles and progression options in your
                      industry
                    </p>
                  </div>
                  <div className="feature-item">
                    <h4>Salary Insights</h4>
                    <p>
                      Market-based salary ranges for your target role and
                      location
                    </p>
                  </div>
                  <div className="feature-item">
                    <h4>Printable PDF Roadmap</h4>
                    <p>
                      Export your personalized roadmap as a PDF for offline
                      reference
                    </p>
                  </div>
                </div>
              </div>

              <div className="feature-tier featured">
                <div className="tier-badge">Most Popular</div>
                <h3>Professional Tier</h3>
                <div className="feature-list">
                  <div className="feature-item">
                    <h4>Everything in Free</h4>
                    <p>All free tier features included</p>
                  </div>
                  <div className="feature-item">
                    <h4>Course &amp; Training Links</h4>
                    <p>
                      Links to courses, training programs, and certifications
                      for your target career on Coursera, edX, LinkedIn
                      Learning, CareerOneStop, and more
                    </p>
                  </div>
                  <div className="feature-item">
                    <h4>Experience &amp; Portfolio Ideas</h4>
                    <p>
                      Ideas for projects, volunteering, and work samples to
                      build during your transition
                    </p>
                  </div>
                  <div className="feature-item">
                    <h4>Skills Gap Prioritized</h4>
                    <p>Skills ranked by market demand and salary impact</p>
                  </div>
                  <div className="feature-item">
                    <h4>Resume Tailoring Suggestions</h4>
                    <p>
                      Specific tips for tailoring your resume to your target
                      role
                    </p>
                  </div>
                </div>
              </div>

              <div className="feature-tier">
                <h3>Premium Tier</h3>
                <div className="feature-list">
                  <div className="feature-item">
                    <h4>Everything in Professional</h4>
                    <p>All Professional tier features included</p>
                  </div>
                  <div className="feature-item">
                    <h4>Personalized Resume Guidance</h4>
                    <p>
                      Get personalized suggestions for tailoring your resume to
                      your target role
                    </p>
                  </div>
                  <div className="feature-item">
                    <h4>Four Resume Guidance Templates</h4>
                    <p>
                      Explore four approaches to presenting your experience to
                      different employers
                    </p>
                  </div>
                  <div className="feature-item">
                    <h4>LinkedIn Profile Optimization</h4>
                    <p>
                      Specific copy suggestions to optimize your LinkedIn
                      profile
                    </p>
                  </div>
                  <div className="feature-item">
                    <h4>Professional Community Resources</h4>
                    <p>
                      Links to relevant professional communities for your target career
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* COMPARISON TABLE */}
          <section className="comparison-section">
            <h2>Feature Comparison</h2>
            <div className="comparison-table">
              <table>
                <thead>
                  <tr>
                    <th>Feature</th>
                    <th>Free</th>
                    <th>Professional</th>
                    <th>Premium</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>4-Phase Career Roadmap</td>
                    <td>✓</td>
                    <td>✓</td>
                    <td>✓</td>
                  </tr>
                  <tr>
                    <td>Complete Skill Gap Analysis</td>
                    <td>✓</td>
                    <td>✓</td>
                    <td>✓</td>
                  </tr>
                  <tr>
                    <td>Personalized Timeline</td>
                    <td>✓</td>
                    <td>✓</td>
                    <td>✓</td>
                  </tr>
                  <tr>
                    <td>Recommended Career Paths</td>
                    <td>✓</td>
                    <td>✓</td>
                    <td>✓</td>
                  </tr>
                  <tr>
                    <td>Printable PDF Roadmap</td>
                    <td>✓</td>
                    <td>✓</td>
                    <td>✓</td>
                  </tr>

                  <tr>
                    <td>Course &amp; Training Links</td>
                    <td></td>
                    <td>✓</td>
                    <td>✓</td>
                  </tr>
                  <tr>
                    <td>Experience &amp; Portfolio Ideas</td>
                    <td></td>
                    <td>✓</td>
                    <td>✓</td>
                  </tr>
                  <tr>
                    <td>Skills Gap Prioritized by Demand</td>
                    <td></td>
                    <td>✓</td>
                    <td>✓</td>
                  </tr>
                  <tr>
                    <td>Resume Tailoring Suggestions</td>
                    <td></td>
                    <td>✓</td>
                    <td>✓</td>
                  </tr>
                  <tr>
                    <td>Personalized Resume Guidance</td>
                    <td></td>
                    <td></td>
                    <td>✓</td>
                  </tr>
                  <tr>
                    <td>Four Resume Guidance Templates</td>
                    <td></td>
                    <td></td>
                    <td>✓</td>
                  </tr>
                  <tr>
                    <td>LinkedIn Profile Optimization</td>
                    <td></td>
                    <td></td>
                    <td>✓</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* FAQ */}
          <section className="pricing-faq">
            <h2>Frequently Asked Questions</h2>

            <div className="faq-item">
              <h3>Is the free tier really free forever?</h3>
              <p>
                Yes. The free tier gives you access to your complete 4-phase
                career roadmap, skill gap analysis, and timeline forever. No
                credit card needed. Roadmap generation is subject to usage limits.
              </p>
            </div>

            <div className="faq-item">
              <h3>Can I upgrade later?</h3>
              <p>
                Absolutely. Start with the free tier and upgrade to
                Professional or Premium anytime. Sign in to save your roadmaps
                in your dashboard.
              </p>
            </div>

            <div className="faq-item">
              <h3>Do you offer refunds?</h3>
              <p>
                We offer a 30-day refund window with the following structure:
              </p>
              <ul style={{ marginLeft: "20px" }}>
                <li>
                  <strong>Before Processing (100%):</strong> No work has been
                  done yet
                </li>
                <li>
                  <strong>Technical Error (100%):</strong> Your system failed
                  to deliver
                </li>
                <li>
                  <strong>Content Delivered (0-15%):</strong> We keep the bulk
                  to cover usage and processing fees
                </li>
              </ul>
              <p>
                To request a refund, email contact@darecmcdaniel.info with your
                reason. Our team will review your request and arrange the
                refund accordingly.
              </p>
            </div>

            <div className="faq-item">
              <h3>What payment methods do you accept?</h3>
              <p>
                We accept all major credit cards (Visa, Mastercard, American
                Express), PayPal, and Google Pay. All payments are processed
                securely.
              </p>
            </div>
          </section>

          {/* CTA */}
          <section className="pricing-cta">
            <h2>Ready to Transform Your Career?</h2>
            <p>
              Start your free roadmap generation today. No credit card
              required.
            </p>
            <Link href="/" className="cta-button cta-primary">
              Generate Your Roadmap
            </Link>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  )
}
