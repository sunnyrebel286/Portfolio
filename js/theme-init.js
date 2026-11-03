(() => {
  try {
    const savedTheme = localStorage.getItem('portfolio-theme');
    const hasSavedTheme = savedTheme === 'dark' || savedTheme === 'light';
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = hasSavedTheme ? savedTheme : (prefersDark ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#0B1020' : '#F7F7F4';
  } catch (err) {
    document.documentElement.dataset.theme = 'dark';
  }
})();
