import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import '../styles/admin.css'

type Status = 'pending' | 'confirmed' | 'completed' | 'cancelled'
type Booking = {
  id: string
  customer_name: string
  phone: string
  preferred_date: string
  preferred_time: string
  appointment_start: string | null
  appointment_end: string | null
  location: string
  notes: string | null
  status: Status
  created_at: string
  user_id: string | null
}
type Customer = {
  key: string
  name: string
  phone: string
  bookings: Booking[]
  total: number
  lastBooking: Booking
  nextBooking: Booking | null
  completed: number
  pending: number
}
type CustomerFilter = 'all' | 'returning' | 'new' | 'inactive'
type Page = 'overview' | 'bookings' | 'customers' | 'schedule' | 'analytics' | 'settings'

const pages: { id: Page; label: string; icon: string }[] = [
  { id: 'overview', label: 'Overview', icon: '◫' },
  { id: 'bookings', label: 'Bookings', icon: '▤' },
  { id: 'customers', label: 'Customers', icon: '♙' },
  { id: 'schedule', label: 'Schedule', icon: '▦' },
  { id: 'analytics', label: 'Analytics', icon: '⌁' },
  { id: 'settings', label: 'Settings', icon: '⚙' },
]

function dateLabel(value: string | null, fallbackDate?: string) {
  const source = value || (fallbackDate ? fallbackDate + 'T12:00:00' : null)
  if (!source) return 'Time not set'
  return new Date(source).toLocaleString('en-GB', {
    timeZone: 'Africa/Kigali', weekday: 'short', day: 'numeric', month: 'short',
    year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}
function statusLabel(status: Status) {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

export default function AdminDashboard({ session, onExit, onSignOut }: {
  session: Session
  onExit: () => void
  onSignOut: () => void
}) {
  const [page, setPage] = useState<Page>('overview')
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [customerSearch, setCustomerSearch] = useState('')
  const [customerFilter, setCustomerFilter] = useState<CustomerFilter>('all')
  const [selectedCustomerKey, setSelectedCustomerKey] = useState<string | null>(null)

  const loadBookings = useCallback(async () => {
    if (!supabase) return
    setLoading(true)
    setError('')
    const { data, error: queryError } = await supabase.from('bookings')
      .select('id, customer_name, phone, preferred_date, preferred_time, appointment_start, appointment_end, location, notes, status, created_at, user_id')
      .order('appointment_start', { ascending: true })
    if (queryError) setError('Bookings could not be loaded. Check your admin access and try again.')
    else setBookings((data ?? []) as Booking[])
    setLoading(false)
  }, [])

  useEffect(() => { void loadBookings() }, [loadBookings])

  const counts = useMemo(() => ({
    total: bookings.length,
    pending: bookings.filter(item => item.status === 'pending').length,
    confirmed: bookings.filter(item => item.status === 'confirmed').length,
    completed: bookings.filter(item => item.status === 'completed').length,
    cancelled: bookings.filter(item => item.status === 'cancelled').length,
  }), [bookings])

  const customers = useMemo<Customer[]>(() => {
    const groups = new Map<string, Booking[]>()
    bookings.forEach(item => {
      const key = item.phone.trim() || `booking:${item.id}`
      groups.set(key, [...(groups.get(key) ?? []), item])
    })
    return [...groups.entries()].map(([key, records]) => {
      const ordered = [...records].sort((a, b) => {
        const aTime = new Date(a.appointment_start || `${a.preferred_date}T${a.preferred_time || '00:00'}`).getTime()
        const bTime = new Date(b.appointment_start || `${b.preferred_date}T${b.preferred_time || '00:00'}`).getTime()
        return bTime - aTime
      })
      const now = Date.now()
      const nextBooking = records
        .filter(item => (item.status === 'pending' || item.status === 'confirmed') &&
          new Date(item.appointment_start || `${item.preferred_date}T${item.preferred_time || '00:00'}`).getTime() >= now)
        .sort((a, b) => new Date(a.appointment_start || a.preferred_date).getTime() - new Date(b.appointment_start || b.preferred_date).getTime())[0] ?? null
      return {
        key,
        name: records.find(item => item.customer_name.trim())?.customer_name || 'Customer',
        phone: records.find(item => item.phone.trim())?.phone || '',
        bookings: ordered,
        total: records.length,
        lastBooking: ordered[0],
        nextBooking,
        completed: records.filter(item => item.status === 'completed').length,
        pending: records.filter(item => item.status === 'pending').length,
      }
    }).sort((a, b) => new Date(b.lastBooking.created_at).getTime() - new Date(a.lastBooking.created_at).getTime())
  }, [bookings])

  const filteredCustomers = useMemo(() => {
    const term = customerSearch.trim().toLowerCase()
    return customers.filter(customer => {
      const matchesSearch = !term || customer.name.toLowerCase().includes(term) || customer.phone.toLowerCase().includes(term) || customer.bookings.some(item => item.location.toLowerCase().includes(term))
      const matchesFilter = customerFilter === 'all' ||
        (customerFilter === 'returning' && customer.total > 1) ||
        (customerFilter === 'new' && customer.total === 1) ||
        (customerFilter === 'inactive' && !customer.nextBooking && customer.bookings.every(item => item.status === 'completed' || item.status === 'cancelled'))
      return matchesSearch && matchesFilter
    })
  }, [customers, customerSearch, customerFilter])

  const selectedCustomer = customers.find(customer => customer.key === selectedCustomerKey) ?? null
  const returningCustomers = customers.filter(customer => customer.total > 1).length
  const newCustomers = customers.filter(customer => customer.total === 1).length

  const upcoming = useMemo(() => bookings.filter(item =>
    item.status === 'pending' || item.status === 'confirmed'
  ).filter(item => !item.appointment_start || new Date(item.appointment_start).getTime() >= Date.now()), [bookings])

  async function updateStatus(id: string, status: Status) {
    if (!supabase) return
    setBusyId(id)
    setError('')
    setNotice('')
    const { error: updateError } = await supabase.from('bookings').update({ status }).eq('id', id)
    setBusyId(null)
    if (updateError) {
      setError('That booking could not be updated. Refresh and try again.')
      return
    }
    setNotice(`Booking marked as ${statusLabel(status).toLowerCase()}.`)
    await loadBookings()
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || newPassword.length < 8) return
    setPasswordBusy(true)
    setPasswordMessage('')
    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword })
    setPasswordBusy(false)
    if (updateError) setPasswordMessage(updateError.message)
    else {
      setPasswordMessage('Password updated successfully.')
      setNewPassword('')
    }
  }

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand"><span className="admin-brand-mark">N</span><div><strong>NECHE NOIR</strong><small>BARBER WORKSPACE</small></div></div>
        <p className="admin-nav-label">WORKSPACE</p>
        <nav className="admin-nav" aria-label="Admin navigation">
          {pages.map(item => <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => { setPage(item.id); setNotice(''); setError('') }}><span>{item.icon}</span>{item.label}{item.id === 'bookings' && counts.pending > 0 && <i>{counts.pending}</i>}</button>)}
        </nav>
        <div className="admin-sidebar-bottom"><span className="admin-avatar">{(session.user.email || 'A').slice(0, 1).toUpperCase()}</span><div><strong>Administrator</strong><small>{session.user.email}</small></div></div>
      </aside>
      <section className="admin-main">
        <header className="admin-topbar"><div><p className="admin-kicker">NECHE NOIR / WORKSPACE</p><h1>{pages.find(item => item.id === page)?.label}</h1></div><div className="admin-top-actions"><button onClick={onExit}>View website</button><button className="admin-logout" onClick={onSignOut}>Log out</button></div></header>
        <div className="admin-content">
          {error && <p className="admin-alert error" role="alert">{error}</p>}
          {notice && <p className="admin-alert success" role="status">{notice}</p>}
          {page === 'overview' && <>
            <div className="admin-welcome"><div><span>YOUR BUSINESS AT A GLANCE</span><h2>Good to see you.</h2><p>Here is what is happening with your appointments.</p></div><button onClick={() => setPage('bookings')}>Review bookings →</button></div>
            <div className="admin-stat-grid">
              <article><span>All bookings</span><strong>{counts.total}</strong><small>Requests received</small></article>
              <article><span>Awaiting approval</span><strong>{counts.pending}</strong><small>Need your attention</small></article>
              <article><span>Confirmed</span><strong>{counts.confirmed}</strong><small>Appointments agreed</small></article>
              <article><span>Completed</span><strong>{counts.completed}</strong><small>Finished appointments</small></article>
            </div>
            <section className="admin-panel"><div className="admin-panel-heading"><div><span>UP NEXT</span><h2>Upcoming appointments</h2></div><button onClick={() => setPage('schedule')}>Full schedule →</button></div><BookingTable items={upcoming.slice(0, 5)} loading={loading} onUpdate={updateStatus} busyId={busyId} /></section>
          </>}
          {page === 'bookings' && <section className="admin-panel"><div className="admin-panel-heading"><div><span>APPOINTMENT MANAGEMENT</span><h2>All booking requests</h2></div><button onClick={() => void loadBookings()}>Refresh ↻</button></div><BookingTable items={bookings} loading={loading} onUpdate={updateStatus} busyId={busyId} /></section>}
          {page === 'customers' && <>
            <div className="admin-stat-grid customer-stat-grid">
              <article><span>Total customers</span><strong>{customers.length}</strong><small>Unique customer phone numbers</small></article>
              <article><span>Returning customers</span><strong>{returningCustomers}</strong><small>More than one booking</small></article>
              <article><span>First-time customers</span><strong>{newCustomers}</strong><small>One booking recorded</small></article>
              <article><span>Customer bookings</span><strong>{bookings.length}</strong><small>Across all customers</small></article>
            </div>
            <section className="admin-panel">
              <div className="admin-panel-heading"><div><span>CLIENT DIRECTORY</span><h2>Customer relationships</h2></div><strong className="admin-total">{filteredCustomers.length} of {customers.length} customers</strong></div>
              <div className="admin-customer-tools">
                <label className="admin-customer-search"><span>Search customers</span><input type="search" value={customerSearch} onChange={event => setCustomerSearch(event.target.value)} placeholder="Name, phone or service location" /></label>
                <label className="admin-customer-filter"><span>Customer type</span><select value={customerFilter} onChange={event => setCustomerFilter(event.target.value as CustomerFilter)}><option value="all">All customers</option><option value="returning">Returning</option><option value="new">First-time</option><option value="inactive">Inactive</option></select></label>
              </div>
              {loading ? <p className="admin-empty">Loading customers…</p> : customers.length === 0 ? <p className="admin-empty">Customer details will appear here after the first booking.</p> : filteredCustomers.length === 0 ? <p className="admin-empty">No customers match those search or filter settings.</p> : <div className="admin-customer-directory">
                {filteredCustomers.map(customer => <article className="admin-customer-row" key={customer.key}>
                  <span className="admin-customer-avatar">{customer.name.slice(0,1).toUpperCase()}</span>
                  <div className="admin-customer-identity"><strong>{customer.name}</strong><a href={customer.phone ? `tel:${customer.phone}` : undefined}>{customer.phone || 'No phone recorded'}</a><small>{customer.total > 1 ? 'Returning customer' : 'First booking'}</small></div>
                  <div className="admin-customer-meta"><span>{customer.total} booking{customer.total === 1 ? '' : 's'}</span><small>Last booking: {dateLabel(customer.lastBooking.appointment_start, customer.lastBooking.preferred_date)}</small></div>
                  <div className="admin-customer-meta"><span>{customer.nextBooking ? 'Upcoming appointment' : 'No upcoming appointment'}</span><small>{customer.nextBooking ? dateLabel(customer.nextBooking.appointment_start, customer.nextBooking.preferred_date) : '—'}</small></div>
                  <div className="admin-customer-actions"><button onClick={() => setSelectedCustomerKey(customer.key)}>View profile</button>{customer.phone && <a href={`https://wa.me/${customer.phone.replace(/\\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp ↗</a>}</div>
                </article>)}
              </div>}
            </section>
            {selectedCustomer && <div className="admin-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setSelectedCustomerKey(null) }}>
              <section className="admin-customer-modal" role="dialog" aria-modal="true" aria-labelledby="customer-profile-title">
                <div className="admin-panel-heading"><div><span>CUSTOMER PROFILE</span><h2 id="customer-profile-title">{selectedCustomer.name}</h2></div><button className="admin-customer-close" onClick={() => setSelectedCustomerKey(null)} aria-label="Close customer profile">×</button></div>
                <div className="admin-profile-contact"><span className="admin-customer-avatar">{selectedCustomer.name.slice(0,1).toUpperCase()}</span><div><strong>{selectedCustomer.phone || 'No phone recorded'}</strong><small>{selectedCustomer.total > 1 ? 'Returning customer' : 'First-time customer'}</small></div><div className="admin-profile-actions">{selectedCustomer.phone && <><a href={`tel:${selectedCustomer.phone}`}>Call</a><a href={`https://wa.me/${selectedCustomer.phone.replace(/\\D/g, '')}`} target="_blank" rel="noreferrer">WhatsApp</a></>}</div></div>
                <div className="admin-profile-stats"><article><strong>{selectedCustomer.total}</strong><small>Total bookings</small></article><article><strong>{selectedCustomer.completed}</strong><small>Completed</small></article><article><strong>{selectedCustomer.pending}</strong><small>Pending</small></article></div>
                <div className="admin-profile-section"><h3>Booking history</h3><div className="admin-profile-history">{selectedCustomer.bookings.map(item => <article key={item.id}><div><strong>{dateLabel(item.appointment_start, item.preferred_date)}</strong><small>{item.location}</small>{item.notes && <small>Note: {item.notes}</small>}</div><StatusPill status={item.status} /></article>)}</div></div>
              </section>
            </div>}
          </>}
          {page === 'schedule' && <section className="admin-panel"><div className="admin-panel-heading"><div><span>YOUR DIARY</span><h2>Appointment schedule</h2></div><button onClick={() => void loadBookings()}>Refresh ↻</button></div>{loading ? <p className="admin-empty">Loading schedule…</p> : upcoming.length === 0 ? <p className="admin-empty">No upcoming appointments at the moment.</p> : <div className="admin-schedule-list">{upcoming.map(item => <article key={item.id}><div className="admin-schedule-date"><strong>{dateLabel(item.appointment_start, item.preferred_date)}</strong><span>{item.appointment_start && item.appointment_end ? '2h 30m reserved' : item.preferred_time}</span></div><div><strong>{item.customer_name}</strong><small>{item.phone} · {item.location}</small></div><StatusPill status={item.status} /></article>)}</div>}</section>}
          {page === 'analytics' && <section className="admin-panel"><div className="admin-panel-heading"><div><span>BUSINESS PERFORMANCE</span><h2>Booking analytics</h2></div></div><div className="admin-stat-grid analytics-stats"><article><span>Total requests</span><strong>{counts.total}</strong></article><article><span>Confirmed rate</span><strong>{counts.total ? Math.round((counts.confirmed + counts.completed) / counts.total * 100) : 0}%</strong></article><article><span>Cancelled</span><strong>{counts.cancelled}</strong></article><article><span>Pending</span><strong>{counts.pending}</strong></article></div><p className="admin-note">These figures are calculated from real booking records. Revenue reporting is not enabled because service prices have not been configured.</p></section>}
          {page === 'settings' && <div className="admin-settings-grid"><section className="admin-panel"><div className="admin-panel-heading"><div><span>ACCOUNT SECURITY</span><h2>Change password</h2></div></div><form className="admin-password-form" onSubmit={changePassword}><label>New password<input type="password" minLength={8} autoComplete="new-password" value={newPassword} onChange={event => setNewPassword(event.target.value)} placeholder="At least 8 characters" required /></label><button disabled={passwordBusy}>{passwordBusy ? 'Updating…' : 'Update password'}</button>{passwordMessage && <p role="status">{passwordMessage}</p>}</form></section><section className="admin-panel"><div className="admin-panel-heading"><div><span>BUSINESS DETAILS</span><h2>Service information</h2></div></div><div className="admin-detail-list"><p><span>Business</span><strong>NECHE NOIR / HAIRCULEES</strong></p><p><span>Service area</span><strong>Kigali, Rwanda</strong></p><p><span>Appointment block</span><strong>2 hours + 30 minutes travel</strong></p><p><span>Confirmation</span><strong>Manually approved by barber</strong></p></div></section></div>}
        </div>
      </section>
    </main>
  )
}

function StatusPill({ status }: { status: Status }) {
  return <span className={`admin-status status-${status}`}>{statusLabel(status)}</span>
}

function BookingTable({ items, loading, onUpdate, busyId }: {
  items: Booking[]
  loading: boolean
  onUpdate: (id: string, status: Status) => void
  busyId: string | null
}) {
  if (loading) return <p className="admin-empty">Loading bookings…</p>
  if (!items.length) return <p className="admin-empty">No bookings to display yet.</p>
  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Appointment</th><th>Location & contact</th><th>Status</th><th>Actions</th></tr></thead><tbody>{items.map(item => <tr key={item.id}><td><strong>{item.customer_name}</strong><small>{item.phone}</small>{item.notes && <small className="admin-notes">{item.notes}</small>}</td><td><strong>{dateLabel(item.appointment_start)}</strong><small>{item.appointment_start && item.appointment_end ? '2h 30m reserved' : item.preferred_time}</small></td><td><strong>{item.location}</strong><small><a href={`tel:${item.phone}`}>Call customer</a></small></td><td><StatusPill status={item.status} /></td><td><div className="admin-row-actions">{item.status === 'pending' && <><button disabled={busyId === item.id} onClick={() => void onUpdate(item.id, 'confirmed')}>Confirm</button><button className="reject" disabled={busyId === item.id} onClick={() => void onUpdate(item.id, 'cancelled')}>Reject</button></>}{item.status === 'confirmed' && <button disabled={busyId === item.id} onClick={() => void onUpdate(item.id, 'completed')}>Complete</button>}{(item.status === 'completed' || item.status === 'cancelled') && <span>—</span>}</div></td></tr>)}</tbody></table></div>
}
