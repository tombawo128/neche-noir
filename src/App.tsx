import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import './styles/auth.css'
import AdminDashboard from './components/AdminDashboard'

const LOGO_DATA_URL = 'data:image/webp;base64,UklGRvICAABXRUJQVlA4IOYCAACQDwCdASpeAGAAPwF4sFQrJyQkJWsxYCAJaQAW1h1lzORAnARwK4jVIjRvG/qCFDkwqOXc1l2Pts5nYqZWSJrVOvod/9IHMHDEdOQQztPf4AcbgrdkXQEzn5e7OOs5MI53x8ixcIXOD/Uc3iuHTtE9eG9sjM/coYR3n4dEypf6nRcNVwQAAP70u2n0jrimbsWIp6KGwvVRxZTooh23mgcQRRzbTeVtt/HlU+50+IbfKJiyufarT5jOp9Ymxq25qBvHY1uCUz+AcnI1B0MwBNY94xddP7P/5vG7gEfrt9UxYiSY5aeOjkgffayw7hZk2AWU0mEb00ENrAe56IoVS+CZNIj/u6vTnaT/1JSQ1JUKvylC/nsEMxXpscE3f5gBmlzWGar+qzBmpqWqkPQW2VAGdIjewe7MJZ3byvWmxBpO3KWEBVCMDCgh6eAxPRaFBDmpIbzy/CVyFVZuZlwnNug4yjmTI3cWHiOmWTUjO+APmtjAhSBKXHAt/3jrbZPIadYwVWNqeRcJ/6mPYgN+wdrGtWNAQC9/VTMKV9JY1Ly5oP+E3NICfGs6J9KZ94hGHsoVjfzC+T+EF+VLFlYOzA4b5a6t7xCvd9dJbFMPyO5Ydx8MP21WWoipwm403pS0nCWDwTwJu7tA8dQSK/blC/0hJ24iA+RztQ9EJs0H87kXapdPjS8AQH7PejjaX5/zuQ4orJxIzzVptQ0bAGNyo1pRo2fvF3slEHKofEtvBfuFomR5zzXMYPDWDQy6zjTiRl/T9z4LwknGrKK6bF0cMgS25jUVwaPmwmbB9EgiF86CLNMgfaTqplywvBAP+NrI9Bypo/cxWn1m7BD7ErxRwGSm22GiJaTeU7ibT+VDYBJGKPWqMUChdIhLpEfmpAqWmxcHJj1Tzf/3qHju7I0NuQavn5VBYgurGfPnvNsKGHEVkxUuP4HOdsPnF8dt0d4N/Squn5b6oSdgG+UU8PU9XQAAPOMkAAAA'

type Booking = {
  id: string
  preferred_date: string
  preferred_time: string
  appointment_start?: string | null
  location: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  created_at: string
}

