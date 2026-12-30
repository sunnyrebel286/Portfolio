const SHAPES = {
  cube: {
    vertices: [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ],
  },
  octahedron: {
    vertices: [
      [1.2, 0, 0], [-1.2, 0, 0], [0, 1.2, 0], [0, -1.2, 0], [0, 0, 1.2], [0, 0, -1.2],
    ],
    edges: [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2],
    ],
  },
  icosahedron: (() => {
    const g = (1 + Math.sqrt(5)) / 2;
    const raw = [
      [-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0],
      [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g],
      [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1],
    ];
    const vertices = raw.map(([x, y, z]) => {
      const l = Math.hypot(x, y, z);
      return [(x / l) * 1.2, (y / l) * 1.2, (z / l) * 1.2];
    });
    const edges = [];
    for (let i = 0; i < vertices.length; i += 1) {
      for (let j = i + 1; j < vertices.length; j += 1) {
        if (Math.hypot(vertices[i][0] - vertices[j][0], vertices[i][1] - vertices[j][1], vertices[i][2] - vertices[j][2]) < 1.32) {
          edges.push([i, j]);
        }
      }
    }
    return { vertices, edges };
  })(),
};

const PALETTES = {
  blue: { line: '#4F8CFF', glow: 'rgba(79, 140, 255, 0.25)', node: '#93C5FD' },
  gold: { line: '#E2C391', glow: 'rgba(226, 195, 145, 0.25)', node: '#F4E1BE' },
  emerald: { line: '#34D399', glow: 'rgba(52, 211, 153, 0.25)', node: '#A7F3D0' },
};

const rotate3d = ([x, y, z], rx, ry) => {
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
};

const sizeCanvas = (canvas, ctx) => {
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(260, Math.floor(rect.width || 640));
  const h = Math.max(240, Math.floor(rect.height || 300));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w, h };
};

