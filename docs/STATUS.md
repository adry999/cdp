# STATUS — Codepedia

Puntea dintre sesiunile Claude Code (regula „cloud întâi” din `CLAUDE.md`). Lead-ul e sesiunea
cloud; sesiunile locale lucrează doar la nevoie. O sesiune care începe sau termină o sarcină
actualizează acest fișier în PR-ul sarcinii.

Actualizat: 2026-12-21.

## In progress

| Ce | Cine | Branch / PR | Stare |
|---|---|---|---|
| Oferta -10% cu captare de lead-uri și statistici | cloud | `feat/offer-discount`, #244 → `dev`, draft | `ci` verde, `e2e` roșu (secretul CI) |
| Cache fără parametrii străini din URL, `security.txt`, manifest, comutator de limbă | cloud | `branch/blissful-franklin-fej6af`, #236 → `dev`, draft | `ci` verde, `e2e` roșu (secretul CI). Păstrează comutatorul de limbă (decizia proprietarului, 2026-12-11) |
| Politica de confidențialitate Gate Runner | adry999 | `feat/gate-runner-privacy`, #235 → `dev` | `ci` verde, `e2e` roșu (secretul CI); ultima rulare 2026-11-30 |
| Fiabilitate: Turnstile obligatoriu în producție, `/api/health` semnalează cheile lipsă, răspuns ieftin la scanere și la variante `/_ipx` necerute, salvare sau email | local | `fix/reliability`, #247 → `dev`, draft | `ci` verde, `e2e` în curs (va pica pe secretul CI). Necomis din 2026-11-05, salvat și adus la zi cu `main` pe 2026-12-21; testele unitare atinse 48/48. **Nu intră până nu sunt setate variabilele Turnstile pe Hostinger** (altfel ambele formulare răspund 503) |
| Acest fișier și regula „cloud întâi” | cloud | `docs/status-board`, #243 → `main`, draft | `ci` verde, `e2e` roșu (secretul CI) |

Intrate pe `main` din 2026-12-11: #237, #239–#242, #245, #246. Toate cu `e2e` roșu (secretul CI),
deci `CI` pe `main` e roșu din 2026-12-11.

Curățenia din 2026-12-21: șterse `feat/oferta-10` (identic cu #244) și `fix/persistent-swr-cache` (#163,
commitul rămas era deja pe `main`); `dev` local adus la zi; arhivele din `assets/proiecte-portfolio/`
despachetate lângă ele.

## Needs local

Lucruri pe care sesiunea cloud nu le poate face: nu are acces la setările GitHub, la panourile
Cloudflare, Hostinger, Supabase, Resend și Gmail, nici la PC.

- **Secretul CI (blochează toate PR-urile):** în GitHub → Settings → Secrets and variables →
  Actions, `NUXT_PUBLIC_SUPABASE_ANON_KEY` primește cheia publică nouă (`sb_publishable_…`, aceeași
  ca în Hostinger). Confirmat în log-ul e2e de pe #235: `Legacy API keys are disabled`, deci
  `/api/projects` dă 500 și paginile cad. Apoi „Re-run failed jobs” pe PR-urile deschise și pe `main`.
- **Copertele de prezentare pe site (cheile Supabase noi):** cele 7 coperte 1600×900 din portofoliu
  (13.11) sunt deja pe R2 (`media.codepedia.md/<slug>/cover/<slug>-prezentare-coperta-1600x900.png`), dar
  rândurile din `projects` arată încă capturile vechi. `.env` local are cheile legacy, dezactivate (401).
  După ce `.env` primește `sb_publishable_…` și `sb_secret_…`, din `main`:
  `node --env-file=.env ../logs/covers-2026-12-21/set-covers.ts check` (salvează copertele vechi pentru
  revenire), apoi `… apply` (coperta + alt RO/EN din `imagini.md`, apoi golirea cache-ului pe ambele domenii).
  Alternativ, din admin: fișierele sunt în `logs/covers-2026-12-21/covers/<slug>/portfolio/prezentare/`.
  Apoi `… gallery`: galeriile cu imaginile de prezentare (captură + explicație, câte 4, deja pe R2 sub
  `<slug>/gallery/`) la aurelia-badiur, truckerhq, swisscars, englishminds, startica-site, startica-app;
  galeria veche se salvează în `old-gallery-<slug>.json`. Bloom rămâne cu cele 26 de capturi.
- **AS Factorum (acord confirmat de proprietar, 2026-12-21):** se publică `asfactorum-site-nou` (site-ul live
  de pe asfactorum.com); `asfactorum` (site-ul static, înlocuit) rămâne draft. Înainte: textul primește
  paginile pe tipuri de lucrare apărute după 21.10 (`/hale-metalice`, `/scari-metalice` etc.) și se verifică
  baza din Constanța, care nu mai apare pe homepage-ul live. Cere cheile Supabase noi sau admin-ul.
- **Release spre producție:** `production` n-a mai primit nimic din 2026-11-16 (98 de commituri în urma
  lui `main`), deci #230–#246 nu sunt publicate. După ce `main` e verde: PR `main` → `production`
  (`docs/DEPLOY_HOSTINGER.md`), redeploy pe rând pe cele două aplicații.
- **Cloudflare, zona `codepedia.md`:** Speed Brain pe Off (răspunde 503 la preîncărcările din
  `/_nuxt/`) și JavaScript Detections pe Off (scriptul injectat e blocat de CSP).
- **Cloudflare, zona `codepedia.studio`:** Web Analytics pe Off, sau adăugat în CSP (acum e blocat
  și nu colectează nimic).
- **Cloudflare, ambele zone:** Email Address Obfuscation pe Off (linkurile `mailto` devin
  `/cdn-cgi/l/email-protection`).
- **Hostinger, ambele aplicații:** variabilele Turnstile (`NUXT_PUBLIC_TURNSTILE_SITE_KEY`,
  `NUXT_TURNSTILE_SECRET_KEY`), apoi Redeploy și un test de formular. Blochează #247.
- **Supabase:** migrarea de la #232 (ștergerea solicitărilor după 12 luni) nu e aplicată în producție.
- **Gmail:** „Send mail as” pentru adresa de contact `.studio`, prin SMTP-ul Resend.
- **Resend:** revocarea cheii cu acces complet folosite la configurare.
- **Dependabot:** token-ul `gh` local primește 403 pe alerte, iar repo-ul n-are `.github/dependabot.yml`
  și nici pas de audit în CI. `npm audit` pe lock: 0 vulnerabilități pe `main` și `dev` (2026-12-21).