function todayLocal() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [authScreen, setAuthScreen] = useState<'login' | 'signup' | null>(null)
  const [accountOpen, setAccountOpen] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminDashboardOpen, setAdminDashboardOpen] = useState(false)
  const [authBusy, setAuthBusy] = useState(false)
  const [authMessage, setAuthMessage] = useState('')
  const [authError, setAuthError] = useState('')
  const [bookings, setBookings] = useState<Booking[]>([])
  const [bookingsLoading, setBookingsLoading] = useState(false)
  const [bookingOpen, setBookingOpen] = useState(false)
  const bookingSectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const client = supabase
    if (!client) return
    const checkAdmin = async (userId: string) => {
      const { data, error } = await client.rpc('is_barber_admin')
      setIsAdmin(!error && data === true)
      if (!userId) setIsAdmin(false)
    }
    client.auth.getSession().then(({ data }) => {
      setSession(data.session)
      if (data.session) void checkAdmin(data.session.user.id)
    })
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (nextSession) {
        setAuthScreen(null)
        setAuthMessage('')
        setAuthError('')
        window.setTimeout(() => { void checkAdmin(nextSession.user.id) }, 0)
      } else {
        setIsAdmin(false)
        setAdminDashboardOpen(false)
      }
    })
    return () => subscription.unsubscribe()
  }, [])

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

  useEffect(() => {
    if (!session || !supabase || !accountOpen) return
    let active = true
    setBookingsLoading(true)
    supabase.from('bookings')
      .select('id, preferred_date, preferred_time, appointment_start, location, status, created_at')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return
        if (error) setAuthError('Your appointments could not be loaded. Please try again.')
        else setBookings((data ?? []) as Booking[])
        setBookingsLoading(false)
      })
    return () => { active = false }
  }, [session, accountOpen, bookingOpen])

  const displayName = session?.user.user_metadata?.full_name?.toString().trim() || session?.user.email || 'Customer'

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) {
      setAuthError('Account access is not configured yet. Please try again later.')
      return
    }
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') || '').trim()
    const password = String(form.get('password') || '')
    setAuthBusy(true)
    setAuthError('')
    setAuthMessage('')
    try {
      if (authScreen === 'signup') {
        const fullName = String(form.get('fullName') || '').trim()
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: window.location.origin,
          },
        })
        if (error) throw error
        if (data.session) {
          setAuthMessage('Your account is ready. You are now signed in.')
          setAuthScreen(null)
          setAccountOpen(true)
        } else {
          setAuthMessage('Account created. Check your email to confirm your address, then come back to log in.')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        setAccountOpen(true)
        setAuthScreen(null)
      }
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Something went wrong. Please try again.')
    } finally {
      setAuthBusy(false)
    }
  }

  async function handleSignOut() {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) setAuthError('Could not sign out. Please try again.')
    else {
      setAccountOpen(false)
      setAdminDashboardOpen(false)
      setIsAdmin(false)
      setBookings([])
      setAuthError('')
    }
  }

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [location, setLocation] = useState('')
  const [notes, setNotes] = useState('')
  const [bookingMessage, setBookingMessage] = useState('')
  const [bookingError, setBookingError] = useState('')
  const [bookingBusy, setBookingBusy] = useState(false)

  async function handleBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) {
      setBookingError('Online booking is not configured yet. Please contact HAIRCULEES directly.')
      return
    }
    setBookingBusy(true)
    setBookingError('')
    setBookingMessage('')
    const appointmentStart = new Date(`${date}T${time}:00+02:00`).toISOString()
    const { error } = await supabase.rpc('request_booking', {
      p_customer_name: name.trim(),
      p_phone: phone.trim(),
      p_appointment_start: appointmentStart,
      p_location: location.trim(),
      p_notes: notes.trim() || null,
    })
    setBookingBusy(false)
    if (error) {
      setBookingError(error.message.includes('no longer available')
        ? 'That appointment time has just been taken. Please choose another time.'
        : error.message)
      return
    }
    setBookingMessage('Your appointment request has been sent. HAIRCULEES will contact you to confirm.')
    setName('')
    setPhone('')
    setDate('')
    setTime('')
    setLocation('')
    setNotes('')
    setBookingOpen(false)
    if (session) setAccountOpen(true)
  }

  function openAuth(screen: 'login' | 'signup') {
    setAuthScreen(screen)
    setAuthMessage('')
    setAuthError('')
    setAccountOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function closeBooking() {
    setBookingOpen(false)
    setBookingMessage('')
    setBookingError('')
  }

  if (authScreen) {
    return (
      <main className="page auth-page">
        <header className="brand">
          <img className="brand-mark" src={LOGO_DATA_URL} alt="HAIRCULEES profile logo" />
          <div><h1>HAIRCULEES</h1><p>MOBILE BARBER · KIGALI</p></div>
        </header>
        <button className="text-back" type="button" onClick={() => setAuthScreen(null)}>← Back to website</button>
        <section className="auth-panel" key={authScreen}>
          <p className="eyebrow">YOUR HAIRCULEES ACCOUNT</p>
          <h2>{authScreen === 'signup' ? 'Create your account.' : 'Welcome back.'}</h2>
          <p className="auth-intro">{authScreen === 'signup' ? 'Sign up to keep your appointment details in one place.' : 'Log in to view and manage your appointment requests.'}</p>
          <form className="auth-form" onSubmit={handleAuth}>
            {authScreen === 'signup' && <label>Full name<input name="fullName" autoComplete="name" placeholder="Your full name" minLength={2} maxLength={100} required /></label>}
            <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>
            <label>Password<input name="password" type="password" autoComplete={authScreen === 'signup' ? 'new-password' : 'current-password'} placeholder="At least 8 characters" minLength={8} required /></label>
            <button className="book-button" type="submit" disabled={authBusy}>{authBusy ? 'Please wait…' : authScreen === 'signup' ? 'Create account' : 'Log in'} <span>→</span></button>
          </form>
          {authError && <p className="form-message error-message" role="alert">{authError}</p>}
          {authMessage && <p className="form-message success-message" role="status">{authMessage}</p>}
          <p className="auth-switch">{authScreen === 'signup' ? 'Already have an account?' : 'New to HAIRCULEES?'} <button type="button" onClick={() => openAuth(authScreen === 'signup' ? 'login' : 'signup')}>{authScreen === 'signup' ? 'Log in' : 'Create an account'}</button></p>
        </section>
        <footer>HAIRCULEES <span>·</span> KIGALI, RWANDA</footer>
      </main>
    )
  }

  if (adminDashboardOpen && session && isAdmin) {
    return <AdminDashboard session={session} onExit={() => setAdminDashboardOpen(false)} onSignOut={handleSignOut} />
  }

  if (accountOpen && session) {
    return (
      <main className="page account-page">
        <header className="brand">
          <img className="brand-mark" src={LOGO_DATA_URL} alt="HAIRCULEES profile logo" />
          <div><h1>HAIRCULEES</h1><p>MY ACCOUNT</p></div>
        </header>
        <button className="text-back" type="button" onClick={() => setAccountOpen(false)}>← Back to website</button>
        <section className="account-panel">
          <p className="eyebrow">CUSTOMER ACCOUNT</p>
          <h2>Hello, {displayName.split(' ')[0]}.</h2>
          <p className="account-email">{session.user.email}</p>
          <div className="account-heading"><h3>Your appointments</h3><button type="button" onClick={() => setBookingOpen(true)}>Book a visit +</button></div>
          {bookingsLoading ? <p className="empty-state">Loading your appointments…</p> : bookings.length === 0 ? <p className="empty-state">No appointments yet. Your confirmed booking requests will appear here.</p> : (
            <div className="appointment-list">
              {bookings.map(booking => <article className="appointment-card" key={booking.id}>
                <div><strong>{new Date(booking.preferred_date + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</strong><span>{booking.appointment_start ? new Date(booking.appointment_start).toLocaleTimeString('en-GB', { timeZone: 'Africa/Kigali', hour: '2-digit', minute: '2-digit' }) : booking.preferred_time}</span></div>
                <p>{booking.location}</p><small className={'status status-' + booking.status}>{booking.status}</small>
              </article>)}
            </div>
          )}
          {bookingOpen && (
            <section ref={bookingSectionRef} className="booking account-booking" id="booking" aria-labelledby="account-booking-title">
              <div className="booking-heading"><div><p className="eyebrow">APPOINTMENT REQUEST</p><h2 id="account-booking-title">Book your visit</h2></div><button className="close-button" type="button" onClick={closeBooking}>Close ×</button></div>
              <form className="booking-form" onSubmit={handleBooking}>
                <label>Your name<input value={name} onChange={event => setName(event.target.value)} placeholder="Enter your name" autoComplete="name" required /></label>
                <label>Phone number<input type="tel" value={phone} onChange={event => setPhone(event.target.value)} placeholder="+250 ..." autoComplete="tel" required /></label>
                <div className="form-row"><label>Preferred date<input type="date" min={todayLocal()} value={date} onChange={event => setDate(event.target.value)} required /></label><label>Preferred time<input type="time" value={time} onChange={event => setTime(event.target.value)} required /></label></div>
                <label>Where should the barber come?<input value={location} onChange={event => setLocation(event.target.value)} placeholder="Your area in Kigali" required /></label>
                <label>Additional details <span className="optional">(optional)</span><textarea rows={3} value={notes} onChange={event => setNotes(event.target.value)} placeholder="Any extra instructions..." /></label>
                <button className="book-button submit-button" type="submit" disabled={bookingBusy}>{bookingBusy ? 'Sending request…' : 'Send appointment request'} <span>→</span></button>
                {bookingError && <p className="form-message error-message" role="alert">{bookingError}</p>}
                {bookingMessage && <p className="form-message success-message" role="status">{bookingMessage}</p>}
                <p className="notice">Your request will be saved to your account.</p>
              </form>
            </section>
          )}
          {authError && <p className="form-message error-message" role="alert">{authError}</p>}
          <button className="signout-button" type="button" onClick={handleSignOut}>Log out</button>
        </section>
        <footer>HAIRCULEES <span>·</span> KIGALI, RWANDA</footer>
      </main>
    )
  }

  return (
    <main className="page" id="top">
      <header className="brand">
        <img className="brand-mark" src={LOGO_DATA_URL} alt="HAIRCULEES profile logo" />
        <div><h1>HAIRCULEES</h1><p>MOBILE BARBER · KIGALI</p></div>
        <div className="header-account">{session ? <><button type="button" onClick={() => setAccountOpen(true)}>My account</button>{isAdmin && <button className="signup-header" type="button" onClick={() => { setAccountOpen(false); setAdminDashboardOpen(true) }}>Admin</button>}</> : <><button type="button" onClick={() => openAuth('login')}>Log in</button><button className="signup-header" type="button" onClick={() => openAuth('signup')}>Sign up</button></>}</div>
      </header>

      <section className="intro">
        <div className="barber-photo" role="img" aria-label="Barber preparing a client for a haircut" />
        <div className="intro-copy">
          <p className="eyebrow">YOUR BARBER, ON YOUR TERMS</p>
          <h2>Good grooming.<br /><span>At your place.</span></h2>
          <p className="description">Professional mobile barber service in Kigali. Request an appointment at a time and location that works for you.</p>
          <div className="barber-details"><span className="detail-line" /><div><strong>Your barber</strong><p>Personal, one-on-one grooming service</p></div></div>
          <button className="book-button" type="button" onClick={() => setBookingOpen(true)}>Book an appointment <span>→</span></button>
        </div>
      </section>

      <section className="work" aria-labelledby="work-title">
        <div className="work-heading"><p className="eyebrow">RECENT WORK</p><h2 id="work-title">The work speaks.</h2><p>Real cuts and transformations by HAIRCULEES.</p></div>
        <div className="work-grid">
          <a className="work-card" href="https://www.tiktok.com/@_hairculees/video/7719649581297896724" target="_blank" rel="noreferrer"><img src="https://p16-common-sign.tiktokcdn-us.com/tos-alisg-p-0037/osFqcIhQD1eJ4CBSgEfMAOAAPFdQApBEipmRoX~tplv-tiktokx-origin.image" alt="HAIRCULEES haircut transformation" loading="lazy" /><span className="play-mark" aria-hidden="true">▶</span><span className="work-caption">Haircut transformation <small>Watch on TikTok ↗</small></span></a>
          <a className="work-card" href="https://www.tiktok.com/@_hairculees/video/7715595468121574708" target="_blank" rel="noreferrer"><img src="https://p16-common-sign.tiktokcdn-us.com/tos-alisg-p-0037/oQaDQKcRpEX3L9DdBAgFUoAxQfePpoEByFbxGA~tplv-tiktokx-origin.image" alt="HAIRCULEES low taper fade" loading="lazy" /><span className="play-mark" aria-hidden="true">▶</span><span className="work-caption">Low taper fade <small>Watch on TikTok ↗</small></span></a>
          <a className="work-card" href="https://www.tiktok.com/@_hairculees/video/7715582477317836038" target="_blank" rel="noreferrer"><img src="https://p19-common-sign.tiktokcdn-us.com/tos-alisg-p-0037/oQBhAKA4IBYkPEiiHfItCF5A1oQ7Nw6hAHAAi1~tplv-tiktokx-origin.image" alt="HAIRCULEES clean mid fade" loading="lazy" /><span className="play-mark" aria-hidden="true">▶</span><span className="work-caption">Clean mid fade <small>Watch on TikTok ↗</small></span></a>
        </div>
        <a className="tiktok-link" href="https://www.tiktok.com/@_hairculees" target="_blank" rel="noreferrer">See more on TikTok ↗</a>
      </section>

      {bookingOpen && (
        <section ref={bookingSectionRef} className="booking" id="booking" aria-labelledby="booking-title">
          <div className="booking-heading"><div><p className="eyebrow">APPOINTMENT REQUEST</p><h2 id="booking-title">Book your visit</h2></div><button className="close-button" type="button" onClick={closeBooking}>Close ×</button></div>
          <form className="booking-form" onSubmit={handleBooking}>
            <label>Your name<input value={name} onChange={event => setName(event.target.value)} placeholder="Enter your name" autoComplete="name" required /></label>
            <label>Phone number<input type="tel" value={phone} onChange={event => setPhone(event.target.value)} placeholder="+250 ..." autoComplete="tel" required /></label>
            <div className="form-row"><label>Preferred date<input type="date" min={todayLocal()} value={date} onChange={event => setDate(event.target.value)} required /></label><label>Preferred time<input type="time" value={time} onChange={event => setTime(event.target.value)} required /></label></div>
            <label>Where should the barber come?<input value={location} onChange={event => setLocation(event.target.value)} placeholder="Your area in Kigali" required /></label>
            <label>Additional details <span className="optional">(optional)</span><textarea rows={3} value={notes} onChange={event => setNotes(event.target.value)} placeholder="Any extra instructions..." /></label>
            <button className="book-button submit-button" type="submit" disabled={bookingBusy}>{bookingBusy ? 'Sending request…' : 'Send appointment request'} <span>→</span></button>
            {bookingError && <p className="form-message error-message" role="alert">{bookingError}</p>}
            {bookingMessage && <p className="form-message success-message" role="status">{bookingMessage}</p>}
            <p className="notice">{session ? 'Your request will be saved to your account.' : 'You can book as a guest or sign in to keep track of your appointments.'}</p>
          </form>
        </section>
      )}
      <footer>HAIRCULEES <span>·</span> KIGALI, RWANDA</footer>
    </main>
  )
}