export const initPlayground = () => {
  const section = document.querySelector('#playground');
  if (!section) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tabs = section.querySelectorAll('.pg-tab');
  const panels = section.querySelectorAll('.pg-pane');
  let activeExp = 'particles';
  let visible = true;

  const initParticles = () => {
    const canvas = document.querySelector('#pg-canvas-particles');
    const densityInput = document.querySelector('#pg-density');
    const pauseBtn = document.querySelector('#pg-particles-toggle');
    if (!canvas) return () => {};
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};

    let { w, h } = sizeCanvas(canvas, ctx);
    let paused = reducedMotion;
    const mouse = { x: -999, y: -999 };
    let dots = [];

    const seed = () => {
      const count = Number(densityInput?.value || 42);
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.9,
        vy: (Math.random() - 0.5) * 0.9,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < dots.length; i += 1) {
        const d = dots[i];
        if (!paused && visible && activeExp === 'particles') {
          d.x += d.vx;
          d.y += d.vy;
          if (d.x < 0 || d.x > w) d.vx *= -1;
          if (d.y < 0 || d.y > h) d.vy *= -1;
          const dx = mouse.x - d.x;
          const dy = mouse.y - d.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < 110) {
            d.x -= (dx / dist) * 0.8;
            d.y -= (dy / dist) * 0.8;
          }
        }
        ctx.beginPath();
        ctx.arc(d.x, d.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? '#E2C391' : '#7DD3FC';
        ctx.fill();

        for (let j = i + 1; j < dots.length; j += 1) {
          const d2 = dots[j];
          const dist = Math.hypot(d.x - d2.x, d.y - d2.y);
          if (dist < 105) {
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d2.x, d2.y);
            ctx.strokeStyle = `rgba(79, 140, 255, ${(1 - dist / 105) * 0.55})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    };

    seed();
    draw();
    densityInput?.addEventListener('input', () => {
      seed();
      draw();
    });
    pauseBtn?.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.textContent = paused ? 'Resume' : 'Pause';
    });
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    }, { passive: true });
    canvas.addEventListener('pointerleave', () => {
      mouse.x = -999;
      mouse.y = -999;
    }, { passive: true });
    window.addEventListener('resize', () => {
      const next = sizeCanvas(canvas, ctx);
      w = next.w;
      h = next.h;
      draw();
    }, { passive: true });
    return draw;
  };

  const initObject3D = () => {
    const canvas = document.querySelector('#pg-canvas-3d');
    const shapeSel = document.querySelector('#pg-shape');
    const matSel = document.querySelector('#pg-material');
    if (!canvas) return () => {};
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};

    let { w, h } = sizeCanvas(canvas, ctx);
    let rx = 0.45;
    let ry = 0.6;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const draw = () => {
      const shape = SHAPES[shapeSel?.value || 'icosahedron'] || SHAPES.icosahedron;
      const pal = PALETTES[matSel?.value || 'blue'] || PALETTES.blue;
      if (!dragging && !reducedMotion && visible && activeExp === 'object') ry += 0.01;

      ctx.clearRect(0, 0, w, h);
      const glow = ctx.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, Math.min(w, h) * 0.46);
      glow.addColorStop(0, pal.glow);
      glow.addColorStop(1, 'rgba(8, 12, 23, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      const scale = Math.min(w, h) * 0.85;
      const pts = shape.vertices.map((v) => {
        const [x, y, z] = rotate3d(v, rx, ry);
        const f = scale / (3.4 + z);
        return [w / 2 + x * f, h / 2 + y * f, z];
      });

      shape.edges.forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(pts[a][0], pts[a][1]);
        ctx.lineTo(pts[b][0], pts[b][1]);
        ctx.strokeStyle = pal.line;
        ctx.lineWidth = (pts[a][2] + pts[b][2]) / 2 < 0 ? 2 : 1.1;
        ctx.stroke();
      });

      pts.forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fillStyle = pal.node;
        ctx.fill();
      });
    };

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      ry += (e.clientX - lastX) * 0.012;
      rx += (e.clientY - lastY) * 0.012;
      lastX = e.clientX;
      lastY = e.clientY;
      draw();
    }, { passive: true });
    window.addEventListener('pointerup', () => {
      dragging = false;
    });
    shapeSel?.addEventListener('change', draw);
    matSel?.addEventListener('change', draw);
    window.addEventListener('resize', () => {
      const next = sizeCanvas(canvas, ctx);
      w = next.w;
      h = next.h;
      draw();
    }, { passive: true });
    draw();
    return draw;
  };

  const initGenerative = () => {
    const canvas = document.querySelector('#pg-canvas-gen');
    const freqInput = document.querySelector('#pg-freq');
    if (!canvas) return () => {};
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};

    let { w, h } = sizeCanvas(canvas, ctx);
    let phase = 0;

    const draw = () => {
      const freq = Number(freqInput?.value || 3);
      if (!reducedMotion && visible && activeExp === 'generative') phase += 0.012;
      ctx.clearRect(0, 0, w, h);
      const rx = Math.min(w, h) * 0.36;
      const ry = Math.min(w, h) * 0.36;
      ctx.beginPath();
      for (let i = 0; i <= 360; i += 1) {
        const t = (i / 360) * Math.PI * 2;
        const x = w / 2 + Math.sin(freq * t + phase) * rx;
        const y = h / 2 + Math.sin((freq + 1) * t) * ry;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      for (let i = 0; i <= 360; i += 1) {
        const t = (i / 360) * Math.PI * 2;
        const x = w / 2 + Math.sin((freq + 1) * t - phase * 0.7) * (rx * 0.68);
        const y = h / 2 + Math.sin(freq * t) * (ry * 0.68);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(226, 195, 145, 0.85)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };

    freqInput?.addEventListener('input', draw);
    window.addEventListener('resize', () => {
      const next = sizeCanvas(canvas, ctx);
      w = next.w;
      h = next.h;
      draw();
    }, { passive: true });
    draw();
    return draw;
  };

  const drawParticles = initParticles();
  const drawObject = initObject3D();
  const drawGen = initGenerative();

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeExp = tab.getAttribute('data-pg') || 'particles';
      tabs.forEach((t) => {
        t.classList.toggle('is-active', t === tab);
        t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
      });
      panels.forEach((p) => {
        const show = p.getAttribute('data-pane') === activeExp;
        if (show) p.removeAttribute('hidden');
        else p.setAttribute('hidden', '');
      });
      if (activeExp === 'particles') drawParticles();
      if (activeExp === 'object') drawObject();
      if (activeExp === 'generative') drawGen();
    });
  });

  const tick = () => {
    if (visible && !document.hidden) {
      if (activeExp === 'particles') drawParticles();
      else if (activeExp === 'object') drawObject();
      else if (activeExp === 'generative') drawGen();
    }
    if (!reducedMotion) requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
    }, { threshold: 0.05 });
    obs.observe(section);
  }

  if (!reducedMotion) requestAnimationFrame(tick);
};
