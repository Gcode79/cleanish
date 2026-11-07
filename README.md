# Cleanish — cleanish.pages.dev site source

The website for **Cleanish.tv**, an animated comedy channel about addiction and recovery. The channel's lead is Ray Mendez, 37, in active addiction; every short episode is a funny story from inside that life that ends on one true line — "funny until it isn't." This repository holds the channel's website: a single static page (plus its thanks page and assets) that introduces the cast, carries a resources shelf for people who are struggling, and offers the free Cleanish Quote Pack in exchange for an email signup.

> **Scope — what this site does:** presents the channel and its cast; offers the Quote Pack and captures signups; routes visitors who need help to the free services that pick up (988 Lifeline, SAMHSA, AA, NA, SMART Recovery, and others).
>
> **Scope — what this site does NOT do:** it does not play the episodes (they live on Instagram and YouTube), it does not take payments (the offer is free), it does not counsel or treat anyone ("Cleanish is a comedy, not counselors"), and it does not send email (see Fulfillment — the email leg is not live).

Status (as of 2026-11-06): LIVE. The channel's Season 1 — seven short pieces — is fully posted on Instagram, with a YouTube rollout under way (four public videos at this writing) and an eighth piece scheduled. Handles, exactly as assigned in the brand lexicon: Instagram **@cleanish.tv** · Threads **@cleanish.tv** · YouTube **Cleanish TV @cleanishtv** (https://www.youtube.com/@cleanishtv).

## The offer

- **The Cleanish Quote Pack, Vol. 1 — "Lines Worth Keeping."** A free, printable 10-page PDF (1,181,053 bytes) of the show's true lines, offered on the page in Ray's voice: "I'm Ray. This pack is free — where am I sending yours?"
- **Terms, as stated on the page itself:** "The deal, flat: your email gets the pack, and new volumes when they land. Nothing else goes on the list." One email address in exchange for the pack and future volumes; no other use.
- **Price:** $0. There are no plans, tiers, or paid products on this site — none, because the pack is a free audience magnet, not a product.
- **Source of truth for the offer:** the live page copy at https://cleanish.pages.dev and the pack file itself (`assets/pack.pdf`). If this README and the live page ever disagree, the live page governs.

## What the pipeline does — the visitor flow, end to end

1. **Land.** The visitor arrives at `index.html`: the pack offer and Ray's ask up top, cast introductions (Ray the Rationalizer, Sal the Ledger, T the Mirror), quote-card samples, the resources shelf, and a "find help near you" box that routes into the official meeting/treatment finders. Location handling is privacy-first by design: any location a visitor types or picks is used on their own device to build a link into those official systems — it is never sent to us, saved, or added to the form.
2. **Ask.** The signup form (our own Google Form, embedded in the page) asks for one thing: an email address. Submitting stores the response in the form's response list — **the form responses are the subscriber store; no separate list service exists.**
3. **Thanks state.** On submit, the page shows its thanks state in T's voice ("You did the thing. Most people just scroll past the thing. Here's your pack — new volumes land in your inbox as they come. — T") with the pack offered immediately.
4. **In-page download.** The visitor downloads `assets/pack.pdf` from the page. **This is the working delivery today.**
5. **Email leg — NOT LIVE.** The page's copy promises new volumes by email when they land, and a fulfillment email for the pack itself is designed but not operational: no sending service for Cleanish has been activated, so no fulfillment email is sent. Nothing in this repo or on the site sends mail.

## Architecture — the site's structure, and this repo's exact inventory

A static site: hand-written HTML with inline CSS and JavaScript in two pages, plus static assets. No framework, no build step, no server code, no database. The tree below is the complete inventory of this repository — every file, named, with its size; it matches the deployed release bundle byte-for-byte.

- `README.md` (this file) — project documentation.
- `index.html` (37,719 bytes) — the page: offer, cast, samples, resources shelf, near-you routing, signup form, thanks state.
- `thanks.html` (2,796 bytes) — the standalone thanks page.
- `assets/pack.pdf` (1,181,053 bytes) — The Cleanish Quote Pack, Vol. 1 (10 pages), the deliverable.
- `assets/ray.png` (924,022 bytes) — Ray Mendez's portrait; also the channel's canonical profile image.
- `assets/sal.png` (1,914,853 bytes) — Sal's portrait (the canonized live version).
- `assets/t.png` (1,168,577 bytes) — T's portrait, cropped from his locked model sheet.
- `assets/sample1.png` (1,004,426 bytes) · `assets/sample2.png` (967,137 bytes) · `assets/sample3.png` (986,256 bytes) — quote-card samples from the pack, shown on the page.
- `assets/bodega-meeting-motif.svg` (4,017 bytes) — the meeting motif artwork in the page design.

## Requirements

