# CelebConnect: standalone celebrity-booking app

## Build
- Replace the template screen with a polished celebrity marketplace: searchable talent, categories, featured profiles, and a clear booking path.
- Add celebrity detail and booking-request screens, plus front-end views for fan memberships, events, messages, and the wallet areas listed in the brief.
- Use believable sample profiles and generated imagery until the owner supplies real talent, prices, and photos. The Bitcoin dialog will be presentation-only; it will not claim to accept or confirm payment.
- Add Supabase sign-in and user-owned data support, with profile storage determined by the user's answer. Provide setup instructions for connecting their own project and setting Vercel environment variables.
- Send booking email through Resend from server-only code. No API credentials, user data, or Lovable-managed services will be used; live email waits for the owner's Vercel settings and verified sender.
- Configure the existing TanStack Start app for Vercel hosting and document the independent deployment steps.

## Technical approach
- Keep the existing TanStack Start foundation; create public routes for discovery, talent profiles, booking, and account features.
- Put all colors, type, spacing, and reusable styles in the global design tokens; build a responsive luxury editorial interface.
- Use browser-safe Supabase publishable settings for sign-in and RLS-protected user data. Keep any privileged value and the Resend key server-side only.
- Add `.env.example` and setup documentation with variable names but no secret values. The user must connect their own Supabase project and configure Vercel/Resend credentials before live services can work.
- Avoid Lovable Cloud, Lovable email, payment integrations, and storing app data or secrets in Lovable.
