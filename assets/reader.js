/* Reading preferences and keyboard access to equations. */
(() => {
  'use strict';
  const root = document.documentElement;
  const font = document.getElementById('reader-font');
  const size = document.getElementById('reader-text-size');
  const theme = document.getElementById('reader-theme');
  const status = document.getElementById('reader-status');
  const preferenceKey = 'prostate-rd-reader-preferences';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(preferenceKey) || '{}') || {}; } catch (_) {}

  function applyPreferences(announce) {
    root.dataset.readerFont = font.value;
    root.style.setProperty('--reader-scale', size.value);
    if (theme.value === 'auto') delete root.dataset.readerTheme;
    else root.dataset.readerTheme = theme.value;
    if (announce && status) {
      const labels = [font, size, theme].map(select => select.selectedOptions[0].text);
      status.textContent = `Reading options updated: ${labels.join(', ')}.`;
    }
    try {
      localStorage.setItem(preferenceKey, JSON.stringify({font: font.value, size: size.value, theme: theme.value}));
    } catch (_) {}
  }
  if (font && size && theme) {
    const controls = {font, size, theme};
    for (const [key, select] of Object.entries(controls)) {
      const options = Array.from(select.options);
      const match = options.find(option => option.value === saved[key]);
      const defaultOption = options.find(option => option.defaultSelected) || options[0];
      select.value = (match || defaultOption).value;
      select.disabled = false;
      select.addEventListener('change', () => applyPreferences(true));
    }
    applyPreferences(false);
  }

  // Only scrollable equations become keyboard stops and labelled regions.
  // Short equations remain ordinary content, without hundreds of extra stops.
  const equations = Array.from(document.querySelectorAll('.equation-scroll'));
  function updateEquation(wrapper) {
    if (wrapper.scrollWidth > wrapper.clientWidth + 2) {
      wrapper.tabIndex = 0;
      wrapper.setAttribute('role', 'region');
      const number = wrapper.querySelector('.ltx_tag_equation');
      wrapper.setAttribute('aria-label', `${number ? 'Equation ' + number.textContent.trim() : 'Equation'}; scroll horizontally to read`);
    } else {
      wrapper.removeAttribute('tabindex');
      wrapper.removeAttribute('role');
      wrapper.removeAttribute('aria-label');
    }
  }
  const updateEquations = () => equations.forEach(updateEquation);
  updateEquations();
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(entries => entries.forEach(entry => updateEquation(entry.target)));
    equations.forEach(wrapper => observer.observe(wrapper));
  } else window.addEventListener('resize', updateEquations);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateEquations);
})();
