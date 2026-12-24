export const initScrollEffects = (prefersReducedMotion) => {
  const yearEl = document.querySelector('#current-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const revealElements = document.querySelectorAll(
    '.hero-portrait-wrap, .about-intro, .section-heading, .section-heading-row > div',
  );

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' },
    );

    revealElements.forEach((element) => {
      element.classList.add('reveal-on-scroll');
      revealObserver.observe(element);
    });
  }

  const progressBar = document.querySelector('#scroll-progress');
  const backToTopBtn = document.querySelector('#back-to-top');

  const updateScrollMetrics = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    if (backToTopBtn) {
      if (scrollTop > 420) {
        backToTopBtn.removeAttribute('hidden');
      } else {
        backToTopBtn.setAttribute('hidden', '');
      }
    }
  };

  window.addEventListener('scroll', updateScrollMetrics, { passive: true });
  updateScrollMetrics();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }
};
