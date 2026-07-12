# towardist.com

Static marketing site for **Towardist** (an AI goal partner, built by Claw Ventures LLC), served via GitHub Pages at [towardist.com](https://towardist.com).

Built 2026-07-12, mirroring the `clawv-dev/clawventures-site` precedent (hand-built HTML/CSS, no framework, no build step). Reskinned to Towardist's indigo brand palette with full light/dark theme support (`prefers-color-scheme`).

Closes three already-blocking gaps that were waiting on *a URL existing*:
- The signup screen's `https://towardist.com/privacy` link (app repo, `app/(auth)/signup.tsx`)
- The weekly recap email's `PRIVACY_URL` footer link (app repo, `supabase/functions/send-weekly-recap/recap-templates.ts`)
- Twilio A2P 10DLC registration's required privacy-policy URL

## Pages

| Path | File | Purpose |
|---|---|---|
| `/` | `index.html` | Hero, product story, feature list, who-it's-for, waitlist CTA |
| `/privacy` | `privacy/index.html` | Privacy Policy (directory-style path, no `.html` extension) |
| `/terms` | `terms/index.html` | Terms of Service (directory-style path) |

**Directory-style clean URLs:** `privacy/index.html` and `terms/index.html` (not flat `privacy.html`/`terms.html`) so `https://towardist.com/privacy` and `/terms` resolve reliably on GitHub Pages without depending on the extensionless-fallback behavior. This matches what the app repo already hardcodes.

**Legal content:** converted from the Obsidian vault drafts (`Towardist/02_Projects/Towardist_App/Legal/Privacy Policy DRAFT.md` and `Terms of Service DRAFT.md`), with placeholders filled in:
- Contact email: `support@towardist.com` (already canonical in-app per `DeleteAccountModal.tsx` / `settings/index.tsx`)
- Physical address: Claw Ventures LLC, 306 W Redwood St, Ste 201, Baltimore, MD 21201
- Effective date: July 12, 2026

Per Adam's decision, these are hosted **as-is** (not attorney-reviewed yet — that review happens later; publishing now unblocks A2P registration, CAN-SPAM compliance, and the signup link).

**Not built in v1** (deliberately, to avoid vaporware): no `/support` page (not requested for this pass — the app already treats `support@towardist.com` as the contact channel), no screenshots (copy-only v1), no blog, no SEO work beyond basic `<meta description>`/OG tags.

## Capability claims — sourcing

Every feature claim on `index.html` is sourced from a currently-shipped capability, not aspirational Product Vision language:

| Claim | Source |
|---|---|
| Domain-specific AI persona per goal | ADR-004, live |
| Artifact intake (text/PDF/image/audio) | ADR-003, live (audio via Groq Whisper) |
| Real-time in-session dialogue | ADR-009 Stage 2, live — `COACH_DIALOGUE_ENABLED = true` in `lib/feature-flags.ts` as of 2026-07-11 |
| Session cue → Start/Skip/Modify → outcome loop | ADR-002, live |
| Per-user learning loop | ADR-002 learning loop, live |
| Weekly recap email | live, on by default |

**Deliberately excluded** (verified NOT live as of 2026-07-12, despite being adjacent to dialogue):
- **Coach-generated checklists/documents mid-conversation** — the tool-use-mid-dialogue capability exists in code but ships dark: `COACH_DIALOGUE_TOOLS_ENABLED = false` in `lib/feature-flags.ts` (both the client flag and the server-side `COACH_DIALOGUE_TOOLS_ENABLED` env var must flip before this is real).
- **Session history / past-conversation transcripts** — CORRECTION (same day, later that session): this SHIPPED to the app's master on 2026-07-12 (per-goal session history + transcripts — the feature ADR-009 decision 7 had deferred "on its own merits" was built and merged hours after this copy was drafted). It is now a legitimate capability claim, excluded from v1 copy only by timing. Fine to add in a future copy pass.
- SMS nudges as available (code-complete, dispatch-disabled pending Twilio A2P), social-media DM channels (Phase 4, not built), any pricing/paywall (Phase 3 has no monetization yet).

## Setup

| Piece | Where |
|---|---|
| Domain registration + DNS | Porkbun |
| Email | Purelymail — MX already routes `@towardist.com` (including `waitlist@towardist.com`, used as the site's CTA address) |
| Hosting | GitHub Pages, deploying from `main` branch root |
| TLS | Auto-issued by GitHub (Let's Encrypt), once DNS resolves |
| Analytics | GoatCounter (site code `towardist`) — **Adam must create the account** at goatcounter.com (free) for the `data-goatcounter` script tag on every page to actually record anything; harmless no-op until then |

- `CNAME` pins the custom domain `towardist.com` — **don't delete it**.
- `.nojekyll` skips the Jekyll build.

## Deploy convention

Edit files, commit, push to `main`. GitHub Pages rebuilds automatically in about a minute.

**Cache-busting:** `style.css` and `script.js` are referenced with a `?v=N` query param (`style.css?v=1`, `script.js?v=1`) across every page. GitHub Pages/Fastly cache HTML and CSS/JS independently, so a CSS-only edit with no HTML change can serve stale CSS to returning visitors — **bump the version number on every page that references the changed asset whenever you touch `style.css` or `script.js`**, the same convention `clawventures-site` uses after it got bitten by exactly this mismatch once.

## DNS steps for Adam (at Porkbun)

Add these records to `towardist.com` at Porkbun. **Do not touch, remove, or modify any existing MX or TXT records** — Resend's sending domain (SPF/DKIM/DMARC) and Purelymail's mail routing already live on this domain (`noreply@towardist.com`, `nudges@towardist.com`, `waitlist@towardist.com` are real, working addresses today). Only **add** the records below:

| Type | Host | Answer |
|---|---|---|
| A | (apex / `@`) | 185.199.108.153 |
| A | (apex / `@`) | 185.199.109.153 |
| A | (apex / `@`) | 185.199.110.153 |
| A | (apex / `@`) | 185.199.111.153 |
| CNAME | `www` | `clawv-dev.github.io` |

⚠️ **Before adding anything**, check whether an apex A/ALIAS record already exists (e.g., a parking-page redirect) — if so, that one needs to be replaced, not left alongside the four above.

After DNS propagates (usually well under an hour), GitHub Pages auto-issues a Let's Encrypt cert for `towardist.com`. Until DNS is added, `https://towardist.com` will 404 / not resolve to this site — that's expected, not a bug.

Fuller domain/DNS precedent: `clawv-dev/clawventures-site`'s README and the Claw Ventures vault's `01_Notes/Domain & Website — clawventures.llc.md`.
