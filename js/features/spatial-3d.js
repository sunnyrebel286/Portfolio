export const initSpatial3D = (reducedMotion) => {
  if (reducedMotion) return;
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const selectors = [
    '.portrait-arch',
    '.principle-card',
    '.skill-card',
    '.project-card',
    '.lab-card',
    '.repo-card',
    '.credential-card',
    '.contact-card',
    '.proof-strip',
    '.flow-node',
    '.timeline-item',
    '.more-project-row',
    '.case-meta-item',
    '.case-section',
    '.case-figure',
    '.svg-diagram-wrap',
    '.code-panel',
    '.pg-panel',
  ].join(', ');

  const attachTilt = (card) => {
    if (card.dataset.spatialBound === 'true') return;
    card.dataset.spatialBound = 'true';
    card.classList.add('spatial-card');

    let rafId = null;

    const reset = () => {
      if (rafId) cancelAnimationFrame(rafId);
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--gx', '50%');
      card.style.setProperty('--gy', '50%');
      card.classList.remove('is-tilting');
    };

    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = (event.clientY - rect.top) / rect.height;
      const isLarge = rect.width > 520;
      const maxDeg = isLarge ? 4.5 : 8;
      const ry = ((nx - 0.5) * 2 * maxDeg).toFixed(2);
      const rx = ((0.5 - ny) * 2 * maxDeg).toFixed(2);
      const gx = `${(nx * 100).toFixed(1)}%`;
      const gy = `${(ny * 100).toFixed(1)}%`;

      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        card.classList.add('is-tilting');
        card.style.setProperty('--rx', `${rx}deg`);
        card.style.setProperty('--ry', `${ry}deg`);
        card.style.setProperty('--gx', gx);
        card.style.setProperty('--gy', gy);
      });
    }, { passive: true });

    card.addEventListener('pointerleave', reset, { passive: true });
    card.addEventListener('blur', reset, true);
  };

  document.querySelectorAll(selectors).forEach(attachTilt);

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((m) => {
      m.addedNodes.forEach((node) => {
        if (!(node instanceof Element)) return;
        if (node.matches(selectors)) attachTilt(node);
        node.querySelectorAll(selectors).forEach(attachTilt);
      });
    });
  });

  const repoGrid = document.querySelector('#github-repo-grid');
  if (repoGrid) observer.observe(repoGrid, { childList: true, subtree: true });
};
