# Photos by Maria Nicholas — Cloudflare booking website

This is a Cloudflare Pages starter site using your supplied logo. It includes:
- Responsive public website with Home, Bookings, Calendar, Payments, Performance, Galleries and Contact sections.
- Photography package selection and a booking request form.
- Month calendar that reads booking dates from Cloudflare D1.
- Private performance dashboard protected by an `ADMIN_TOKEN` secret.
- Stripe Checkout endpoint scaffold for online payments.
- D1 schema and initial package pricing.

## Important before going live

This is a deployable starter, not a connected live booking/payment account. You must create the Cloudflare resources and add secrets. The calendar only shows booking requests after the D1 database is connected. Payment status is not automatically marked paid in this starter; production Stripe webhook handling should be added before relying on paid-revenue reporting.

## Deploy to Cloudflare Pages

1. Create a Cloudflare account and a new Pages project. Upload this project folder or connect its Git repository.
2. Create a D1 database named `photos-by-maria-bookings`.
3. Copy the D1 database ID into `wrangler.toml`.
4. Run the SQL in `schema.sql` against that D1 database using the Cloudflare dashboard or Wrangler.
5. In Pages project settings, add these secrets:
   - `ADMIN_TOKEN`: a long, private admin password/token.
   - `STRIPE_SECRET_KEY`: your Stripe restricted/secret key (only when ready to accept online payments).
6. Deploy the site. The Pages Functions in `/functions` are deployed with the site.
7. Test a booking request and the calendar before sharing the link.

## Payments

The `/api/checkout` function creates a Stripe Checkout Session for a booking. To expose a "Pay now" flow on the customer site, first decide whether you want full payment or a deposit, then add the checkout action after Maria approves a booking. Add and test a Stripe webhook before marking bookings paid. Never put Stripe secret keys in browser JavaScript.

## Editing packages

Package names and prices are currently seeded in `schema.sql` and mirrored in `public/app.js`. Update both if you change the package list. The Show Day Package was not included because the supplied description was incomplete.

## Notes

- Phone number and logo are taken from the supplied logo.
- Gallery panels are placeholders; replace them with your own portfolio images.
- Booking time slots are starter defaults (8 AM–5 PM hourly). Adjust these to your real availability.
- The current calendar blocks times already requested on the selected date, but Maria should confirm every booking.
- The sample dashboard is private only when `ADMIN_TOKEN` is configured.


## App-style interface update

The latest design uses an app shell with a desktop sidebar, mobile bottom navigation, a dashboard overview, quick actions and metric cards. It remains a responsive web app and can be added to the iPad/iPhone home screen from the browser. For a fully installable PWA, add a web manifest, app icons and service worker as a next step.
