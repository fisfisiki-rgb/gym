'use strict';

// Shared light/dark theme manager for LifeQuest & Napolyon.
// Loaded in <head> before stylesheets render to avoid a flash of the wrong theme.
(() => {
  const KEY = 'lifequest.theme.v1';
  const DARK_META = '#141310';
  const LIGHT_META = '#fffaf0';
  const root = document.documentElement;

  function stored() {
    try {
      const v = localStorage.getItem(KEY);
      if (v === 'dark' || v === 'light') return v;
    } catch {}
    return null;
  }

  function current() {
    return root.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  function updateButtons(mode) {
    const isDark = mode === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(isDark));
      const label = isDark ? 'Açık moda geç' : 'Karanlık moda geç';
      btn.setAttribute('aria-label', label);
      btn.title = label;
      const sun = btn.querySelector('[data-icon-sun]');
      const moon = btn.querySelector('[data-icon-moon]');
      if (sun) sun.toggleAttribute('hidden', !isDark);
      if (moon) moon.toggleAttribute('hidden', isDark);
      const txt = btn.querySelector('[data-theme-label]');
      if (txt) txt.textContent = isDark ? 'Açık' : 'Koyu';
    });
  }

  function apply(mode, persist = false) {
    const next = mode === 'dark' ? 'dark' : 'light';
    root.dataset.theme = next;
    root.style.colorScheme = next;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = next === 'dark' ? DARK_META : LIGHT_META;
    if (persist) {
      try { localStorage.setItem(KEY, next); } catch {}
    }
    updateButtons(next);
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: next } }));
    return next;
  }

  function toggle() {
    return apply(current() === 'dark' ? 'light' : 'dark', true);
  }

  function wire() {
    updateButtons(current());
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      if (btn.dataset.themeWired) return;
      btn.dataset.themeWired = '1';
      btn.addEventListener('click', toggle);
    });
  }

  // Apply immediately in <head> before paint.
  const initial = stored() || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  apply(initial, false);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wire, { once: true });
  } else {
    wire();
  }

  window.addEventListener('storage', e => {
    if (e.key === KEY && (e.newValue === 'dark' || e.newValue === 'light')) {
      apply(e.newValue, false);
    }
  });

  window.LifeQuestTheme = { get: current, set: m => apply(m, true), toggle, apply };
})();
