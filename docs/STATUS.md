# STATUS — Codepedia

Puntea dintre sesiunile Claude Code (regula „cloud întâi” din `CLAUDE.md`). Lead-ul e sesiunea
cloud; sesiunile locale lucrează doar la nevoie. O sesiune care începe sau termină o sarcină
actualizează acest fișier în PR-ul sarcinii.

Actualizat: 2026-12-11.

## In progress

| Ce | Cine | Branch / PR | Stare |
|---|---|---|---|
| Lotul din `dev` spre `main` (#226–#238) | local | `release/dev-to-main`, #239 → `main` | `ci` verde, `e2e` roșu (secretul CI, mai jos) |
| Worktree-urile doar în `wt/<sarcina>` (skill `project-conventions`) | local | `docs/worktree-layout`, #237 → `main` | `ci` verde, `e2e` roșu (secretul CI) |
| Alertele Dependabot | local | — | în lucru; pe `dev` rămân `cross-spawn` (critical), `tar`, `ws` (din cauza lui apar `@nuxt/content` și `socket.io-client`), `vue-i18n` și `@intlify/*`, `minimatch`, `terser` |
| Cache fără parametrii străini din URL, `security.txt`, manifest, comutator de limbă | cloud | `branch/blissful-franklin-fej6af`, #236 → `dev`, draft | `ci` verde, `e2e` roșu (secretul CI). Păstrează comutatorul de limbă (decizia proprietarului, 2026-12-11) |
| `/en` de pe `.md` face 301 spre `.studio`; cookie-ul nu mai decide acasă pe domeniile oficiale | local | `fix/locale-switch-domains`, #241 → `dev` | `ci` verde, `e2e` roșu (secretul CI). De scos comutatorul de limbă, care rămâne în #236 |
| Dovezi în hero (clienți, preț) | local | `feat/home-proof`, #240 → `dev` | `ci` verde, `e2e` roșu (secretul CI) |
| Lotul din auditul de design | local | `fix/design-audit-batch`, #242 → `dev` | CI în curs |
| Politica de confidențialitate Gate Runner | adry999 | `feat/gate-runner-privacy`, #235 → `dev` | `ci` verde, `e2e` roșu (secretul CI) |
| Acest fișier și regula „cloud întâi” | cloud | `docs/status-board` → `main` | PR deschis |

## Needs local

Lucruri pe care sesiunea cloud nu le poate face: nu are acces la setările GitHub, la panourile
Cloudflare, Hostinger, Supabase, Resend și Gmail, nici la PC.

- **Secretul CI (blochează toate PR-urile):** în GitHub → Settings → Secrets and variables →
  Actions, `NUXT_PUBLIC_SUPABASE_ANON_KEY` primește cheia publică nouă (`sb_publishable_…`, aceeași
  ca în Hostinger). Cheia legacy din el e dezactivată în Supabase, deci `e2e` pică pe orice PR. Apoi
  „Re-run failed jobs” pe PR-urile deschise.
- **Cloudflare, zona `codepedia.md`:** Speed Brain pe Off (răspunde 503 la preîncărcările din
  `/_nuxt/`) și JavaScript Detections pe Off (scriptul injectat e blocat de CSP).
- **Cloudflare, zona `codepedia.studio`:** Web Analytics pe Off, sau adăugat în CSP (acum e blocat
  și nu colectează nimic).
- **Cloudflare, ambele zone:** Email Address Obfuscation pe Off (linkurile `mailto` devin
  `/cdn-cgi/l/email-protection`).
- **Hostinger, ambele aplicații:** variabilele Turnstile, apoi Redeploy și un test de formular.
- **Supabase:** migrarea de la #232 (ștergerea solicitărilor după 12 luni) nu e aplicată în producție.
- **Gmail:** „Send mail as” pentru adresa de contact `.studio`, prin SMTP-ul Resend.
- **Resend:** revocarea cheii cu acces complet folosite la configurare.
- **Worktree-ul local `wt/reliability`:** 8 fișiere necomise de 5 săptămâni; decizia e a proprietarului.
