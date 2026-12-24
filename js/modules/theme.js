export const initTheme = () => {
  const root = document.documentElement;
  const themeButton = document.querySelector('#theme-toggle');
  if (!themeButton) return;

  const systemThemePreference = window.matchMedia('(prefers-color-scheme: dark)');

  const updateThemeControl = () => {
    const isDark = root.dataset.theme === 'dark';
    const nextTheme = isDark ? 'light' : 'dark';
    themeButton.setAttribute('aria-label', `Switch to ${nextTheme} theme`);
    const label = themeButton.querySelector('.theme-label');
    const icon = themeButton.querySelector('.theme-icon');
    if (label) label.textContent = isDark ? 'Light' : 'Dark';
    if (icon) icon.textContent = isDark ? '☼' : '☾';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = isDark ? '#0B1020' : '#F7F7F4';
  };

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem('portfolio-theme');
  } catch {
    savedTheme = null;
  }

  let hasSavedTheme = savedTheme === 'dark' || savedTheme === 'light';

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    updateThemeControl();
  };

  if (!hasSavedTheme) {
    applyTheme(systemThemePreference.matches ? 'dark' : 'light');
  } else {
    updateThemeControl();
  }

  themeButton.addEventListener('click', () => {
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem('portfolio-theme', nextTheme);
    } catch {
      hasSavedTheme = true;
    }
    hasSavedTheme = true;
    applyTheme(nextTheme);
  });

  systemThemePreference.addEventListener('change', (event) => {
    if (!hasSavedTheme) {
      applyTheme(event.matches ? 'dark' : 'light');
    }
  });
};
