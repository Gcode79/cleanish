'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const { DEPLOYABLES } = require('../scripts/deployables');

const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

function loadPage() {
  const html = read('index.html');
  const js = read('assets/site.js');
  const dom = new JSDOM(html, { url: 'https://cleanish.pages.dev/', runScripts: 'outside-only', pretendToBeVisual: true });
  const { window } = dom;
  const submitted = [];
  window.HTMLFormElement.prototype.submit = function () { submitted.push(this.id); };

  window.requestAnimationFrame = fn => { fn(0); return 1; };
  let nextId = 1;
  const timers = new Map();
  window.setTimeout = (fn, delay) => { const id = nextId++; timers.set(id, { fn, delay }); return id; };
  window.clearTimeout = id => timers.delete(id);
  const runTimers = delay => {
    for (const [id, entry] of [...timers]) {
      if (delay === undefined || entry.delay === delay) { timers.delete(id); entry.fn(); }
    }
  };

  window.eval(js);
  return { dom, window, document: window.document, submitted, timers, runTimers };
}

function submitForm(window, form) {
  form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
}

test('HTML structure: unique IDs, single form endpoint, no unfulfilled email promises', () => {
  for (const file of ['index.html', 'thanks.html']) {
    const html = read(file);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, `${file} has duplicate IDs`);
    assert.doesNotMatch(html, /new volumes (when they land|land in your inbox)/i, `${file} promises emails that are not sent`);
  }
  const html = read('index.html');
  assert.equal((html.match(/name="cleanish-form-endpoint"/g) || []).length, 1);
  assert.equal((html.match(/action="https:\/\/docs\.google\.com/g) || []).length, 0, 'endpoint should be centralized in the meta tag');
  for (const id of ['signup', 'signup-pop']) assert.match(html, new RegExp(`id="${id}"`));
  for (const id of ['err', 'err-pop']) {
    assert.match(html, new RegExp(`id="${id}" class="form-err" hidden`));
    assert.match(html, new RegExp(`<span class="err-msg">.*</span>.*assets/pack\\.pdf`));
  }
  assert.match(html, /aria-expanded="false" aria-controls="packCard"/);
  assert.equal((html.match(/<script>\n/g) || []).length, 0, 'inline scripts would violate the strict CSP');
});

test('README inventory and release manifest match the actual files', () => {
  const readme = read('README.md');
  const inventory = readme.split('## Architecture')[1].split('## Requirements')[0];
  for (const rel of DEPLOYABLES.filter(f => !f.endsWith('.webp'))) {
    assert.ok(inventory.includes(`\`${rel}\``), `README inventory missing ${rel}`);
  }
  const indexSize = fs.statSync(path.join(root, 'index.html')).size;
  assert.ok(inventory.includes(`index.html\` (${indexSize.toLocaleString('en-US')} bytes)`), 'README index.html size is stale');

  const manifest = JSON.parse(read('release-manifest.json'));
  assert.deepEqual(Object.keys(manifest.files).sort(), [...DEPLOYABLES].sort());
  const csp = (read('_headers').match(/Content-Security-Policy:[^\n]*/) || [])[0];
  const scriptSrc = (csp.match(/script-src [^;]+/) || [''])[0];
  assert.equal(scriptSrc.includes("'unsafe-inline'"), false, 'script-src must not allow inline scripts');
});

test('both signup forms validate email, submit once, and show success only on iframe load', () => {
  const { window, document, submitted, runTimers } = loadPage();
  const cases = [
    { form: 'signup', input: 'email', err: 'err', btn: 'go', sink: 'gf_sink', done: 'done' },
    { form: 'signup-pop', input: 'email-pop', err: 'err-pop', btn: 'go-pop', sink: 'gf_sink_pop', done: 'done-pop' }
  ];
  for (const c of cases) {
    const form = document.getElementById(c.form);
    const input = document.getElementById(c.input);
    const err = document.getElementById(c.err);
    const btn = document.getElementById(c.btn);
    const sink = document.getElementById(c.sink);
    const done = document.getElementById(c.done);
    assert.equal(form.action, 'https://docs.google.com/forms/d/e/1FAIpQLScHPDtfuyHvwHUYwn_pi76KEoI10xObUMup1r9cuWk-p68XKA/formResponse');

    const before = submitted.length;
    // Blank and malformed emails must never reach the form endpoint.
    for (const bad of ['', '   ', 'not-an-email', 'a@b', 'a b@example.com']) {
      input.value = bad;
      submitForm(window, form);
      assert.equal(err.hidden, false, `${c.form} should show error for ${JSON.stringify(bad)}`);
      assert.equal(done.hidden, true, `${c.form} must not show success for ${JSON.stringify(bad)}`);
    }
    assert.equal(submitted.length, before, 'invalid submissions must not call form.submit()');

    // Valid email with surrounding spaces is trimmed and submitted once.
    input.value = '  ray@example.com  ';
    submitForm(window, form);
    assert.equal(input.value, 'ray@example.com');
    assert.deepEqual(submitted.slice(before), [c.form]);
    assert.equal(btn.disabled, true);
    assert.equal(btn.textContent, 'Sending…');
    submitForm(window, form);
    assert.deepEqual(submitted.slice(before), [c.form], 'double submit must be prevented');

    // A duplicate submit event must not produce a second POST; iframe load swaps to thanks.
    sink.dispatchEvent(new window.Event('load'));
    assert.equal(form.hidden, true);
    assert.equal(done.hidden, false);
    assert.equal(btn.disabled, false, 'button state must be restored');
    assert.equal(done.querySelector('a.dl').getAttribute('href'), 'assets/pack.pdf');
    assert.equal(err.hidden, true);
    runTimers(); // pending submit timeout must have been cleared
  }
});

test('submit timeout restores the form, shows the error and direct PDF fallback', () => {
  const { window, document, runTimers } = loadPage();
  const form = document.getElementById('signup-pop');
  const err = document.getElementById('err-pop');
  const btn = document.getElementById('go-pop');
  document.getElementById('email-pop').value = 't@example.com';
  submitForm(window, form);
  assert.equal(btn.disabled, true);
  runTimers(10000);
  assert.equal(err.hidden, false);
  assert.match(err.querySelector('.err-msg').textContent, /taking longer/);
  assert.equal(err.querySelector('a[href="assets/pack.pdf"]').getAttribute('download'), '');
  assert.equal(btn.disabled, false);
  assert.equal(form.hidden, false);
  assert.equal(document.getElementById('done-pop').hidden, true);
});

test('pop-out dialog: focus, aria state, focus trap, escape, and reopen race', () => {
  const { window, document, runTimers } = loadPage();
  const card = document.getElementById('packCard');
  const openBtn = document.getElementById('packOpen');
  const closeBtn = document.getElementById('packClose');
  const scrim = document.getElementById('packScrim');

  openBtn.click();
  assert.equal(card.hidden, false);
  assert.equal(openBtn.getAttribute('aria-expanded'), 'true');
  assert.equal(document.activeElement.id, 'email-pop');

  // Trap Tab from the last focusable element back to the first.
  const focusables = [...card.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href]')]
    .filter(el => !el.hidden && !el.closest('[hidden]'));
  focusables[focusables.length - 1].focus();
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
  assert.equal(document.activeElement, focusables[0]);

  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(openBtn.getAttribute('aria-expanded'), 'false');
  assert.equal(card.classList.contains('open'), false);

  // Reopening before the 400ms hide timer must not hide the open card.
  openBtn.click();
  assert.equal(card.hidden, false);
  runTimers(400);
  assert.equal(card.hidden, false, 'stale close timer hid the reopened dialog');

  closeBtn.click();
  runTimers(400);
  assert.equal(card.hidden, true);
  scrim.click(); // no-op while hidden
  assert.equal(card.hidden, true);
});

test('location routing pre-fills only the SMART Recovery link and encodes input', () => {
  const { window, document } = loadPage();
  const form = document.getElementById('locform');
  const err = document.getElementById('locerr');
  const results = document.getElementById('locresults');
  const smart = document.getElementById('loc-smart');

  submitForm(window, form);
  assert.equal(err.style.display, 'block');
  assert.equal(results.style.display, 'none');

  document.getElementById('loc').value = ' Honolulu, HI ';
  submitForm(window, form);
  assert.equal(err.style.display, 'none');
  assert.equal(results.style.display, 'block');
  assert.equal(smart.href, 'https://meetings.smartrecovery.org/meetings/?prefill_location=Honolulu%2C%20HI&reset_search=true');
  assert.equal(document.getElementById('locnear').textContent, 'Aimed at: Honolulu, HI');
  assert.ok(results.querySelector('.loc-sep'), 'non-location links must be separated from the aimed link');
  assert.equal(results.querySelector('#loc-smart ~ a').href, 'https://findtreatment.gov/', 'other links must not carry location');
});

test('assets, alt text, internal links, and hosting config are consistent', () => {
  const html = read('index.html');
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  const imgs = [...doc.querySelectorAll('img')];
  assert.equal(imgs.length, 6);
  for (const img of imgs) {
    assert.ok(img.getAttribute('alt') && img.getAttribute('alt').length > 10, `Weak alt: ${img.getAttribute('src')}`);
    if (img.getAttribute('src').includes('sample')) assert.ok(img.getAttribute('alt').length > 40, 'Sample alts must carry the actual quote');
    assert.ok(img.getAttribute('width') && img.getAttribute('height'), `Missing dimensions: ${img.getAttribute('src')}`);
    assert.ok(fs.existsSync(path.join(root, img.getAttribute('src'))), `Missing image: ${img.getAttribute('src')}`);
    const source = img.parentElement.querySelector('source[srcset]');
    assert.ok(source, `Missing WebP source for ${img.getAttribute('src')}`);
    assert.ok(fs.existsSync(path.join(root, source.getAttribute('srcset'))));
  }
  for (const a of doc.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href');
    if (href.startsWith('https://')) assert.equal(a.getAttribute('rel'), 'noopener', `Unsafe external link: ${href}`);
    else if (!href.startsWith('tel:')) assert.ok(fs.existsSync(path.join(root, href)), `Broken internal link: ${href}`);
  }
  const headers = read('_headers');
  assert.match(headers, /script-src 'self' https:\/\/umami-jet-alpha\.vercel\.app/);
  assert.match(headers, /form-action https:\/\/docs\.google\.com/);
  assert.ok(read('robots.txt').includes('sitemap.xml'));
  const sitemap = read('sitemap.xml');
  assert.match(sitemap, /https:\/\/cleanish\.pages\.dev\//);
  assert.match(sitemap, /thanks\.html/);
});
