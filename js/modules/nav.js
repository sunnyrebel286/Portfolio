export const initNav = () => {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#primary-nav');
  if (!menuButton || !navigation) return;

  const closeNavigation = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    navigation.classList.remove('is-open');
  };

  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    if (isOpen) {
      closeNavigation();
      return;
    }
    menuButton.setAttribute('aria-expanded', 'true');
    menuButton.setAttribute('aria-label', 'Close navigation');
    navigation.classList.add('is-open');
  });

  navigation.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    const wasOpen = menuButton.getAttribute('aria-expanded') === 'true';
    closeNavigation();
    if (wasOpen && event.detail === 0) menuButton.focus();
  });

  document.addEventListener('pointerdown', (event) => {
    if (
      menuButton.getAttribute('aria-expanded') === 'true' &&
      !navigation.contains(event.target) &&
      !menuButton.contains(event.target)
    ) {
      closeNavigation();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      closeNavigation();
      menuButton.focus();
    }
  });

  window.matchMedia('(min-width: 861px)').addEventListener('change', (event) => {
    if (event.matches) closeNavigation();
  });

  if ('IntersectionObserver' in window) {
    const sectionLinks = new Map(
      Array.from(navigation.querySelectorAll('a[href^="#"]'))
        .map((link) => [document.querySelector(link.getAttribute('href')), link])
        .filter(([section]) => section),
    );

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            sectionLinks.forEach((link) => link.removeAttribute('aria-current'));
            sectionLinks.get(entry.target)?.setAttribute('aria-current', 'location');
          }
        });
      },
      { rootMargin: '-22% 0px -68% 0px' },
    );

    sectionLinks.forEach((_, section) => sectionObserver.observe(section));
  }
};
