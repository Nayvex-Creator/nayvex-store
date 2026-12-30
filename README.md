# NAYVEX Website

Premium dark storefront starter for NAYVEX.

## Included in this version
- Responsive storefront, category filtering, search and demo product cards
- Browser-persisted demo shopping bag
- Supabase customer email/password registration, login and logout
- Session persistence through the Supabase JS client

## Configuration
Supabase browser settings are in `config.js`. It contains the project URL and the public publishable key. A publishable key is designed for browser use; never place a `service_role` or secret key in this project.

## Publish on GitHub Pages
Upload/replace the project files in the repository, including `config.js`, then commit the changes. GitHub Pages serves the static site. The Supabase project must have the exact live site URL configured in Authentication > URL Configuration.

## Important limitations
This is not yet a complete marketplace. Product cards are demo data. Seller onboarding, seller/admin dashboards, live product listings, secure checkout, payments, stock management and order processing are not implemented. Database RLS and checkout policies must be reviewed and hardened before real customer transactions.

## Email confirmation
If Supabase email confirmation is enabled, a new customer must confirm the email before password login. The default Supabase email service may have sending limits; configure a custom SMTP provider for production.
