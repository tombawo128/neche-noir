# Customer authentication setup

The customer account experience uses Supabase Auth with email and password.

## Cloudflare Pages

Set these variables in the **Preview** environment while testing:

- `VITE_SUPABASE_URL`: the Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY`: the Supabase publishable key

Do not put a Supabase secret or service-role key in frontend environment variables.

## Supabase Auth URL configuration

Allow the preview origin as an additional redirect URL:

- `https://c49f91f2.neche-noir.pages.dev`

The app sends the current site origin as the email confirmation redirect. Add the final production origin only when production deployment is approved.

## Customer access model

- Anyone can create a customer account.
- Customer accounts can submit bookings and read only bookings linked to their own Auth user ID.
- Guest booking remains available.
- Barber/admin access is not self-assignable and stays controlled by the private `private.barber_admins` allowlist.
