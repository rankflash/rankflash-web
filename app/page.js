import Link from "next/link";
import { ArrowRight, Bot, Search, ShieldCheck, Sparkles } from "lucide-react";
import { HeaderAuth } from "./header-auth";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "#visibility-stack", label: "Visibility Stack" },
];

const capabilities = [
  {
    icon: Search,
    title: "Track AI-era visibility",
    description:
      "Monitor how your brand and product themes appear across search, AI-driven discovery, and app ecosystems.",
  },
  {
    icon: Bot,
    title: "Find better AI keywords",
    description:
      "Research the language people use in AI-assisted search and turn it into clearer optimization opportunities.",
  },
  {
    icon: ShieldCheck,
    title: "Run PDCA in one platform",
    description:
      "Plan, Do, Check, and Act in one place instead of spreading optimization decisions across disconnected tools.",
  },
];

const workflowSteps = [
  "Define the search terms, AI phrases, and intent patterns that matter to your product.",
  "Review visibility signals and identify optimization opportunities across channels.",
  "Ship stronger updates for web, AI surfaces, and app store listings from one workflow.",
];

const visibilityStack = [
  {
    label: "ASO",
    title: "App Store Optimization",
    description:
      "Improve discoverability and conversion inside the App Store and Google Play.",
  },
  {
    label: "SEO",
    title: "Search Engine Optimization",
    description:
      "Strengthen how your product appears across traditional web search results.",
  },
  {
    label: "AEO",
    title: "Answer Engine Optimization",
    description:
      "Increase the chance your product is surfaced in direct-answer experiences.",
  },
  {
    label: "AIO / LLMO",
    title: "AI and LLM Optimization",
    description:
      "Adapt your content and positioning for AI assistants and model-driven discovery.",
  },
];

export default function HomePage() {
  return (
    <main className="landing-shell supabase-shell">
      <header className="site-header docs-header">
        <div className="header-inner docs-header-inner">
          <div className="brand-mark">
            <span className="brand-dot" />
            <span>RankFlash AI</span>
          </div>

          <nav className="header-nav" aria-label="Primary">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>

          <HeaderAuth />
        </div>
      </header>

      <section className="hero-section docs-hero" id="overview">
        <div className="hero-grid" />
        <div className="hero-orb hero-orb-a" />

        <div className="docs-layout hero-layout">
          <div className="docs-main">
            <div className="hero-content docs-hero-content clean-hero-content single-column-hero">
              <div className="hero-copy docs-copy clean-hero-copy">
                <div className="hero-badge docs-badge">
                  <span className="status-dot" />
                  SEO in the AI era
                </div>

                <h1>Optimize how people discover your product in search and AI.</h1>

                <p className="hero-description">
                  RankFlash AI helps teams find better AI-era keywords, improve
                  search visibility, run competitor gap analysis, and align
                  SEO, AEO, AIO, LLMO, and ASO in one clearer optimization
                  workflow.
                </p>

                <div className="hero-actions">
                  <Link href="/dashboard" className="primary-cta docs-primary-cta">
                    Open dashboard
                    <ArrowRight size={16} />
                  </Link>
                  <a href="#features" className="secondary-cta docs-secondary-cta">
                    See features
                  </a>
                </div>

                <div className="hero-highlights">
                  <div className="hero-highlight-card">
                    <strong>Research AI keywords</strong>
                  </div>
                  <div className="hero-highlight-card">
                    <strong>Analyze competitor gaps</strong>
                  </div>
                  <div className="hero-highlight-card">
                    <strong>Run PDCA in one platform</strong>
                  </div>
                </div>
              </div>
            </div>

            <section className="content-section docs-section" id="features">
              <div className="section-intro docs-section-intro">
                <p className="eyebrow">Features</p>
                <h2>Built for search visibility in an AI-first discovery landscape.</h2>
                <p>
                  RankFlash AI helps growth teams understand how people find
                  products now, from classic search to AI-generated answers and
                  app store discovery, while giving them one platform for
                  competitor gap analysis and continuous PDCA execution.
                </p>
              </div>

              <div className="docs-card-grid">
                {capabilities.map(({ icon: Icon, title, description }) => (
                  <article key={title} className="docs-feature-card">
                    <div className="docs-icon-wrap">
                      <Icon size={16} />
                    </div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="content-section docs-section" id="workflow">
              <div className="docs-two-column">
                <div className="docs-copy-block">
                  <p className="eyebrow">How it works</p>
                  <h2>A simpler way to run modern search optimization.</h2>
                  <p>
                    Stop splitting SEO, AI discovery, and app store work across
                    disconnected tools. RankFlash AI gives your team one place
                    to review signals, spot competitor gaps, and move through
                    Plan, Do, Check, and Act without losing context.
                  </p>
                </div>

                <div className="docs-list-card">
                  {workflowSteps.map((step, index) => (
                    <div key={step} className="docs-list-row">
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <p>{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="content-section docs-section" id="visibility-stack">
              <div className="section-intro docs-section-intro">
                <p className="eyebrow">Visibility stack</p>
                <h2>SEO leads the strategy. ASO supports the broader visibility stack.</h2>
                <p>
                  Search behavior is shifting. Teams need to think across web
                  search, answer engines, AI assistants, LLM-native discovery,
                  and app stores as one connected visibility system.
                </p>
              </div>

              <div className="visibility-grid">
                {visibilityStack.map((item) => (
                  <article key={item.label} className="visibility-card">
                    <span className="visibility-label">{item.label}</span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="content-section docs-section docs-footer-cta">
              <div className="docs-terminal-card customer-cta-card">
                <div className="hero-badge docs-badge">
                  <Sparkles size={14} />
                  Start optimizing
                </div>
                <h2>Use RankFlash AI to improve search visibility in the AI era.</h2>
                <p>
                  Built for teams that want better keyword direction, clearer
                  visibility signals, competitor gap analysis, and one workflow
                  across SEO, AEO, AIO, LLMO, ASO, and PDCA execution.
                </p>
                <Link href="/dashboard" className="primary-cta docs-primary-cta">
                  Open dashboard
                  <ArrowRight size={16} />
                </Link>
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}
