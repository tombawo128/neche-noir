import { useState, type FormEvent } from 'react'

const services = [
  { number: '01', name: 'The Signature Cut', detail: 'A clean, tailored haircut finished to your style.', duration: '45–60 MIN', tag: 'MOST REQUESTED', icon: '✳' },
  { number: '02', name: 'Skin Fade', detail: 'A seamless fade with sharp edges and detail work.', duration: '45–60 MIN', tag: 'PRECISION', icon: '◒' },
  { number: '03', name: 'Beard Ritual', detail: 'Shape, line-up and a refined beard finish.', duration: '30–45 MIN', tag: 'THE FINISH', icon: '⌁' },
  { number: '04', name: 'The Full Reset', detail: 'A complete haircut and beard grooming session.', duration: '60–90 MIN', tag: 'FULL SERVICE', icon: '✦' },
]

const faqs = [
  { question: 'Is NECHE NOIR a walk-in barbershop?', answer: 'No. NECHE NOIR is a mobile, appointment-based barber service. The barber comes to your preferred location in Kigali.' },
  { question: 'How do I know the final price?', answer: 'Your selected service and its price will be confirmed with you before the appointment is accepted.' },
  { question: 'Can I choose my appointment time?', answer: 'Yes. You can request a preferred date and time. The barber will confirm the actual availability.' },
]

