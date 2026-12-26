# layers/content

Homepage content with no flow of its own: FAQ and site settings, edited directly
in these files (not from a database), plus the services timeline, stack grid,
and about pillars — each joining structural defs here with
`home.*` copy in `i18n/locales/{ro,en}.json`. Independent — depends only on
`layers/core`.

## Editing content

- **FAQ** — `data/faqs.ts`. Edit the `FAQS` array; both `ro` and `en` are
  required for every question and answer. Order is display order.
- **Site settings** — `data/siteSettings.ts`. Edit the `SITE_SETTINGS` object;
  both `ro` and `en` are required for every localized field. Only the fields
  the public site actually reads are modelled — see `domain/siteSettings.ts`.
- **Services / stack / about** — order and tone live in
  `domain/{services,stack,about}.ts`; all copy lives in
  `i18n/locales/{ro,en}.json` under `home.services`, `home.stack`,
  `home.about`.

`data/content.test.ts` fails if a localized field is missing one language, if
`FAQS` is empty, or if `contactEmail` isn't a valid address.

None of this content is read from Supabase. The `services`, `service_items`,
`stack_groups`, `process_steps`, `faqs` and `site_settings` tables do not feed
the public site.

## Public API (client) — `index.ts`

- `useFaqs()` → `ComputedRef<{ question: string; answer: string }[]>`,
  localized to the active locale.
- `useSiteSettings()` → `ComputedRef<{ contactEmail, hours, responseTime,
  ndaNote, footerLine, copyrightYear }>`, localized fields resolved to the
  active locale. `copyrightYear` is the current year, not a setting.
- `TEAM`, `DEFAULT_CARD_SLUG`, `TeamMember`, `TeamCard` — the team (`data/team.ts`); a member with
  `card` has a business-card page `/c/<slug>` (`layers/card`), and `DEFAULT_CARD_SLUG` is the one `/c`
  opens. `TEAM`, `DEFAULT_CARD_SLUG` and the two types are also exported from `server/index.ts`, for the
  vCard route and for type imports that must not pull in the client composables.
- `useServiceStages()`, `useStackGroups()`, `useAboutPillars()` — join the structural defs in `domain/` with their
  `home.*` i18n copy.
- `Faq`, `LocalizedText`, `SiteSettings`, `ServiceStageDef`, `ServiceStage`,
  `StackGroupId`, `StackGroup`, `AboutPillarId`,
  `AboutPillar` — domain types.
- `CONTENT_EN_PENDING_PATHS` — RO paths of this layer's pages whose EN copy is
  still Romanian; composed by the root `app/utils/enPendingTranslation.ts`.

## Public API (server) — `server/index.ts`

- `CONTENT_SITEMAP_PAGES` — `/despre` and `/preturi` as `SitemapPage`s, for the
  root sitemap.

## Routes

- `/preturi` (`/en/pricing`) — `app/pages/preturi.vue`, composes `ContentPricingStages` (service-stage cards) and `ContentPricingDetails` (what's included, after-launch plans, pricing FAQ).
- `/despre` (`/en/about`) — `app/pages/despre.vue`, composes `useAboutPillars()` and `ContentAboutTeam` (placeholder team cards).

Route names `preturi` and `despre` are mapped to localized paths in `nuxt.config.ts` (`i18n.pages`); keep the file names.

## Components

- `ContentPricingStages`, `ContentPricingDetails`, `ContentAboutTeam` — `app/components/`, used only by the pages above.

## Depends on

- `layers/core` — `pick`, `EMAIL_PATTERN`, the service-stage vocabulary
  (`STAGE_ORDER`, `StageId`), `usePageSeo`, `useI18nList`, `SitemapPage`,
  `SiteSection`, `PageHero`, `FactCard`, `FaqList`, `RowList`, `RowListItem`,
  `MediaFrame`, `AppButton`.

## Consumed by

- `app/app.vue` — `useSiteSettings()` for the Organization JSON-LD email.
- `layers/home/app/components/HomeFaq.vue` — `useFaqs()`.
- `layers/home/app/components/HomeContact.vue`, `HomeWork.vue`,
  `app/components/site/SiteFooter.vue` — `useSiteSettings()`.
- `layers/home/app/components/HomeServices.vue`, `HomeStack.vue`,
  `HomeAbout.vue` — the structural composables.
- `layers/leads/app/pages/contact.vue`,
  `layers/consent/app/pages/confidentialitate.vue`,
  `layers/projects/app/pages/proiecte/index.vue` — `useSiteSettings()`.
- `layers/card` — `TEAM`, `DEFAULT_CARD_SLUG`, `useSiteSettings()` for `/c` and its vCard.
- `layers/services/app/components/ServicesIndexStages.vue` —
  `useServiceStages()`.
- `app/utils/enPendingTranslation.ts` — `CONTENT_EN_PENDING_PATHS`;
  `server/routes/sitemap.xml.ts` — `CONTENT_SITEMAP_PAGES`.
