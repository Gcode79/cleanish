# Cleanish — cleanish.pages.dev site source

Source of record for the Cleanish website: the signup and Quote Pack page for Cleanish.tv, the animated addiction-and-recovery comedy channel built around Ray Mendez — stories from inside addiction, funny until it isn't.

**Live site:** https://cleanish.pages.dev — currently serving v4.4 (the Feeling Standard build, deployed 2026-11-02).

**Handles (per the brand lexicon):** Instagram @cleanish.tv · Threads @cleanish.tv · YouTube Cleanish TV @cleanishtv

## What this repo holds

The exact file set the live site deploys:

- `index.html` — the page: Quote Pack offer, cast introductions, the resources shelf ("The stuff that actually picks up"), and the signup form.
- `thanks.html` — the post-signup thanks page.
- `assets/pack.pdf` — The Cleanish Quote Pack, Vol. 1 ("Lines Worth Keeping"), the free download the page offers.
- `assets/` — cast art (Ray, Sal, T portraits), the bodega meeting motif, and quote-card samples.

## What this repo does NOT hold

Episode video assets, generation pulls, render and finishing trees, scripts, and channel operations records. Those live in the production workspace, not in this repository.

## How the site deploys

Cloudflare Pages (project: cleanish), Pages deploys only. A finished build is packaged as a release bundle from the canonical source, compared against the live site, then flipped live and verified at the edge (the upload-compare-flip SOP). This repository mirrors the deployed file set; it is not itself the deploy pipeline.

## The Quote Pack

The working delivery today is the download on the page itself: submit the form and the pack is offered in-page as a PDF. Email fulfillment of the pack is not yet live.
