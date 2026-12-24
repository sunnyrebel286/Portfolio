export const initHeroCanvas = (prefersReducedMotion) => {
  const canvas = document.querySelector('#hero-canvas');
  if (!canvas || prefersReducedMotion) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let animationFrameId = null;
  let isCanvasActive = true;
  let width = (canvas.width = canvas.offsetWidth);
  let height = (canvas.height = canvas.offsetHeight);

  const resizeCanvas = () => {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
  };
  window.addEventListener('resize', resizeCanvas, { passive: true });

  const numParticles = Math.min(44, Math.max(12, Math.floor((width * height) / 18000)));
  const particles = Array.from({ length: numParticles }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    radius: Math.random() * 1.5 + 0.8,
  }));

  const mouse = { x: -1000, y: -1000 };
  const heroSection = document.querySelector('#home');

  if (heroSection) {
    heroSection.addEventListener(
      'pointermove',
      (e) => {
        const rect = heroSection.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
      },
      { passive: true },
    );

    heroSection.addEventListener(
      'pointerleave',
      () => {
        mouse.x = -1000;
        mouse.y = -1000;
      },
      { passive: true },
    );
  }

  const renderParticles = () => {
    if (!isCanvasActive) return;
    ctx.clearRect(0, 0, width, height);

    const pointColor = 'rgba(191, 215, 255, 0.55)';
    const lineColor = 'rgba(65, 105, 255, 0.14)';

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      const dxMouse = mouse.x - p.x;
      const dyMouse = mouse.y - p.y;
      const distMouse = Math.hypot(dxMouse, dyMouse);
      if (distMouse > 0 && distMouse < 120) {
        p.x -= (dxMouse / distMouse) * 0.7;
        p.y -= (dyMouse / distMouse) * 0.7;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = pointColor;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j += 1) {
        const p2 = particles[j];
        const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
        if (dist < 105) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = lineColor;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
      }
    }

    animationFrameId = requestAnimationFrame(renderParticles);
  };

  if ('IntersectionObserver' in window && heroSection) {
    const canvasObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isCanvasActive = entry.isIntersecting && !document.hidden;
          if (animationFrameId) cancelAnimationFrame(animationFrameId);
          if (isCanvasActive) {
            animationFrameId = requestAnimationFrame(renderParticles);
          }
        });
      },
      { threshold: 0.05 },
    );
    canvasObserver.observe(heroSection);

    document.addEventListener('visibilitychange', () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      isCanvasActive = !document.hidden;
      if (isCanvasActive) {
        animationFrameId = requestAnimationFrame(renderParticles);
      }
    });
  } else {
    animationFrameId = requestAnimationFrame(renderParticles);
  }
};
