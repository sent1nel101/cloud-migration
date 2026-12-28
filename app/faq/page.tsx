import Header from "@/components/Header"
import Footer from "@/components/Footer"

const faqSections = [
  {
    title: "Getting Started",
    items: [
      {
        question: "What is FutureMap?",
        answer:
          "FutureMap is an AI-powered career planning tool that helps you explore a new career, identify skills to develop, and create a step-by-step transition plan.",
      },
      {
        question: "How do I get started?",
        answer:
          "Complete the career form on the home page with your current role, years of experience, education, skills, and career goals. FutureMap uses this information to create a personalized four-phase roadmap.",
      },
      {
        question: "Do I need to create an account?",
        answer:
          "No. You can generate and print a free roadmap without creating an account. Create a free account to save roadmaps in your dashboard or access paid upgrades.",
      },
      {
        question: "Can I use FutureMap if I have no work experience?",
        answer:
          "Yes. Recent graduates and people entering the workforce can enter zero years of experience and describe their career goals.",
      },
    ],
  },
  {
    title: "Pricing & Billing",
    items: [
      {
        question: "Is the Free tier really free?",
        answer:
          "Yes. The Free tier includes a four-phase career roadmap, skill gap analysis, recommended career paths, an estimated timeline, and printing. No credit card is required. Roadmap generation is subject to usage limits.",
      },
      {
        question: "What does Professional include?",
        answer:
          "Professional includes the Free tier features plus relevant course and training links, certification and license resources, portfolio or experience ideas, and suggestions for tailoring your resume.",
      },
      {
        question: "What does Premium include?",
        answer:
          "Premium includes the Professional features plus resume guidance organized into four different approaches, LinkedIn profile suggestions, career transition guidance, and relevant professional community resources.",
      },
      {
        question: "Are paid upgrades subscriptions?",
        answer: (
          <>
            No. Professional and Premium are optional one-time payments. View
            the <a href="/features-pricing">Features &amp; Pricing</a> page for
            current prices and plan details.
          </>
        ),
      },
      {
        question: "How do I request a refund?",
        answer: (
          <>
            Contact us within 30 days of purchase at{" "}
            <a href="mailto:contact@darecmcdaniel.info">
              contact@darecmcdaniel.info
            </a>
            . Refund eligibility and amounts depend on the processing and
            delivery status described in our{" "}
            <a href="/terms">Terms of Service</a>.
          </>
        ),
      },
    ],
  },
  {
    title: "Features & Capabilities",
    items: [
      {
        question: "How does roadmap generation work?",
        answer:
          "FutureMap uses Claude AI to identify a target role from your career goals and generate role-specific content. It combines this content with your experience and skills to build your personalized roadmap. Relevant role-specific content may be reused to improve efficiency.",
      },
      {
        question: "How accurate are the roadmaps?",
        answer:
          "Roadmaps are AI-assisted planning suggestions, not guarantees of employment, salary, or completion time. Verify recommended training, credentials, licensing requirements, and salary information with current authoritative sources.",
      },
      {
        question: "Can I save or generate multiple roadmaps?",
        answer:
          "Yes. Sign in to save roadmaps in your dashboard and explore different career paths. Guests can also generate roadmaps, subject to the applicable usage limits.",
      },
      {
        question: "Can I print or download my roadmap?",
        answer:
          "Yes. Select Print Roadmap to open your browser's print dialog. You can print it or choose Save as PDF if your browser supports that option.",
      },
      {
        question: "Does FutureMap support careers outside technology?",
        answer:
          "Yes. FutureMap is designed for career exploration across a variety of industries, including healthcare, education, business, trades, and technology.",
      },
    ],
  },
  {
    title: "Data & Privacy",
    items: [
      {
        question: "What information does FutureMap use?",
        answer:
          "FutureMap uses the career information you provide to generate your roadmap. If you create an account, account information and saved roadmaps are stored to support your dashboard. Guest roadmaps are not saved to a personal dashboard.",
      },
      {
        question: "Does FutureMap use external service providers?",
        answer: (
          <>
            Yes. FutureMap uses external providers for AI processing, hosting,
            database storage, and payments. See the{" "}
            <a href="/privacy">Privacy Policy</a> for details about information
            handling. Avoid entering confidential or sensitive information in
            the career form.
          </>
        ),
      },
      {
        question: "Can I request deletion of my account and data?",
        answer: (
          <>
            Yes. Contact{" "}
            <a href="mailto:contact@darecmcdaniel.info">
              contact@darecmcdaniel.info
            </a>{" "}
            to request account or data deletion. See our{" "}
            <a href="/privacy">Privacy Policy</a> for retention details.
          </>
        ),
      },
    ],
  },
  {
    title: "Support & Troubleshooting",
    items: [
      {
        question: "Are there roadmap generation limits?",
        answer:
          "Yes. Guests can make up to five roadmap generation requests per hour. Signed-in users can make up to twenty requests per hour. These limits help maintain service availability.",
      },
      {
        question: "What if my roadmap does not match my goals?",
        answer:
          "Try describing a more specific target role or updating your career goals and skills before generating another roadmap. Review the results as a guide and adapt them to your circumstances.",
      },
      {
        question: "What if roadmap generation fails?",
        answer:
          "Follow any error or retry instructions displayed on the page. If the problem continues, contact support with a brief description of the issue.",
      },
      {
        question: "How do I get help?",
        answer: (
          <>
            Email{" "}
            <a href="mailto:contact@darecmcdaniel.info">
              contact@darecmcdaniel.info
            </a>{" "}
            with your questions or feedback.
          </>
        ),
      },
    ],
  },
]

export default function FAQ() {
  return (
    <div className="app-container">
      <Header />
      <main className="main-content">
        <div className="page-container">
          <h1>Frequently Asked Questions</h1>

          <section className="faq-intro">
            <p>
              Find answers to common questions about FutureMap and its career
              planning features.
            </p>
          </section>

          <section className="faq-sections">
            {faqSections.map((section) => (
              <div className="faq-section" key={section.title}>
                <h2>{section.title}</h2>

                {section.items.map((item) => (
                  <div className="faq-item" key={item.question}>
                    <h3>{item.question}</h3>
                    <p>{item.answer}</p>
                  </div>
                ))}
              </div>
            ))}
          </section>

          <section className="faq-contact">
            <h2>Still have questions?</h2>
            <p>
              Email us at{" "}
              <a href="mailto:contact@darecmcdaniel.info">
                contact@darecmcdaniel.info
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  )
}
