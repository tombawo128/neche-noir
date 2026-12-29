import { useEffect, useRef, useState, type FormEvent } from 'react'
import { supabase } from './lib/supabase'

function todayLocal() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

export default function App() {
  const [bookingOpen, setBookingOpen] = useState(false)
  const bookingSectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!bookingOpen) return

    const frame = window.requestAnimationFrame(() => {
      const section = bookingSectionRef.current
      if (!section) return
      const top = section.getBoundingClientRect().top + window.scrollY - 24
      window.scrollTo({ top, behavior: 'smooth' })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [bookingOpen])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [location, setLocation] = useState('')
  const [notes, setNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bookingMessage, setBookingMessage] = useState('')

  async function handleBookingSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBookingMessage('')
    if (!supabase) {
      setBookingMessage('Booking is temporarily unavailable. Please contact the barber directly.')
      return
    }
    setIsSubmitting(true)
    const appointmentStart = new Date(date + 'T' + time + ':00+02:00').toISOString()
    const { error } = await supabase.rpc('request_booking', {
      p_customer_name: name,
      p_phone: phone,
      p_appointment_start: appointmentStart,
      p_location: location,
      p_notes: notes || null,
    })
    setIsSubmitting(false)
    if (error) {
      setBookingMessage(error.message.includes('no longer available') ? 'That appointment time has just been taken. Please choose another time.' : error.message)
      return
    }
    setBookingMessage('Your appointment request has been sent. It is pending the barber’s approval. We will contact you to confirm.')
    setName('')
    setPhone('')
    setDate('')
    setTime('')
    setLocation('')
    setNotes('')
  }

  function closeBooking() {
    setBookingOpen(false)
    setBookingMessage('')
  }

  return (
    <main className="page" id="top">
      <header className="brand">
        <img className="brand-mark" src="data:image/webp;base64,UklGRvICAABXRUJQVlA4IOYCAACQDwCdASpeAGAAPwF4sFQrJyQkJWsxYCAJaQAW1h1lzORAnARwK4jVIjRvG/qCFDkwqOXc1l2Pts5nYqZWSJrVOvod/9IHMHDEdOQQztPf4AcbgrdkXQEzn5e7OOs5MI53x8ixcIXOD/Uc3iuHTtE9eG9sjM/coYR3n4dEypf6nRcNVwQAAP70u2n0jrimbsWIp6KGwvVRxZTooh23mgcQRRzbTeVtt/HlU+50+IbfKJiyufarT5jOp9Ymxq25qBvHY1uCUz+AcnI1B0MwBNY94xddP7P/5vG7gEfrt9UxYiSY5aeOjkgffayw7hZk2AWU0mEb00ENrAe56IoVS+CZNIj/u6vTnaT/1JSQ1JUKvylC/nsEMxXpscE3f5gBmlzWGar+qzBmpqWqkPQW2VAGdIjewe7MJZ3byvWmxBpO3KWEBVCMDCgh6eAxPRaFBDmpIbzy/CVyFVZuZlwnNug4yjmTI3cWHiOmWTUjO+APmtjAhSBKXHAt/3jrbZPIadYwVWNqeRcJ/6mPYgN+wdrGtWNAQC9/VTMKV9JY1Ly5oP+E3NICfGs6J9KZ94hGHsoVjfzC+T+EF+VLFlYOzA4b5a6t7xCvd9dJbFMPyO5Ydx8MP21WWoipwm403pS0nCWDwTwJu7tA8dQSK/blC/0hJ24iA+RztQ9EJs0H87kXapdPjS8AQH7PejjaX5/zuQ4orJxIzzVptQ0bAGNyo1pRo2fvF3slEHKofEtvBfuFomR5zzXMYPDWDQy6zjTiRl/T9z4LwknGrKK6bF0cMgS25jUVwaPmwmbB9EgiF86CLNMgfaTqplywvBAP+NrI9Bypo/cxWn1m7BD7ErxRwGSm22GiJaTeU7ibT+VDYBJGKPWqMUChdIhLpEfmpAqWmxcHJj1Tzf/3qHju7I0NuQavn5VBYgurGfPnvNsKGHEVkxUuP4HOdsPnF8dt0d4N/Squn5b6oSdgG+UU8PU9XQAAPOMkAAAA" alt="HAIRCULEES profile logo" />
        <div>
          <h1>HAIRCULEES</h1>
          <p>MOBILE BARBER · KIGALI</p>
        </div>
      </header>

      <section className="intro">
        <div className="barber-photo" role="img" aria-label="Barber preparing a client for a haircut" />
        <div className="intro-copy">
          <p className="eyebrow">YOUR BARBER, ON YOUR TERMS</p>
          <h2>Good grooming.<br /><span>At your place.</span></h2>
          <p className="description">Professional mobile barber service in Kigali. Request an appointment at a time and location that works for you.</p>
          <div className="barber-details">
            <span className="detail-line" />
            <div>
              <strong>Your barber</strong>
              <p>Personal, one-on-one grooming service</p>
            </div>
          </div>
          <button className="book-button" type="button" onClick={() => setBookingOpen(true)}>
            Book an appointment <span>→</span>
          </button>
        </div>
      </section>


      <section className="work" aria-labelledby="work-title">
        <div className="work-heading">
          <p className="eyebrow">RECENT WORK</p>
          <h2 id="work-title">The work speaks.</h2>
          <p>Real cuts and transformations by HAIRCULEES.</p>
        </div>
        <div className="work-grid">
          <a className="work-card" href="https://www.tiktok.com/@_hairculees/video/7719649581297896724" target="_blank" rel="noreferrer">
            <img src="https://p16-common-sign.tiktokcdn-us.com/tos-alisg-p-0037/osFqcIhQD1eJ4CBSgEfMAOAAPFdQApBEipmRoX~tplv-tiktokx-origin.image" alt="HAIRCULEES haircut transformation" loading="lazy" />
            <span className="play-mark" aria-hidden="true">▶</span>
            <span className="work-caption">Haircut transformation <small>Watch on TikTok ↗</small></span>
          </a>
          <a className="work-card" href="https://www.tiktok.com/@_hairculees/video/7715595468121574708" target="_blank" rel="noreferrer">
            <img src="https://p16-common-sign.tiktokcdn-us.com/tos-alisg-p-0037/oQaDQKcRpEX3L9DdBAgFUoAxQfePpoEByFbxGA~tplv-tiktokx-origin.image" alt="HAIRCULEES low taper fade" loading="lazy" />
            <span className="play-mark" aria-hidden="true">▶</span>
            <span className="work-caption">Low taper fade <small>Watch on TikTok ↗</small></span>
          </a>
          <a className="work-card" href="https://www.tiktok.com/@_hairculees/video/7715582477317836038" target="_blank" rel="noreferrer">
            <img src="https://p19-common-sign.tiktokcdn-us.com/tos-alisg-p-0037/oQBhAKA4IBYkPEiiHfItCF5A1oQ7Nw6hAHAAi1~tplv-tiktokx-origin.image" alt="HAIRCULEES clean mid fade" loading="lazy" />
            <span className="play-mark" aria-hidden="true">▶</span>
            <span className="work-caption">Clean mid fade <small>Watch on TikTok ↗</small></span>
          </a>
        </div>
        <a className="tiktok-link" href="https://www.tiktok.com/@_hairculees" target="_blank" rel="noreferrer">See more on TikTok ↗</a>
      </section>

      {bookingOpen && (
        <section ref={bookingSectionRef} className="booking" id="booking" aria-labelledby="booking-title">
          <div className="booking-heading">
            <div>
              <p className="eyebrow">APPOINTMENT REQUEST</p>
              <h2 id="booking-title">Book your visit</h2>
            </div>
            <button className="close-button" type="button" onClick={closeBooking}>Close ×</button>
          </div>

          <form className="booking-form" onSubmit={handleBookingSubmit}>
            <label>Your name
              <input value={name} onChange={event => { setName(event.target.value); setBookingMessage('') }} placeholder="Enter your name" autoComplete="name" required />
            </label>
            <label>Phone number
              <input type="tel" value={phone} onChange={event => { setPhone(event.target.value); setPreviewReady(false) }} placeholder="+250 ..." autoComplete="tel" required />
            </label>
            <div className="form-row">
              <label>Preferred date
                <input type="date" min={todayLocal()} value={date} onChange={event => { setDate(event.target.value); setPreviewReady(false) }} required />
              </label>
              <label>Preferred time
                <input type="time" value={time} onChange={event => { setTime(event.target.value); setBookingMessage('') }} required />
              </label>
            </div>
            <label>Where should the barber come?
              <input value={location} onChange={event => { setLocation(event.target.value); setPreviewReady(false) }} placeholder="Your area in Kigali" required />
            </label>
            <label>Additional details <span className="optional">(optional)</span>
              <textarea rows={3} value={notes} onChange={event => { setNotes(event.target.value); setPreviewReady(false) }} placeholder="Any extra instructions..." />
            </label>
            <button className="book-button submit-button" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Sending request…' : 'Request appointment'} <span>→</span>
            </button>
            <p className="notice">Appointments take 2 hours, with a 30-minute travel buffer. Requests are confirmed by the barber.</p>
            {bookingMessage && <div className="preview" role="status">{bookingMessage}</div>}
          </form>
        </section>
      )}

      <footer>HAIRCULEES <span>·</span> KIGALI, RWANDA</footer>
    </main>
  )
}