function todayLocal() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [service, setService] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [location, setLocation] = useState('')
  const [notes, setNotes] = useState('')
  const [previewReady, setPreviewReady] = useState(false)

  function handlePreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPreviewReady(true)
  }

  const selectedService = services.find((item) => item.name === service)

  return (
    <main className="site-frame" id="top">
      <div className="announcement"><span className="announcement-dot" /> PRIVATE MOBILE GROOMING · KIGALI, RWANDA</div>

      <header className="header">
        <a className="brand" href="#top" aria-label="NECHE NOIR home" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">N<span>N</span></span>
          <span className="brand-type"><strong>NECHE NOIR</strong><small>MOBILE BARBER</small></span>
        </a>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          <span /><span />
        </button>
        <nav className={menuOpen ? 'nav nav-open' : 'nav'} aria-label="Main navigation">
          <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
          <a href="#experience" onClick={() => setMenuOpen(false)}>The experience</a>
          <a href="#booking" onClick={() => setMenuOpen(false)}>Booking</a>
          <a className="nav-cta" href="#booking" onClick={() => setMenuOpen(false)}>Book a session <span>↗</span></a>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-image" role="img" aria-label="Close-up of a client receiving a precise fade haircut in a premium barbershop" />
        <div className="hero-shade" />
        <div className="hero-content">
          <p className="eyebrow"><span /> THE STANDARD, BROUGHT TO YOU</p>
          <h1>Look sharp.<br /><em>Move different.</em></h1>
          <p className="hero-copy">A premium grooming experience, delivered to your door. Your time, your space, your standard.</p>
          <a className="gold-button" href="#booking">Reserve your session <span>↗</span></a>
          <div className="hero-foot"><span>01 — 04</span><span>GROOMING, WITHOUT THE WAIT.</span></div>
        </div>
        <div className="hero-side-note">EST. KIGALI · RWANDA</div>
      </section>

      <section className="intro section-pad" id="experience">
        <p className="eyebrow section-eyebrow">THE NECHE NOIR EXPERIENCE</p>
        <div className="intro-heading"><h2>More than<br />a haircut. <em>A ritual.</em></h2><span className="intro-seal">NN<br /><small>NOIR<br />STANDARD</small></span></div>
        <p className="body-copy">We believe a great cut should fit your life. NECHE NOIR brings considered barbering, attention to detail and a personal touch directly to you.</p>
        <div className="feature-grid">
          <article><span className="feature-icon">01</span><h3>On your terms</h3><p>Book a session around your day and your location.</p></article>
          <article><span className="feature-icon">02</span><h3>Made personal</h3><p>One-on-one attention, focused on your look.</p></article>
          <article><span className="feature-icon">03</span><h3>Every detail</h3><p>Clean finishes and care in every appointment.</p></article>
        </div>
      </section>

      <section className="services section-pad" id="services">
        <div className="section-topline"><p className="eyebrow section-eyebrow">THE MENU / 01</p><span>CURATED GROOMING</span></div>
        <h2>Find your<br /><em>finish.</em></h2>
        <p className="body-copy">A focused menu of essentials, shaped around the look you want.</p>
        <div className="service-list">
          {services.map((item) => (
            <article className="service-card" key={item.number}>
              <div className="service-number">{item.number}</div>
              <div className="service-symbol" aria-hidden="true">{item.icon}</div>
              <div className="service-info"><span className="service-tag">{item.tag}</span><h3>{item.name}</h3><p>{item.detail}</p><small>{item.duration}</small></div>
              <a className="service-arrow" href="#booking" aria-label={'Book ' + item.name} onClick={() => setService(item.name)}>↗</a>
            </article>
          ))}
        </div>
        <p className="price-note">Service pricing is confirmed directly before your appointment is accepted.</p>
      </section>

      <section className="statement">
        <div className="statement-image" role="img" aria-label="Premium barber tools and grooming station" />
        <div className="statement-overlay" />
        <div className="statement-copy"><span className="eyebrow">YOUR SPACE. YOUR TIME.</span><h2>Precision<br />has no<br /><em>address.</em></h2><p>From your home to your workspace, the chair comes to you.</p></div>
      </section>

      <section className="how section-pad">
        <p className="eyebrow section-eyebrow">SIMPLE BY DESIGN / 02</p>
        <h2>Three steps.<br /><em>One fresh start.</em></h2>
        <div className="how-list">
          <article><span>01</span><div><h3>Choose your service</h3><p>Pick the grooming session that suits your style.</p></div></article>
          <article><span>02</span><div><h3>Request your time</h3><p>Share your preferred date, time and location in Kigali.</p></div></article>
          <article><span>03</span><div><h3>Get confirmed</h3><p>The barber reviews your request and confirms availability.</p></div></article>
        </div>
      </section>

      <section className="booking section-pad" id="booking">
        <p className="eyebrow section-eyebrow">MAKE IT YOURS / 03</p>
        <h2>Your next<br /><em>look starts here.</em></h2>
        <p className="body-copy">Tell us what you have in mind. Choose your preferred time and location, then review your request.</p>
        <form className="booking-form" onSubmit={handlePreview}>
          <label>YOUR NAME<input value={name} onChange={(event) => { setName(event.target.value); setPreviewReady(false) }} placeholder="Enter your name" autoComplete="name" required /></label>
          <label>PHONE / WHATSAPP<input value={phone} onChange={(event) => { setPhone(event.target.value); setPreviewReady(false) }} placeholder="+250 ..." type="tel" autoComplete="tel" required /></label>
          <label>SELECT YOUR SERVICE<select value={service} onChange={(event) => { setService(event.target.value); setPreviewReady(false) }} required><option value="" disabled>Choose a service</option>{services.map((item) => <option key={item.number} value={item.name}>{item.name}</option>)}</select></label>
          <div className="form-row"><label>PREFERRED DATE<input type="date" min={todayLocal()} value={date} onChange={(event) => { setDate(event.target.value); setPreviewReady(false) }} required /></label><label>PREFERRED TIME<select value={time} onChange={(event) => { setTime(event.target.value); setPreviewReady(false) }} required><option value="" disabled>Select time</option><option>Morning</option><option>Afternoon</option><option>Evening</option></select></label></div>
          <label>YOUR LOCATION IN KIGALI<input value={location} onChange={(event) => { setLocation(event.target.value); setPreviewReady(false) }} placeholder="Neighbourhood or area" required /></label>
          <label>ANYTHING WE SHOULD KNOW? <span className="optional">(OPTIONAL)</span><textarea rows={3} value={notes} onChange={(event) => { setNotes(event.target.value); setPreviewReady(false) }} placeholder="Tell us about your preferred style or any details..." /></label>
          <button className="gold-button form-submit" type="submit">Review booking request <span>↗</span></button>
          <p className="form-disclaimer">This is a design preview. Your details are not saved or sent anywhere yet.</p>
          {previewReady && <div className="preview-summary" role="status" aria-live="polite"><span className="summary-check">✓</span><div><strong>Request preview ready</strong><p>{name} · {selectedService?.name} · {date} · {time} · {location}</p><small>No booking has been submitted. Backend and messaging will be connected in the next phase.</small></div></div>}
        </form>
      </section>

      <section className="faq section-pad">
        <p className="eyebrow section-eyebrow">GOOD TO KNOW / 04</p>
        <h2>Before you<br /><em>book.</em></h2>
        <div className="faq-list">{faqs.map((item, index) => <details key={item.question}><summary><span>0{index + 1}</span>{item.question}<b>+</b></summary><p>{item.answer}</p></details>)}</div>
      </section>

      <footer className="footer">
        <a className="footer-brand" href="#top"><span className="brand-mark">N<span>N</span></span><span className="brand-type"><strong>NECHE NOIR</strong><small>MOBILE BARBER</small></span></a>
        <p className="footer-line">LOOK SHARP. FEEL PREMIUM.</p>
        <div className="footer-links"><a href="#services">Services</a><a href="#booking">Book a session</a><a href="#experience">Our approach</a></div>
        <div className="footer-bottom"><span>KIGALI, RWANDA</span><span>© {new Date().getFullYear()} NECHE NOIR</span></div>
      </footer>
      <a className="sticky-book" href="#booking">BOOK YOUR SESSION <span>↗</span></a>
    </main>
  )
}
