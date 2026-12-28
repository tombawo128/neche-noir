# NECHE NOIR

A premium, mobile-first booking platform for a solo home-service barber business in Kigali, Rwanda.

## Approved technology stack

- **Frontend:** React 19 + TypeScript + Vite 8
- **Database and authentication:** Supabase
- **Hosting:** Cloudflare Pages
- **Transactional email:** Resend, called from a server-side function
- **WhatsApp:** click-to-chat with a prefilled booking message

## Product direction

- Luxury visual identity: black, gold, and restrained neutral tones.
- Designed specifically for mobile screens and touch interaction.
- Customers can view barber-approved services, request an appointment, and receive booking updates.
- WhatsApp is the primary customer communication channel, with email confirmations as an additional channel.
- The barber controls availability and appointment approval.

## Planned customer journey

1. Open the booking site on a phone.
2. Review services, prices, and available booking information.
3. Choose a service and request an appointment.
4. Receive confirmation or follow-up through the configured communication channels.
5. View booking details and contact the barber when needed.

## Local development

Requirements: Node.js 22.12 or later and npm.

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and add the NECHE NOIR Supabase project URL, publishable key, and WhatsApp number when those are ready.

## Repository structure

See [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) for scope, workflows, open decisions, and the planned source layout.

## Development status

The initial React/Vite application shell and mobile visual foundation are committed. Supabase, Resend, WhatsApp, and Cloudflare are not connected or deployed yet. No production deployment or live customer data is configured.
