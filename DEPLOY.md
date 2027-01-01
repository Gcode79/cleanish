# Deploying cleanish.pages.dev

Cloudflare Pages project `cleanish`, Pages-only (no Worker, no custom domain). There is no build step; deployments upload the exact 24-file bundle described in `README.md` and hashed in `release-manifest.json`.

## Prerequisites

- Node.js 18+ and npm (`npm install` installs dev-only test/staging tools; none are deployed).
- Cloudflare access to the `cleanish` Pages project, plus `wrangler` (or dashboard Direct Upload access).
- A working `curl` and `sha256sum` (or `shasum -a 256`).

## Release procedure: recon → stage → upload → compare → flip → verify

1. **Recon the live state.**
   ```
   curl -sSI https://cleanish.pages.dev/ | head -20
   curl -sS https://cleanish.pages.dev/ -o /tmp/live-index.html
   sha256sum /tmp/live-index.html
   ```
   Record the current live hash and the deployed asset list so you can compare after the flip.

2. **Check the tree and tests.**
   ```
   npm test
   npm run manifest:check
   npm audit
   ```
   All must pass. If a deployable file changed, regenerate the manifest and commit it with the code: `npm run manifest`.

3. **Stage the exact bundle.**
   ```
   npm run stage
   ```
   `dist/` now contains only the 24 deployable files from `scripts/deployables.js`. Never upload the repo root (it contains `node_modules/`, tests, scripts, and docs that are not part of the site).

4. **Upload without deploying (preview deployment).**
   ```
   npx wrangler pages deploy dist --project-name=cleanish --branch="qa-$(date +%Y%m%d%H%M%S)"
   ```
   Use a non-`main` branch name so this is a preview deployment, **not** a production flip — uploading to `--branch=main` deploys to production immediately. Wrangler prints the preview URL. (Dashboard equivalent: Pages → `cleanish` → Deployments → Create a new deployment → upload the `dist/` folder without promoting it to production.)

5. **Read back and compare.**
   ```
   curl -sS <preview-url>/ -o /tmp/preview-index.html
   diff -u /tmp/live-index.html /tmp/preview-index.html
   ```
   For each file in `release-manifest.json`, compare `sha256sum dist/<file>` against the live edge response. Confirm `_headers` is applied on the preview (`curl -sSI <preview-url>/ | grep -i content-security-policy`) and that `assets/site.js`, `assets/pack.pdf`, WebP/PNG images, and favicons all return 200.

6. **Flip production.**
   In Cloudflare Pages → `cleanish` → Deployments, promote this upload to production (or re-run the deploy without a preview branch per your account's standard flow).

7. **Verify at the edge and in a real browser.**
   - `curl -sSI https://cleanish.pages.dev/` shows the CSP, HSTS, and `200`.
   - Open `https://cleanish.pages.dev/` on a phone and a desktop: hero CTAs, pop-out dialog (open, Esc, close, Tab trap), in-page form, `thanks.html`, `robots.txt`, `sitemap.xml`.
   - Submit one real test signup through the pop-out form, confirm the response appears in the Google Form's response list, and confirm the PDF downloads. **This sends a real response — delete the test row afterward.**

## Local preview without touching real signups

```
npm run stage
python3 -m http.server 8000 --directory dist
```
Both forms point at the live Google Form by default. To use a separate test form, set `window.CLEANISH_FORM_ACTION = 'https://docs.google.com/forms/d/e/<test-form-id>/formResponse'` in devtools before reloading; `assets/site.js` applies it to both forms at startup.

## Changing assets or the form endpoint

- **Images:** edit the source PNG in `assets/`, then run `npm run generate:webp` to regenerate the WebP variants referenced by `<picture>` in `index.html`.
- **Form endpoint:** change the single `<meta name="cleanish-form-endpoint">` value in `index.html` and update the operator's form response store; both forms read from that meta tag.
- **Any deployable file:** run `npm run manifest`, `npm test`, then follow the release procedure above.
