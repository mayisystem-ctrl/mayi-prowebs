/* ============================================================
   Self-hosted accessibility widget — no third-party account,
   nothing to expire or get suspended. Settings persist in
   localStorage and apply instantly via a handful of classes
   on <html>.
   ============================================================ */
(function () {
  const STORAGE_KEY = 'a11y-prefs';
  const root = document.documentElement;

  const FONT_STEPS = [1, 1.1, 1.2, 1.35];
  const defaults = { fontStep: 0, contrast: false, underline: false, pauseAnim: false, readable: false };

  let prefs = Object.assign({}, defaults);
  try {
    Object.assign(prefs, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
  } catch (e) {}

  function apply() {
    root.style.setProperty('--a11y-font-scale', FONT_STEPS[prefs.fontStep]);
    root.classList.toggle('a11y-contrast', prefs.contrast);
    root.classList.toggle('a11y-underline', prefs.underline);
    root.classList.toggle('a11y-pause-anim', prefs.pauseAnim);
    root.classList.toggle('a11y-readable', prefs.readable);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); } catch (e) {}
  }
  apply();

  function build() {
    const btn = document.createElement('button');
    btn.id = 'a11y-toggle';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'אפשרויות נגישות');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><circle cx="12" cy="4" r="2"/><path d="M12 7c-1.5 0-7 .5-7 2.5 0 1 .8 1.5 1.8 1.5H9l1 10h1l.6-6h.8l.6 6h1l1-10h2.2c1 0 1.8-.5 1.8-1.5C19 7.5 13.5 7 12 7z"/></svg>';

    const panel = document.createElement('div');
    panel.id = 'a11y-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'הגדרות נגישות');
    panel.hidden = true;
    panel.innerHTML = `
      <div class="a11y-panel__head">
        <h2>נגישות</h2>
        <button type="button" class="a11y-panel__close" data-action="close" aria-label="סגירה">✕</button>
      </div>
      <button type="button" data-action="font-inc">הגדלת טקסט</button>
      <button type="button" data-action="font-dec">הקטנת טקסט</button>
      <button type="button" data-action="contrast" aria-pressed="${prefs.contrast}">ניגודיות גבוהה</button>
      <button type="button" data-action="underline" aria-pressed="${prefs.underline}">הדגשת קישורים</button>
      <button type="button" data-action="readable" aria-pressed="${prefs.readable}">גופן קריא</button>
      <button type="button" data-action="pause-anim" aria-pressed="${prefs.pauseAnim}">עצירת אנימציות</button>
      <button type="button" data-action="reset">איפוס</button>
      <a href="accessibility.html">הצהרת נגישות</a>
    `;

    document.body.appendChild(panel);
    document.body.appendChild(btn);

    const setPressed = (action, val) => {
      const b = panel.querySelector(`[data-action="${action}"]`);
      if (b) b.setAttribute('aria-pressed', String(val));
    };

    btn.addEventListener('click', () => {
      const open = panel.hidden;
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      if (open) panel.querySelector('button').focus();
    });

    document.addEventListener('click', (e) => {
      if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) {
        panel.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !panel.hidden) {
        panel.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    });

    panel.addEventListener('click', (e) => {
      const action = e.target.dataset.action;
      if (!action) return;
      switch (action) {
        case 'font-inc':
          prefs.fontStep = Math.min(prefs.fontStep + 1, FONT_STEPS.length - 1);
          break;
        case 'font-dec':
          prefs.fontStep = Math.max(prefs.fontStep - 1, 0);
          break;
        case 'contrast':
          prefs.contrast = !prefs.contrast;
          setPressed('contrast', prefs.contrast);
          break;
        case 'underline':
          prefs.underline = !prefs.underline;
          setPressed('underline', prefs.underline);
          break;
        case 'readable':
          prefs.readable = !prefs.readable;
          setPressed('readable', prefs.readable);
          break;
        case 'pause-anim':
          prefs.pauseAnim = !prefs.pauseAnim;
          setPressed('pause-anim', prefs.pauseAnim);
          break;
        case 'reset':
          prefs = Object.assign({}, defaults);
          setPressed('contrast', false);
          setPressed('underline', false);
          setPressed('readable', false);
          setPressed('pause-anim', false);
          break;
        case 'close':
          panel.hidden = true;
          btn.setAttribute('aria-expanded', 'false');
          btn.focus();
          return;
      }
      apply();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
