/* The header menu on a phone.
 *
 * Under 46rem the five nav links fold behind a button. The first build of this
 * was a hidden checkbox and a label, so that no page needed a script; it was
 * rejected (owner, 2026-12-14) and it is not coming back. A checkbox cannot
 * carry aria-expanded, cannot be closed by Escape or by a tap outside it, and
 * cannot close itself when a same-page anchor is followed, which left the panel
 * sitting open over the section it had just jumped to.
 *
 * One file, loaded by every static page and enqueued by the theme, so the
 * header behaves the same on /blog as on /.
 *
 * The burger is hidden until the document is marked `js` — set synchronously in
 * every page's head, not here, so the button is not missing for a frame. A
 * browser that runs no script therefore shows no control rather than a dead one
 * (§1.5); the links are all repeated in the footer, which is the fallback.
 */
(function () {
  document.documentElement.classList.add('js');  // belt and braces: the head sets it

  var head = document.querySelector('.site-head');
  var btn  = document.querySelector('.nav-burger');
  var nav  = document.getElementById('site-nav');
  if (!head || !btn || !nav) return;

  function setOpen(open) {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    head.classList.toggle('nav-open', open);
  }
  function isOpen() { return btn.getAttribute('aria-expanded') === 'true'; }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    setOpen(!isOpen());
  });

  /* A link closes the panel. For another page the navigation does it anyway;
     for a same-page anchor (#pricing) nothing would, and the panel would cover
     the heading it had just scrolled to. */
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });

  document.addEventListener('click', function (e) {
    if (isOpen() && !e.target.closest('.site-head')) setOpen(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) { setOpen(false); btn.focus(); }
  });

  /* Rotating the phone into the desktop layout must not leave the open state
     behind, or turning back finds a panel nobody opened. */
  var wide = window.matchMedia('(min-width: 46.01rem)');
  var onWide = function (m) { if (m.matches) setOpen(false); };
  if (wide.addEventListener) wide.addEventListener('change', onWide);
  else if (wide.addListener) wide.addListener(onWide);
})();
