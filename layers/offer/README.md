# layers/offer

The -10% offer: a small card in the bottom-right corner, shown once per browser session after the
visitor scrolls 60% of a page. They leave one phone number or email, tick the consent box and get the
discount code on screen. Depends on `layers/core`, `layers/leads` (team notification, rate limit, the
send-failure message) and `layers/consent` (the card waits until the cookie banner is answered).

Off by default. It needs both settings (`.env.example`):

- `NUXT_OFFER_CODE` — the one shared code, server-only, so it never sits in the page source.
- `NUXT_PUBLIC_OFFER_ENABLED=true` — mounts the card in the default layout.

The database needs `supabase/migrations/20261211120000_offer_leads.sql` (the `leads.phone` column,
`leads.email` nullable, the `offer_events` table) before the card is switched on.

## Flow

- `app/components/OfferCard.vue` — the card. Not a modal: no focus trap, no overlay; Esc is not
  bound, the ✕ button closes it. Hidden on `/contact` and the privacy policy, while the mobile menu is
  open and while the cookie banner is up. Turnstile action `offer`, honeypot `website`.
- `state/useOfferCard.ts` — when to open: scroll ratio ≥ 0.6 (`domain/offer.ts`), once per session
  (`sessionStorage`), and one anonymous view sent when it opens.
- `POST /api/offer/lead` — validates, rate-limits like the contact form, saves a row in `leads`
  with `source = 'reducere-10'` and notifies the team like the contact form (subject
  `Ofertă -10% — <contact>`). Answers `{ code }`. 404 while `NUXT_OFFER_CODE` is unset.
- `POST /api/offer/view` — one row in `offer_events` (`kind = 'view'`, time only: no cookie, no IP,
  no personal data). At most 5 per IP per 10 minutes, kept in memory.

## Admin

`/admin/offer` (sidebar "Ofertă -10%"), through `GET /api/admin/offer/stats?period=30d|all`:

- views of the card;
- leads with `source = 'reducere-10'` (they also show in `/admin/leads`);
- contact requests from any other source whose message contains the code — the only trace of the code
  being used that the site can see. A discount asked for by phone or email is not counted.
