(function () {
  'use strict';

  var reducedMotion = function () {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };
  var meta = document.querySelector('meta[name="cleanish-form-endpoint"]');
  var endpoint = window.CLEANISH_FORM_ACTION || (meta && meta.content);
  var SUBMIT_TIMEOUT = 10000;
  var CLOSE_DELAY = 400;

  /* ---- Shared signup logic for the in-page and pop-out forms ---- */
  var formSpecs = [
    { form: 'signup', input: 'email', err: 'err', btn: 'go', sink: 'gf_sink', done: 'done' },
    { form: 'signup-pop', input: 'email-pop', err: 'err-pop', btn: 'go-pop', sink: 'gf_sink_pop', done: 'done-pop' }
  ];

  function validEmail(input) {
    var value = input.value.trim();
    input.value = value;
    return !!value && input.checkValidity() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  formSpecs.forEach(function (spec) {
    var form = document.getElementById(spec.form);
    var input = document.getElementById(spec.input);
    var err = document.getElementById(spec.err);
    var btn = document.getElementById(spec.btn);
    var sink = document.getElementById(spec.sink);
    var done = document.getElementById(spec.done);
    if (!form || !input || !err || !btn || !sink || !done) return;
    if (endpoint) form.action = endpoint;

    var defaultLabel = btn.textContent;
    var defaultErr = err.querySelector('.err-msg').textContent;
    var pending = false;
    var timer = null;

    function resetPending() {
      pending = false;
      if (timer) { clearTimeout(timer); timer = null; }
      btn.disabled = false;
      btn.textContent = defaultLabel;
    }
    function fail(message) {
      resetPending();
      err.querySelector('.err-msg').textContent = message;
      err.hidden = false;
    }
    function succeed() {
      if (!pending) return;
      resetPending();
      err.hidden = true;
      form.hidden = true;
      done.hidden = false;
      var link = done.querySelector('a.dl');
      if (link && link.focus) link.focus({ preventScroll: true });
    }

    input.addEventListener('input', function () { err.hidden = true; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      err.hidden = true;
      if (!validEmail(input)) {
        input.focus();
        fail(defaultErr);
        return;
      }
      if (pending) return;
      if (!endpoint) {
        fail('Signup is temporarily unavailable — take the pack anyway.');
        return;
      }
      pending = true;
      btn.disabled = true;
      btn.textContent = 'Sending…';
      /* Google Forms' hidden-iframe POST is the proven capture path, but iframe load is a weak
         success signal. The timeout restores the form and offers the direct PDF as a fallback. */
      timer = setTimeout(function () {
        if (pending) fail('That’s taking longer than expected — try once more.');
      }, SUBMIT_TIMEOUT);
      form.submit();
    });
    sink.addEventListener('load', succeed);
  });

  /* ---- Location routing: only the SMART Recovery link carries the typed location ---- */
  document.getElementById('locform').addEventListener('submit', function (e) {
    e.preventDefault();
    var loc = document.getElementById('loc').value.trim();
    var err = document.getElementById('locerr');
    var res = document.getElementById('locresults');
    if (!loc) { err.style.display = 'block'; res.style.display = 'none'; return; }
    err.style.display = 'none';
    document.getElementById('loc-smart').href =
      'https://meetings.smartrecovery.org/meetings/?prefill_location=' + encodeURIComponent(loc) + '&reset_search=true';
    document.getElementById('locnear').textContent = 'Aimed at: ' + loc;
    res.style.display = 'block';
  });

  /* ---- Scroll reveals (progressive enhancement: nothing dims unless JS activates them) ---- */
  var revealEls = document.querySelectorAll('.samples, .shelf, .crisis, footer');
  var supportsTimeline = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
  if (!reducedMotion() && supportsTimeline) {
    revealEls.forEach(function (el) { el.classList.add('feel-reveal'); });
  } else if (!reducedMotion() && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { el.classList.add('feel-reveal', 'js-reveal'); io.observe(el); });
  }

  /* ---- Pop-out dialog ---- */
  var card = document.getElementById('packCard');
  var scrim = document.getElementById('packScrim');
  var pageWrap = document.querySelector('.wrap');
  var openBtn = document.getElementById('packOpen');
  var closeBtn = document.getElementById('packClose');
  var lastFocus = null;
  var closeTimer = null;
  var openRaf = null;
  var idleTimer = null;

  function focusableInCard() {
    return Array.prototype.slice.call(
      card.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
    ).filter(function (el) { return !el.hidden && !el.closest('[hidden]'); });
  }
  function openCard() {
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    if (openRaf) { cancelAnimationFrame(openRaf); openRaf = null; }
    if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
    openBtn.classList.remove('pulse');
    lastFocus = document.activeElement;
    card.hidden = false;
    scrim.classList.add('open');
    openBtn.setAttribute('aria-expanded', 'true');
    if (pageWrap && 'inert' in pageWrap) pageWrap.inert = true;
    openRaf = requestAnimationFrame(function () {
      openRaf = null;
      if (card.hidden) return;
      card.classList.add('open');
      var inp = document.getElementById('email-pop');
      if (inp) inp.focus({ preventScroll: true });
    });
  }
  function closeCard() {
    if (card.hidden) return;
    if (openRaf) { cancelAnimationFrame(openRaf); openRaf = null; }
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    var wasOpen = card.classList.contains('open');
    card.classList.remove('open');
    scrim.classList.remove('open');
    openBtn.setAttribute('aria-expanded', 'false');
    if (pageWrap && 'inert' in pageWrap) pageWrap.inert = false;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    if (wasOpen) {
      closeTimer = setTimeout(function () { card.hidden = true; closeTimer = null; }, reducedMotion() ? 0 : CLOSE_DELAY);
    } else {
      card.hidden = true;
    }
  }

  openBtn.addEventListener('click', openCard);
  closeBtn.addEventListener('click', closeCard);
  scrim.addEventListener('click', closeCard);
  document.addEventListener('keydown', function (e) {
    if (card.hidden || closeTimer) return;
    if (e.key === 'Escape') { closeCard(); return; }
    if (e.key === 'Tab') {
      var items = focusableInCard();
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* Self-demonstration on idle (>1.2s, once, cancelled by any input) */
  if (!reducedMotion()) {
    idleTimer = setTimeout(function () { openBtn.classList.add('pulse'); idleTimer = null; }, 1200);
    ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (evt) {
      window.addEventListener(evt, function () {
        if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
        openBtn.classList.remove('pulse');
      }, { once: true, passive: true });
    });
  }
})();
