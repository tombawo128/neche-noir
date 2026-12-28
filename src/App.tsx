const steps = [
  { number: '01', title: 'Choose your service', description: 'Explore the grooming services and select what you need.' },
  { number: '02', title: 'Request a time', description: 'Send your preferred appointment time for the barber to review.' },
  { number: '03', title: 'Get confirmation', description: 'Receive your booking update before the appointment.' },
]

export default function App() {
  return (
    <main className="mobile-shell">
      <header className="site-header">
        <a className="wordmark" href="#home" aria-label="NECHE NOIR home">
          <span className="wordmark-main">NECHE <span>NOIR</span></span>
          <span className="wordmark-sub">MOBILE GROOMING</span>
        </a>
        <span className="header-location">KIGALI, RWANDA</span>
      </header>

      <section className="hero" id="home">
        <div className="hero-kicker"><span /> PRIVATE GROOMING, REDEFINED</div>
        <p className="hero-overline">THE ART OF THE DETAIL</p>
        <h1>Sharp looks.<br /><em>Your space.</em></h1>
        <p className="hero-copy">
          Premium barber services, brought to your door. A considered grooming
          experience built around your time and comfort.
        </p>
        <div className="hero-actions">
          <a className="button button-primary" href="#booking">Explore the experience <span>↗</span></a>
          <span className="hero-note">BY APPOINTMENT ONLY</span>
        </div>
        <div className="hero-stamp" aria-hidden="true">
          <span>NN</span>
          <small>EST. KIGALI</small>
        </div>
      </section>

      <section className="intro-section" id="experience">
        <p className="section-label">01 / THE EXPERIENCE</p>
        <h2>Good grooming<br />is <em>personal.</em></h2>
        <p className="section-copy">
          No waiting rooms. No rushed appointments. Just focused barbering
          delivered where you are.
        </p>
      </section>

      <section className="process-section">
        <p className="section-label">02 / HOW IT WORKS</p>
        <div className="steps-list">
          {steps.map((step) => (
            <article className="step" key={step.number}>
              <span className="step-number">{step.number}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
              <span className="step-mark">↗</span>
            </article>
          ))}
        </div>
      </section>

      <section className="booking-section" id="booking">
        <p className="section-label">03 / APPOINTMENTS</p>
        <h2>Your next<br /><em>appointment</em><br />starts here.</h2>
        <p className="section-copy">
          Our booking experience is being prepared. Service options, prices and
          available times will appear here once confirmed by the barber.
        </p>
        <div className="booking-status">
          <span className="status-dot" />
          ONLINE BOOKING SETUP IN PROGRESS
        </div>
      </section>

      <footer className="site-footer">
        <a className="footer-wordmark" href="#home">NECHE <span>NOIR</span></a>
        <p>PREMIUM MOBILE BARBERING · KIGALI</p>
        <span className="footer-line" />
        <small>© {new Date().getFullYear()} NECHE NOIR. ALL RIGHTS RESERVED.</small>
      </footer>
    </main>
  )
}
