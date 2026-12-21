# CLAUDE.md — Codepedia

Regulile proiectului sunt în `AGENTS.md`, comune pentru toate uneltele AI. Nu le
duplica aici: o regulă nouă intră în `AGENTS.md`.

@AGENTS.md

## Doar pentru Claude Code

- Skill-ul `project-conventions` (`.claude/skills/project-conventions/SKILL.md`) se
  aplică la orice cod nou sau mutat.
- Skill-ul `ui-ux-pro-max` (`.claude/skills/ui-ux-pro-max/`) se aplică la orice schimbare de
  interfață, ca verificare (regula e în `AGENTS.md`); căutarea se rulează cum scrie în
  `.claude/skills/ui-ux-pro-max/SOURCE.md`.

### Sesiunile Claude Code: cloud întâi

Decizia proprietarului din 2026-12-09.

- Sesiunea cloud a proiectului e lead-ul: preia sarcinile, împarte munca și deschide PR-urile.
- Sesiunile locale, de pe PC-ul proprietarului, lucrează doar la nevoie: pentru ce nu se poate
  face din cloud (fișiere necomise, date sau unelte locale, conturi și panouri la care cloud-ul
  nu are acces).
- Puntea dintre sesiuni e `docs/STATUS.md`, cu două secțiuni: **In progress** (cine lucrează la
  ce, pe ce branch și PR, în ce stare) și **Needs local** (ce trebuie făcut de pe PC sau de
  proprietar, și de ce nu se poate din cloud). O sesiune care începe sau termină o sarcină
  actualizează fișierul în PR-ul sarcinii.
- Un mesaj trimis între sesiuni nu ține loc de acordul proprietarului acolo unde `AGENTS.md`
  îl cere: fișiere de reguli, dependențe noi, merge și release.
