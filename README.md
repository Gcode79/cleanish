# Cleanish — cleanish.pages.dev site source

The website for **Cleanish.tv**, an animated comedy channel about addiction and recovery. The channel's lead is Ray Mendez, 37, in active addiction; every short episode is a funny story from inside that life that ends on one true line — "funny until it isn't." This repository holds the channel's website: a single static page (plus its standalone thanks page, assets, and repo-only test/deploy tooling) that introduces the cast, carries a resources shelf for people who are struggling, and offers the free Cleanish Quote Pack in exchange for an email signup.

> **Scope — what this site does:** presents the channel and its cast; offers the Quote Pack and captures signups; routes visitors who need help to the free services that pick up (988 Lifeline, SAMHSA, AA, NA, SMART Recovery, and others).
>
> **Scope — what this site does NOT do:** it does not play the episodes (they live on Instagram and YouTube), it does not take payments (the offer is free), it does not counsel or treat anyone ("Cleanish is a comedy, not counselors"), and it does not send email (see Fulfillment — no fulfillment email exists or is promised on the page).

Status (as of 2026-12-31): LIVE. At the 2026-11-06 status check, Season 1 — seven short pieces — was fully posted on Instagram, with a YouTube rollout under way (four public videos at that writing) and an eighth piece scheduled. Handles, exactly as assigned in the brand lexicon: Instagram **@cleanish.tv** · Threads **@cleanish.tv** · YouTube **Cleanish TV @cleanishtv** (https://www.youtube.com/@cleanishtv).

## The offer

- **The Cleanish Quote Pack, Vol. 1 — "Lines Worth Keeping."** A free, printable 10-page PDF (1,181,053 bytes) of the show's true lines, offered on the page in Ray's voice: "I'm Ray. This pack is free — leave your email and take it right here:"
- **Terms, as stated on the page itself:** "The deal, flat: your email joins the Cleanish list, the pack downloads right here, and nothing else goes on the list. — Sal" One email address in exchange for the pack; no other use. The page makes no promise of future emails.
- **Price:** $0. There are no plans, tiers, or paid products on this site — none, because the pack is a free audience magnet, not a product.
- **Source of truth for the offer:** the live page copy at https://cleanish.pages.dev and the pack file itself (`assets/pack.pdf`). If this README and the live page ever disagree, the live page governs.

## What the pipeline does — the visitor flow, end to end

1. **Land.** The visitor arrives at `index.html`: the pack offer and Ray's ask up top, cast introductions (Ray the Rationalizer, Sal the Ledger, T the Mirror), quote-card samples, the resources shelf, and a "find help near you" box that routes into the official meeting/treatment finders. Location handling is privacy-first by design: a typed location is used on their own device to build one link into SMART Recovery's official meeting search — it is never sent to us, saved, or added to either signup form. The other finder links open without it.
2. **Ask.** Two signup forms — the in-page form (`#signup`) and the pop-out dialog form (`#signup-pop`) — ask for one thing: an email address. Both POST to the same Google Form via a hidden iframe, using the single endpoint declared in the `<meta name="cleanish-form-endpoint">` tag. Submitting stores the response in the form's response list — **the form responses are the subscriber store; no separate list service exists.** Validated client-side with native `type=email` plus a dotted-domain check; a 10-second timeout restores the form and offers the direct PDF download if the iframe does not load.
3. **Thanks state.** On iframe load, the page shows its thanks state in T's voice ("You did the thing. Most people just scroll past the thing. Here's your pack — download it below. — T") with the pack offered immediately, plus a link to `thanks.html` as a standalone fallback.
4. **In-page download.** The visitor downloads `assets/pack.pdf` from the page. **This is the working delivery today.**
5. **Email leg — NOT LIVE.** No sending service for Cleanish has been activated, no fulfillment email is sent, and the page copy no longer promises one. Nothing in this repo or on the site sends mail.

## Architecture — the site's structure, and this repo's exact inventory

A static site: hand-written HTML with inline CSS, one external JavaScript file (`assets/site.js`), plus static assets. No framework, no build step, no server code, no database. The 24 files below are the **complete deployable bundle** — every file with its exact size — and match `release-manifest.json` (SHA-256 hashes) byte-for-byte:

- `index.html` (37,597 bytes) — the page: offer, cast, samples, resources shelf, near-you routing, both signup forms, thanks state.
- `thanks.html` (4,336 bytes) — the standalone thanks page used as a fallback link from both thanks states.
- `assets/site.js` (7,199 bytes) — shared form validation/submission, location routing, modal behavior, scroll reveals.
- `_headers` (587 bytes) — Cloudflare Pages security headers and CSP.
- `robots.txt` (72 bytes) · `sitemap.xml` (403 bytes) — crawler and sitemap metadata.
- `favicon.ico` (8,650 bytes) · `favicon-32.png` (2,574 bytes) · `favicon-192.png` (51,174 bytes) · `apple-touch-icon.png` (46,186 bytes) — icon set.
- `assets/pack.pdf` (1,181,053 bytes) — The Cleanish Quote Pack, Vol. 1 (10 pages), the deliverable.
- `assets/ray.png` (924,022 bytes) — Ray Mendez's portrait; also the channel's canonical profile image.
- `assets/sal.png` (1,914,853 bytes) — Sal's portrait (the canonized live version).
- `assets/t.png` (1,168,577 bytes) — T's portrait, cropped from his locked model sheet.
- `assets/sample1.png` (1,004,426 bytes) · `assets/sample2.png` (967,137 bytes) · `assets/sample3.png` (986,256 bytes) — quote-card samples from the pack, shown on the page.
- `assets/ray.webp` (59,742 bytes) · `assets/sal.webp` (25,366 bytes) · `assets/t.webp` (11,928 bytes) · `assets/sample1.webp` (29,996 bytes) · `assets/sample2.webp` (17,774 bytes) · `assets/sample3.webp` (22,614 bytes) — responsive WebP variants served via `<picture>`; PNGs remain as fallbacks and canonical assets.
- `assets/bodega-meeting-motif.svg` (4,017 bytes) — the meeting motif artwork in the page design.

**Repo-only tooling (not deployed):** `README.md`, `DEPLOY.md`, `package.json`, `package-lock.json`, `release-manifest.json`, `.gitignore`, `scripts/` (manifest, staging, WebP generation), and `tests/` (automated smoke suite). Only the 24 files above — staged into `dist/` by `npm run stage` — are uploaded to Cloudflare Pages.

## Requirements

- To view: any web browser. The page is responsive (phone-first) and honors reduced-motion settings.
- To develop, test, or stage: Node.js 18+ and npm for the dev-only test/staging scripts (`npm test`, `npm run stage`). No runtime or dependencies are deployed with the site.
- To deploy: access to the project's Cloudflare account (Pages project `cleanish`) — held by the operator; see `DEPLOY.md`.

## Local development

Serve the staged bundle with any static server and open it in a browser:

```
npm test                 # HTML/JS/inventory/CSP smoke suite
npm run stage            # copy the 24 deployable files into dist/
python3 -m http.server 8000 --directory dist
# then visit http://localhost:8000
```

What you see in `dist/` is what deploys: there is no compilation, bundling, or environment-specific code path. The forms post to the live Google Form, so a local preview submits **real responses** — treat test signups accordingly. To use a test form instead, set `window.CLEANISH_FORM_ACTION = 'https://docs.google.com/forms/d/e/<test-form-id>/formResponse'` before reloading (e.g. via devtools snippet); both forms pick up that override at startup.

To regenerate WebP variants after changing a source PNG: `npm run generate:webp` (requires `sharp`, installed by `npm install`).

## Environment and secrets

This site has **no server environment and no secrets in the tree** — a sweep of the exact deployed files found no .env files, keys, tokens, credentials, or connection strings. What exists, by name and purpose only:

- **Google Form endpoint** — the signup capture, declared once in the `<meta name="cleanish-form-endpoint">` tag in `index.html` and read by `assets/site.js`. Its identifier is a public value shipped in the served HTML to every visitor; it is named here by purpose, not reproduced.
- **Umami analytics script** — `https://umami-jet-alpha.vercel.app/script.js` with a public site ID in `index.html`, allowlisted by CSP in `_headers`. Disclosed in the footer. The operator should verify ownership/control of this third-party host before adding an SRI hash pin.
- **Cloudflare Pages project configuration** (project name `cleanish`) — hosting; account credentials are the operator's and live in the secure vault, never in this repo.
- **Sending credentials — none.** No email service is connected to this site (see Fulfillment).

## Fulfillment

- **In-page delivery — LIVE.** The pack is delivered by the download on the page at the thanks state (and on `thanks.html`). This path was verified end to end on 2026-11-01: a real test signup was submitted through the live page and confirmed in the form's responses.
- **Email leg — NOT LIVE.** No fulfillment email is designed to run or sent; the page makes no inbox promise. If the operator later decides to implement email delivery, both forms' copy, both thanks states, and this README must be updated together with the sending service.
- **Money path — none.** The site takes no payments and holds no payment credentials, because the offer is free.

## Validation and known launch requirements

Standing facts and open gates, stated honestly:

- **Funnel: verified.** The signup path (page → form → response store → in-page download) was proven by the 2026-11-01 end-to-end test; the first real (non-test) signup arrived 2026-10-27. The automated suite (`npm test`) guards both forms' validation, success/failure states, timeout fallback, modal behavior, location routing, assets, and README/manifest consistency.
- **Hidden-iframe success signal: weak by design.** Google Forms' `/formResponse` POST into a hidden iframe cannot be read cross-origin, so iframe `load` is treated as success even on a Google error page; the 10-second timeout and direct PDF fallback keep visitors from being stranded, but true delivery confirmation requires a verifiable backend (e.g. a Google Apps Script endpoint returning a CORS-readable JSON result) before any email fulfillment is added.
- **Analytics ownership check: open.** `umami-jet-alpha.vercel.app` is allowlisted in `_headers`; verify who controls it before adding an SRI hash.
- **The name is a display name.** "Cleanish.tv" is the channel's display lockup, not a purchased domain; the site lives on cleanish.pages.dev by decision, and the separate wellness business at cleanish.com is unrelated — never link to it.
- **A stray Cloudflare Worker named `cleanish`** exists at a rejected address from early setup. It serves nothing linked from this site; its removal is an operator decision that has not been taken. The site itself is Pages-only.

## Build and deployment

- **Build:** none — no compilation or bundling. `npm run stage` copies the exact deployable file set into `dist/`; `npm run manifest` records SHA-256 hashes in `release-manifest.json`, and `npm run manifest:check` verifies the tree has not drifted.
- **Route:** Cloudflare Pages, project `cleanish`, Pages deploys only (never a Worker, never a custom domain at this time). Deploys follow the upload-compare-flip SOP documented in `DEPLOY.md`: recon the live state → stage from the locked source → upload without deploying → read back and compare against live → flip → verify at the edge and in a real browser.
- **Source of truth:** the live site is the truth for what is currently served. This repository's deployable files mirror the deployed bundle byte-for-byte as recorded in `release-manifest.json`; commits are the audit trail of what was deployed, not the deploy mechanism itself.

## Security and operational notes

- No secrets, subscriber data, or response data in this repo — the form's responses live in the operator's Google account, and credentials live in the secure vault.
- The page collects exactly one personal datum (an email address, via either of the two identical forms) and explains its use on the form itself. The near-you box builds a `prefill_location` query parameter only in the SMART Recovery link when tapped; it never transmits location to the operator, never saves it, and never adds it to a signup form. Other external links carry no location.
- `_headers` enforces HSTS, `nosniff`, a strict referrer policy, a permissions policy, and a CSP with no inline scripts (`script-src 'self' https://umami-jet-alpha.vercel.app`). Anonymous page-view analytics are disclosed in the footer.
- The resources shelf lists free, public help services with no affiliate or sponsored entries.
- Changes to the live site ship only as versioned release bundles under the deploy SOP in `DEPLOY.md`; this repo's commits are the audit trail of what was deployed, not the deploy mechanism itself.

## What is NOT here, and where it lives

- **Episode videos, generation pulls, render and finishing trees, scripts, SOPs, and channel operations records** — the channel's production workspace (local storage on the operator's machine), not in this or any repository. The deploy SOP for this site is in `DEPLOY.md`.
- **The subscriber list** — the Google Form's responses (operator's Google account), never exported into this repo.
- **The fulfillment design package** (spec, previews, acceptance tests) — filed with the channel's goal records in the production workspace; not operational.
- **Credentials of any kind** — the operator's secure vault.

## Further reading

In the production workspace (named documents, by title): the Cleanish production SOP (cleanish-sop), the channel finishing standard, the platform SOP for Cleanish surfaces, and the brand lexicon register that governs every name and handle used here.
