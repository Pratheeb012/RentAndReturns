# Rent & Return — Phase 1 + Phase 2

React + Vite frontend for the C2C rental platform, with owner listing intake, buyer rental requests, and an admin review dashboard.

## Requirements
- Node.js 18+
- npm
- Supabase project (needed for persistence and admin sign-in)

## Run locally
```bash
npm install
cp .env.example .env
npm run dev
```
Add your Supabase project URL and anon key to `.env`.

## Supabase setup
1. Open Supabase SQL Editor.
2. Run `supabase/schema.sql`.
3. In Authentication, enable Email/Password.
4. Create an admin user manually in Supabase Auth.
5. Create a **private** Storage bucket named `product-photos`.
6. Add and test storage policies before accepting real customer uploads.

Then visit:
- `/` public homepage
- `/about`, `/blog`, `/faq`, `/help`
- `/admin` admin sign-in and request dashboard

## Important security note
The included SQL is a development baseline, not production-ready admin authorization. The example authenticated policies allow any authenticated user to read/update submissions. Before production, add an explicit admin role (for example a protected `user_roles` table or custom JWT claim) and enforce it in every admin policy. Do not expose the Supabase service-role key in the browser.

## Scope notes
- The blueprint specifies owner and buyer request forms, an admin review queue, and the statuses New, Under Review, Need More Details, Approved, Published, Rejected and Closed.
- It does not specify rental commission, owner payout, fixed earning rates, payment processing, identity verification, booking calendars, delivery, deposits or dispute automation. Those are outside this Phase 1 + 2 build.
- The final five categories were not confirmed in the client blueprint. The UI currently shows the three named categories plus Home Appliances as a provisional display choice; confirm it with the client before launch.
- Email/SMS notifications are not wired because provider credentials and operational rules were not supplied.
