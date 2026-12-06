import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const features = [
  {
    number: "01",
    title: "See the full picture",
    description:
      "Bring income and everyday spending into one calm, clear monthly view.",
    icon: "◷",
  },
  {
    number: "02",
    title: "Make a plan that fits",
    description:
      "Set a savings goal and see the steps that could help you get there.",
    icon: "↗",
  },
  {
    number: "03",
    title: "Adjust as life changes",
    description:
      "Try a different budget, track your progress, and keep moving at your pace.",
    icon: "✳",
  },
];

const questions = [
  {
    question: "Is SaveWise free to use?",
    answer:
      "The core monthly planner is designed to be free. Premium will add deeper analytics, more goals, and detailed reports.",
  },
  {
    question: "Does SaveWise move or manage my money?",
    answer:
      "No. SaveWise is a planning tool. You stay in control of your accounts and decide which suggestions, if any, work for you.",
  },
  {
    question: "Are savings suggestions guaranteed?",
    answer:
      "No. Suggestions are estimates based on the information you enter. Your actual results depend on your choices and circumstances.",
  },
];

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none">
        <path d="M7 21.5 13.2 15l4.1 4.1L25 10" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18.7 10H25v6.3" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 26h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".45" />
      </svg>
    </span>
  );
}

function ArrowIcon() {
  return <ArrowUpRight aria-hidden="true" className="arrow-icon" size={15} strokeWidth={1.8} />;
}

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href="#top" aria-label="SaveWise home">
            <BrandMark />
            <span>SaveWise</span>
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            <Link href="#how-it-works">How it works</Link>
            <Link href="#features">Features</Link>
            <Link href="#plans">Plans</Link>
          </nav>
          <div className="header-actions">
            <Link className="sign-in" href="/auth/sign-in">Sign in</Link>
            <Link className="button button-small button-dark" href="/auth/sign-up">
              Get started <ArrowIcon />
            </Link>
          </div>
          <details className="mobile-menu">
            <summary aria-label="Open navigation menu"><span /><span /></summary>
            <nav aria-label="Mobile navigation">
              <Link href="#how-it-works">How it works</Link>
              <Link href="#features">Features</Link>
              <Link href="#plans">Plans</Link>
              <Link href="/auth/sign-in">Sign in</Link>
            </nav>
          </details>
        </div>
      </header>

      <section className="hero section-wrap" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> A gentler way to build good money habits</div>
          <h1>Make room for<br />what <span>matters.</span></h1>
          <p className="hero-description">
            Understand your spending, make a plan that feels realistic, and put a little more toward the life you want.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/auth/sign-up">Get started <ArrowIcon /></Link>
            <Link className="text-link" href="#features">Explore SaveWise <span aria-hidden="true">↓</span></Link>
          </div>
          <div className="hero-note"><span className="avatar-stack"><i>✓</i><i>♡</i><i>↗</i></span><span>Built for real life, not perfect budgets.</span></div>
        </div>

        <div className="hero-visual" aria-label="Illustration of a monthly savings plan">
          <div className="visual-glow" />
          <div className="floating-note note-top"><span className="note-icon mint">↗</span><span><b>Small steps add up</b><small>Your pace, your plan</small></span></div>
          <div className="planner-card">
            <div className="planner-topline"><span className="mini-brand"><BrandMark /> SAVINGS PLAN</span><span className="three-dots">•••</span></div>
            <div className="planner-title">Your month, at a glance</div>
            <div className="planner-subtitle">A little clarity goes a long way.</div>
            <div className="plan-progress-row"><span>Monthly goal</span><span className="progress-quiet">Your goal goes here</span></div>
            <div className="progress-track"><span /></div>
            <div className="plan-progress-foot"><span>Start with your numbers</span><span>01 / 03</span></div>
            <div className="planner-divider" />
            <div className="chart-heading"><span>Spending snapshot</span><span className="chart-period">This month⌄</span></div>
            <div className="chart-illustration" aria-hidden="true">
              <div className="chart-y"><i /><i /><i /><i /></div>
              <div className="chart-bars"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
              <div className="chart-line"><svg viewBox="0 0 280 64" preserveAspectRatio="none"><path d="M2 48 C24 45 24 20 48 27 S75 49 98 37 S130 15 151 25 S178 48 197 31 S222 11 240 19 S262 31 278 7" /></svg></div>
            </div>
            <div className="chart-legend"><span><i className="legend-green" /> Planned</span><span><i className="legend-line" /> Actual</span><span className="legend-hint">Add your records to see insights</span></div>
          </div>
          <div className="floating-note note-bottom"><span className="note-icon cream">✳</span><span><b>Progress over perfection</b><small>Plans can change with you</small></span></div>
          <span className="decor decor-one">✳</span><span className="decor decor-two">·</span>
        </div>
        <div className="hero-bottom-label"><span>01</span><span className="label-rule" /> A clearer view starts here</div>
      </section>

      <section className="trust-strip" aria-label="SaveWise principles">
        <div className="trust-inner"><span>YOUR MONEY, YOUR CHOICES</span><i /> <span>NO JUDGMENT. JUST CLARITY.</span><i /> <span>PLANS THAT FLEX WITH YOU</span></div>
      </section>

      <section className="section-wrap features-section" id="features">
        <div className="section-heading">
          <div><div className="eyebrow eyebrow-muted">A little more in control</div><h2>Good with money<br />starts with <span>knowing.</span></h2></div>
          <p>SaveWise turns your monthly money picture into a plan you can actually use—one thoughtful step at a time.</p>
        </div>
        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.number}>
              <div className="feature-card-top"><span className="feature-icon">{feature.icon}</span><span className="feature-number">{feature.number}</span></div>
              <h3>{feature.title}</h3><p>{feature.description}</p><span className="feature-accent" />
            </article>
          ))}
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="section-wrap how-inner">
          <div className="how-copy"><div className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> Simple by design</div><h2>A plan made<br />for <span>your real life.</span></h2><p>No complicated spreadsheets. No one-size-fits-all rules. Just a few clear steps to help you feel more confident about where your money goes.</p><Link className="button button-light" href="#plans">See what’s included <ArrowIcon /></Link></div>
          <div className="steps-list">
            <article className="step-item"><span className="step-index">01</span><div><h3>Start with what’s coming in</h3><p>Add your take-home income and choose your currency.</p></div><span className="step-symbol">＋</span></article>
            <article className="step-item"><span className="step-index">02</span><div><h3>Get a clear view of what goes out</h3><p>Organize monthly expenses into categories that make sense to you.</p></div><span className="step-symbol">↘</span></article>
            <article className="step-item"><span className="step-index">03</span><div><h3>Choose a goal that feels right</h3><p>Explore practical ways to make progress, then adjust the plan as you go.</p></div><span className="step-symbol">◎</span></article>
          </div>
        </div>
      </section>

      <section className="plans-section section-wrap" id="plans">
        <div className="plans-heading"><div className="eyebrow eyebrow-muted">Room to grow</div><h2>Start simple.<br /><span>Go further when ready.</span></h2><p>Build a money habit with the essentials, then unlock more ways to understand your progress.</p></div>
        <div className="plans-grid">
          <article className="plan-card">
            <div className="plan-label">A good place to begin</div><h3>Free</h3><p className="plan-description">The essentials for a clearer month.</p>
            <ul><li><b>✓</b> Income and expense tracking</li><li><b>✓</b> One savings goal</li><li><b>✓</b> Monthly overview and basic charts</li><li><b>✓</b> Helpful starting recommendations</li></ul>
            <Link className="button button-outline" href="/auth/sign-up">Get started <ArrowIcon /></Link>
          </article>
          <article className="plan-card plan-card-premium">
            <span className="premium-tag">MORE ROOM TO GROW</span><div className="plan-label">For your next chapter</div><h3>Premium</h3><p className="plan-description">More context for bigger goals.</p>
            <ul><li><b>✓</b> Everything in Free</li><li><b>✓</b> More savings goals</li><li><b>✓</b> Deeper trends and yearly reports</li><li><b>✓</b> What-if budget planning</li><li><b>✓</b> Detailed exports and insights</li></ul>
            <Link className="button button-primary" href="#how-it-works">Explore the plan <ArrowIcon /></Link>
          </article>
        </div>
        <p className="plans-footnote">Premium pricing and availability will be shared before launch.</p>
      </section>

      <section className="faq-section">
        <div className="section-wrap faq-inner"><div className="faq-intro"><div className="eyebrow eyebrow-muted">A few good questions</div><h2>Here to make<br />money feel <span>simpler.</span></h2><p>Clear answers, so you can focus on the plan that works for you.</p></div><div className="faq-list">{questions.map((item) => <details key={item.question}><summary>{item.question}<span>+</span></summary><p>{item.answer}</p></details>)}</div></div>
      </section>

      <section className="closing-cta section-wrap" id="get-started"><div><div className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> Your next step can be small</div><h2>Make a little space<br />for <span>what matters.</span></h2></div><Link className="button button-light" href="/auth/sign-up">Get started <ArrowIcon /></Link><span className="closing-spark">✳</span></section>

      <footer className="site-footer"><div className="footer-main"><Link className="brand footer-brand" href="#top"><BrandMark /><span>SaveWise</span></Link><p>Understand your spending.<br />Make a plan that feels like yours.</p><nav aria-label="Footer navigation"><Link href="#features">Features</Link><Link href="#how-it-works">How it works</Link><Link href="#plans">Plans</Link><Link href="#get-started">Get started</Link></nav><div className="footer-note">A clearer way forward.<br /><span>© 2026 SaveWise</span></div></div><div className="footer-bottom"><span>Thoughtful money planning for everyday life.</span><span>Built around your choices.</span></div></footer>
    </main>
  );
}
