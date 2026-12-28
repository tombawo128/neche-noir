# NECHE NOIR — Initial Project Plan

## 1. Product summary

NECHE NOIR is a mobile-only booking experience for a solo, home-service barber business operating in Kigali. The experience should feel premium and straightforward, using a black-and-gold identity without sacrificing readability or booking clarity.

## 2. Primary users

- **Customer:** discovers services, requests a slot, and receives booking updates.
- **Barber / owner:** manages services, prices, working hours, availability, and booking decisions.

The first release is scoped for one barber. Multi-barber scheduling is out of scope unless requested later.

## 3. Customer features

- Mobile landing page and brand presentation.
- Service catalogue with barber-managed descriptions, prices, and durations.
- Booking request form.
- Clear booking status: requested, confirmed, declined, or cancelled.
- WhatsApp contact / booking updates.
- Email confirmation where a suitable free-tier provider is selected.
- Customer-facing booking summary and cancellation/contact instructions.

## 4. Barber features

- Secure owner sign-in.
- View and manage booking requests.
- Confirm, decline, or cancel appointments.
- Set working days, hours, breaks, and unavailable dates.
- Manage services, prices, and durations.
- Prevent conflicting bookings and enforce any configured buffer time.

## 5. Booking rules to confirm

- The barber controls availability and the final schedule.
- A previous note mentioned “2 hours each and 30”; confirm whether this means a 2-hour appointment duration plus a 30-minute buffer, or a different rule, before implementing scheduling logic.
- Confirm whether bookings are automatically confirmed or require barber approval. Initial recommendation: approval by the barber.
- Confirm the cancellation and rescheduling policy.
- Confirm whether customers must provide an email address, phone number, or both.

## 6. Communication approach

### WhatsApp

Initial low-cost option: use a WhatsApp click-to-chat link with a prefilled booking summary. This opens WhatsApp for the customer or barber to send the message manually.

Automated WhatsApp notifications may require the WhatsApp Business Platform or a third-party provider and may not remain free. Do not promise automated WhatsApp delivery until provider, pricing, and account requirements are verified.

### Email

Evaluate a provider with a suitable free tier for transactional booking confirmations. Keep credentials server-side, use environment variables, and never expose API keys in frontend code.

Email provider and sending limits must be confirmed before implementation.

## 7. Proposed technical direction

- Frontend proposal: React + TypeScript + Vite.
- Styling proposal: mobile-first CSS and reusable design tokens.
- Database/authentication: Supabase (separate project dedicated to NECHE NOIR).
- Hosting: Cloudflare Pages.
- Transactional email: Resend, called only from a server-side function such as a Supabase Edge Function.
- WhatsApp: click-to-chat with a prefilled booking summary for the first release.
- Authentication: owner-only access for the first release.

The React + TypeScript + Vite application shell has been scaffolded. The Supabase project, Resend account, WhatsApp number, and Cloudflare Pages deployment are not connected yet.

## 8. Mobile design requirements

- Optimize the primary experience for phone-sized screens.
- Use large touch targets, readable type, and short booking forms.
- Keep navigation simple and booking actions prominent.
- Avoid desktop-first layouts and unnecessary dashboard complexity.
- Respect safe areas and common mobile browser viewport behavior.
- Maintain accessible contrast and clear form validation.

## 9. Quality and security checklist

- Validate booking input on both client and server.
- Enforce availability and prevent double-booking on the server.
- Protect owner-only routes and data.
- Keep secrets out of source control.
- Add loading, empty, success, and error states.
- Test the full booking journey on real mobile viewport sizes.
- Do not use fake customer reviews, bookings, or analytics.
- Test integrations before enabling them for customers.

## 10. Suggested repository layout

```text
neche-noir/
├── docs/
│   └── PROJECT_PLAN.md
├── public/
│   └── assets/
└── src/
    ├── app/
    ├── components/
    ├── features/
    │   └── booking/
    ├── lib/
    ├── pages/
    ├── services/
    └── styles/
```

This is a planned source layout. Application framework and dependencies will be initialized after the technical stack is confirmed.

## 11. Delivery phases

1. Confirm booking rules, services, contact details, and technical stack.
2. Build the mobile brand experience and service catalogue.
3. Create a dedicated Supabase project and implement booking requests plus barber availability management.
4. Add WhatsApp click-to-chat and server-side Resend email confirmations.
5. Test validation, scheduling conflicts, security, and mobile usability.
6. Connect Cloudflare Pages and deploy a preview for review.
7. Deploy production only after the owner approves the release.

## 12. Outstanding inputs

- Brand logo and approved brand assets.
- Service names, descriptions, prices, and durations.
- Exact interpretation of the “2 hours and 30” booking rule.
- Barber working hours and unavailable days.
- WhatsApp business number.
- Email address and preferred email provider.
- Booking approval and cancellation rules.
- Domain name.
- Create a dedicated Supabase project and select its organization.
- Connect Cloudflare Pages to the GitHub repository.
- Configure Resend sender domain / email identity.
