-- The -10% offer card (layers/offer): a visitor leaves an email OR a phone number, plus a consent tick,
-- and gets the shared discount code. Requests go to `leads` like the contact form, with
-- source = 'reducere-10', so they show up in the admin and fall under the same 12-month retention.

-- A phone number is the only contact for some offer requests, so `email` may now be empty when `phone`
-- is set. Every existing row has an email, so the check holds for them.
alter table public.leads add column if not exists phone text;
alter table public.leads alter column email drop not null;
alter table public.leads drop constraint if exists leads_email_or_phone;
alter table public.leads add constraint leads_email_or_phone check (email is not null or phone is not null);

comment on column public.leads.phone is
  'Phone number left in the -10% offer card (only + and digits); the other forms ask for an email.';

-- Times the offer card appeared, for the funnel in the admin (Ofertă -10%). Anonymous by design: no IP,
-- user agent, cookie or page, only what happened and when. Written only by POST /api/offer/view with
-- the service-role client; admins read.
create table if not exists public.offer_events (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  kind        text not null check (kind in ('view'))
);

create index if not exists offer_events_created_at_idx on public.offer_events (created_at desc);

alter table public.offer_events enable row level security;
drop policy if exists admin_read_offer_events on public.offer_events;
create policy admin_read_offer_events on public.offer_events for select using (is_admin());

revoke all on public.offer_events from anon;
