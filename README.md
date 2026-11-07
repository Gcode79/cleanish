# Cleanish — cleanish.pages.dev site source

## 1. What this project is

Cleanish (Cleanish.tv) is an animated comedy channel about addiction and recovery. Its lead is Ray Mendez, 37, in active addiction; every short episode is a funny story from inside that life that ends on one true line — "funny until it isn't." The joke is always the situation Ray talks himself into, never the program and never the people in recovery.

It is for people in and around recovery — and the people who love them — who want recognition and a laugh instead of a lecture. A resources shelf on the site points anyone who is struggling to the free services that actually pick up (988 Lifeline, SAMHSA, AA, NA, SMART Recovery, and others).

Status (as of 2026-11-06): LIVE. Season 1 — seven short pieces — is fully posted on Instagram, with a YouTube rollout under way (four public videos at this writing) and an eighth piece scheduled. The website is the channel's front door: it introduces the cast and offers the free Cleanish Quote Pack in exchange for an email signup.

## 2. Live surfaces

- Website: https://cleanish.pages.dev — serving v4.4 (the Feeling Standard build, deployed 2026-11-02)
- Instagram: @cleanish.tv
- Threads: @cleanish.tv
- YouTube: Cleanish TV, @cleanishtv — https://www.youtube.com/@cleanishtv

Handles are written exactly as assigned in the project's brand lexicon.

## 3. What this repo contains

The exact file set the live site deploys — every item in the tree, named:

- `README.md` — this document.
- `index.html` (37,719 bytes) — the page itself: the Quote Pack offer, cast introductions (Ray, Sal, T), the resources shelf, the "find help near you" routing, and the signup form.
- `thanks.html` (2,796 bytes) — the thanks page a visitor lands on after signing up.
- `assets/pack.pdf` (1,181,053 bytes) — The Cleanish Quote Pack, Vol. 1, "Lines Worth Keeping": the free 10-page printable download the page offers.
- `assets/ray.png` (924,022 bytes) — Ray Mendez's portrait, the channel's canonical profile image.
- `assets/sal.png` (1,914,853 bytes) — Sal's portrait, the canonized live version.
- `assets/t.png` (1,168,577 bytes) — T's portrait, cropped from his locked model sheet.
- `assets/sample1.png` (1,004,426 bytes), `assets/sample2.png` (967,137 bytes), `assets/sample3.png` (986,256 bytes) — quote-card samples from the pack, shown on the page.
- `assets/bodega-meeting-motif.svg` (4,017 bytes) — the meeting motif artwork used in the page design.

## 4. What is NOT here, and where it lives

- Episode videos, generation pulls, render and finishing trees, scripts, and channel operations records — they live in the channel's production workspace (local storage), not in this or any repository.
- The signup list — form responses are stored in the project's own Google Form, owned by the operator. No subscriber data is in this repo.
- Email fulfillment — not yet live. The working delivery of the Quote Pack is the in-page download on the site itself; the fulfillment design records live with the channel's operations files, not here.
- Credentials and keys of any kind — held in the operator's secure vault, never in this repository. (The page's public form and analytics identifiers ship in the served HTML by design; they are not secrets.)

## 5. How it runs

- Stack: a static site — hand-written HTML with inline CSS and JavaScript. No build step, no framework, no dependencies to install.
- Hosting and deploy route: Cloudflare Pages (project name: cleanish), Pages deploys only. A finished build is packaged as a release bundle from the canonical source, compared against the live site, flipped live, and verified at the edge (the upload-compare-flip SOP).
- Source of truth: the live site is the truth for what is currently served. This repository mirrors the deployed release bundle byte-for-byte — the initial commit is the v4.4 bundle exactly as deployed — and is updated by follow-up commits whenever a new version deploys.
