'use strict';

// Apply the saved preference in the head, before the first paint.
const atlasTheme = (() => {
  const root = document.documentElement;
  // Start with the active DEX website theme. Keep the two icon controls local to the tour.
  const key = 'dex-factory-theme';
  try {
    const saved = sessionStorage.getItem(key);
    if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;
  } catch { /* Storage is optional. */ }
  const buttons = [];
  let palette;
  function sync() {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.themeChoice === root.dataset.theme));
    }
  }
  function apply(theme) {
    if (root.dataset.theme === theme) return;
    root.dataset.theme = theme;
    palette = undefined;
    sync();
    window.dispatchEvent(new Event('atlasthemechange'));
  }
  document.addEventListener('DOMContentLoaded', () => {
    const group = document.querySelector('.theme-switch');
    if (!group) return;
    const choices = [
      ['dark', 'Dark mode', '<path d="M19.8 14.1A8.5 8.5 0 0 1 9.9 4.2a8.5 8.5 0 1 0 9.9 9.9Z"/>'],
      ['light', 'Light mode', '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>']
    ];
    for (const [theme, name, icon] of choices) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.themeChoice = theme;
      button.setAttribute('aria-label', name);
      button.title = name;
      button.innerHTML = '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">' + icon + '</svg>';
      button.addEventListener('click', () => {
        apply(theme);
        try { sessionStorage.setItem(key, theme); } catch { /* Storage is optional. */ }
      });
      buttons.push(button);
      group.append(button);
    }
    sync();
  });

  // Canvas annotations need resolved CSS colors. Read them only once per theme.
  return {
    get colors() {
      if (!palette) {
        const style = getComputedStyle(root);
        palette = {};
        for (const token of ['stage-center', 'stage-edge', 'grid', 'grid-major', 'track',
          'overlay', 'accent', 'emphasis', 'selected', 'selected-line', 'text', 'panel', 'bar']) {
          palette[token] = style.getPropertyValue('--' + token).trim();
        }
      }
      return palette;
    }
  };
})();