- To view: any web browser. The page is responsive (phone-first) and honors reduced-motion settings.
- To develop or preview: any static file server (see below). No runtime, package manager, or dependency install is involved — none, because there is no build.
- To deploy: access to the project's Cloudflare account (Pages project `cleanish`) — held by the operator; see Build and deployment.

## Local development

Serve the folder with any static server and open it in a browser, for example:

```
python3 -m http.server 8000
# then visit http://localhost:8000
```

What you see is what deploys: there is no compilation, bundling, or environment-specific code path. The signup form posts to the live Google Form, so a local preview submits real responses — treat test signups accordingly.

## Environment and secrets

This site has **no server environment and no secrets in the tree** — a sweep of the exact deployed files found no .env files, keys, tokens, credentials, or connection strings. What exists, by name and purpose only:

- **Google Form endpoint** — the signup capture (the project's own Google Form, embedded in index.html). Its identifier is a public value that ships in the served HTML to every visitor; it is named here by purpose, not reproduced.
- **Umami analytics site identifier** — page-view analytics; likewise a public identifier embedded in the page, named by purpose only.
- **Cloudflare Pages project configuration** (project name `cleanish`) — hosting; account credentials are the operator's and live in the secure vault, never in this repo.
- **Sending credentials — none.** No email service is connected to this site (see Fulfillment).

## Fulfillment

- **In-page delivery — LIVE.** The pack is delivered by the download on the page at the thanks state. This path was verified end to end on 2026-11-01: a real test signup was submitted through the live page and confirmed in the form's responses.
- **Email copy — PROPOSAL, NOT LIVE.** A short fulfillment email (the pack link, in the magnet's established sign-offs — Ray's voice on the ask, T's "— T" on delivery) is fully designed and specced, including its reliability rules (durable request records, duplicate handling, delivery evidence). It does not run: the delivery-service decision is the operator's, new sending stays blocked until that service's plan and billing evidence is on record, and the design must pass an actual-inbox-receipt test before it may be called operational. No reader has ever been emailed by this system.
- **Money path — none.** The site takes no payments and holds no payment credentials, because the offer is free.

## Validation and known launch requirements

Standing facts and open gates, stated honestly:

- **Funnel: verified.** The signup path (page → form → response store → in-page download) is proven by the 2026-11-01 end-to-end test; the first real (non-test) signup arrived 2026-10-27.
- **Email fulfillment: not operational** — gated on the operator's delivery-service decision, the billing-evidence check, and the inbox-receipt test named under Fulfillment.
- **The name is a display name.** "Cleanish.tv" is the channel's display lockup, not a purchased domain; the site lives on cleanish.pages.dev by decision, and the separate wellness business at cleanish.com is unrelated — never link to it.
- **A stray Cloudflare Worker named `cleanish`** exists at a rejected address from early setup. It serves nothing linked from this site; its removal is an operator decision that has not been taken. The site itself is Pages-only.

## Build and deployment

- **Build:** none — the deployable is the file set itself, packaged as a release bundle (zip) with a recorded hash.
- **Route:** Cloudflare Pages, project `cleanish`, Pages deploys only (never a Worker, never a custom domain at this time). Deploys follow the upload-compare-flip SOP: recon the live state → build from the locked source → upload without deploying → read back and compare against live → flip → verify at the edge and in a real browser.
- **Source of truth:** the live site is the truth for what is currently served. This repository mirrors the deployed bundle byte-for-byte — the initial commit is the v4.4 release bundle exactly as deployed on 2026-11-02 — and receives a follow-up commit whenever a new version deploys.

## Security and operational notes

- No secrets, subscriber data, or response data in this repo — the form's responses live in the operator's Google account, and credentials live in the secure vault.
- The page collects exactly one personal datum (an email address, via the form) and explains its use on the form itself. The near-you feature never transmits or stores visitor location (see the visitor flow).
- The resources shelf lists free, public help services with no affiliate or sponsored entries.
- Changes to the live site ship only as versioned release bundles under the deploy SOP above; this repo's commits are the audit trail of what was deployed, not the deploy mechanism itself.

## What is NOT here, and where it lives

- **Episode videos, generation pulls, render and finishing trees, scripts, SOPs, and channel operations records** — the channel's production workspace (local storage on the operator's machine), not in this or any repository.
- **The subscriber list** — the Google Form's responses (operator's Google account), never exported into this repo.
- **The fulfillment design package** (spec, previews, acceptance tests) — filed with the channel's goal records in the production workspace.
- **Credentials of any kind** — the operator's secure vault.

## Further reading

In the production workspace (named documents, by title): the Cleanish production SOP (cleanish-sop), the channel finishing standard, the platform SOP for Cleanish surfaces, and the magnet-fulfillment spec package (spec v2 + v3 addendum, reused-code review, acceptance tests). The brand lexicon register governs every name and handle used here.
