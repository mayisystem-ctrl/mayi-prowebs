/* Repaints the Sienna Accessibility Widget with brand colors.
   Sienna sets --asw-primary as an inline !important style on every
   render, so a plain CSS override can't win — this re-applies ours
   right after, via a MutationObserver watching for its DOM. */
(function () {
  function paint() {
    var color = document.body.classList.contains('loading')
      ? getComputedStyle(document.documentElement).getPropertyValue('--green')
      : getComputedStyle(document.documentElement).getPropertyValue('--pink');
    document.querySelectorAll('.asw-widget, .asw-menu').forEach(function (el) {
      el.style.setProperty('--asw-primary', color.trim(), 'important');
    });
  }
  new MutationObserver(paint).observe(document.documentElement, { childList: true, subtree: true });
  new MutationObserver(paint).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  paint();
})();
