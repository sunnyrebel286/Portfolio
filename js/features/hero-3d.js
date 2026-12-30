const GOLDEN = (1 + Math.sqrt(5)) / 2;

const normalize = ([x, y, z]) => {
  const len = Math.hypot(x, y, z) || 1;
  return [x / len, y / len, z / len];
};

const createIcosahedron = () => {
  const raw = [
    [-1, GOLDEN, 0], [1, GOLDEN, 0], [-1, -GOLDEN, 0], [1, -GOLDEN, 0],
    [0, -1, GOLDEN], [0, 1, GOLDEN], [0, -1, -GOLDEN], [0, 1, -GOLDEN],
    [GOLDEN, 0, -1], [GOLDEN, 0, 1], [-GOLDEN, 0, -1], [-GOLDEN, 0, 1],
  ];
  const vertices = raw.map(normalize);
  const edges = [];
  for (let i = 0; i < vertices.length; i += 1) {
    for (let j = i + 1; j < vertices.length; j += 1) {
      const d = Math.hypot(
        vertices[i][0] - vertices[j][0],
        vertices[i][1] - vertices[j][1],
        vertices[i][2] - vertices[j][2],
      );
      if (d < 1.1) edges.push([i, j]);
    }
  }
  return { vertices, edges };
};

const createRing = (segments, radius, tiltX, tiltZ) => {
  const pts = [];
  const cosX = Math.cos(tiltX);
  const sinX = Math.sin(tiltX);
  const cosZ = Math.cos(tiltZ);
  const sinZ = Math.sin(tiltZ);
  for (let i = 0; i < segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    const x0 = Math.cos(a) * radius;
    const z0 = Math.sin(a) * radius;
    const y1 = -z0 * sinX;
    const z1 = z0 * cosX;
    const x2 = x0 * cosZ - y1 * sinZ;
    const y2 = x0 * sinZ + y1 * cosZ;
    pts.push([x2, y2, z1]);
  }
  return pts;
};

const rotatePoint = ([x, y, z], rx, ry) => {
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = x * cosY + z * sinY;
  const z1 = -x * sinY + z * cosY;
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;
  return [x1, y2, z2];
};

export const initHero3D = (reducedMotion) => {
  const canvas = document.querySelector('#hero-3d-canvas');
  const hero = document.querySelector('#home');
  if (!canvas || !hero) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const ico = createIcosahedron();
  const ringA = createRing(64, 1.48, 0.55, 0.28);
  const ringB = createRing(56, 1.82, -0.68, -0.4);
  const particles = Array.from({ length: 42 }, (_, idx) => {
    const phi = Math.acos(1 - (2 * (idx + 0.5)) / 42);
    const theta = Math.PI * (1 + Math.sqrt(5)) * idx;
    const r = 1.65 + (idx % 5) * 0.22;
    return [
      Math.sin(phi) * Math.cos(theta) * r,
      Math.cos(phi) * r,
      Math.sin(phi) * Math.sin(theta) * r,
    ];
  });

  let width = 0;
  let height = 0;
  let dpr = 1;
  let active = true;
  let rafId = null;
  let targetMouseX = 0;
  let targetMouseY = 0;
  let smoothMouseX = 0;
  let smoothMouseY = 0;
  let scrollTilt = 0;
  let angle = 0.4;

  const resize = () => {
    const rect = hero.getBoundingClientRect();
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const project = ([x, y, z], cx, cy, scale) => {
    const depth = 4.2 + z;
    const factor = scale / Math.max(1.2, depth);
    return [cx + x * factor, cy + y * factor, z];
  };

  const drawFrame = () => {
    ctx.clearRect(0, 0, width, height);
    smoothMouseX += (targetMouseX - smoothMouseX) * 0.06;
    smoothMouseY += (targetMouseY - smoothMouseY) * 0.06;

    const isWide = width >= 860;
    const cx = isWide ? width * 0.72 : width * 0.5;
    const cy = isWide ? height * 0.52 : height * 0.58;
    const scale = Math.min(width, height) * (isWide ? 1.08 : 0.92);
    const rx = 0.34 + smoothMouseY * 0.28 + scrollTilt;
    const ry = angle + smoothMouseX * 0.42;

    const halo = ctx.createRadialGradient(cx, cy, scale * 0.03, cx, cy, scale * 0.62);
    halo.addColorStop(0, 'rgba(79, 140, 255, 0.20)');
    halo.addColorStop(0.55, 'rgba(226, 195, 145, 0.08)');
    halo.addColorStop(1, 'rgba(8, 12, 23, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);

    const drawRing = (pts, rotMul, stroke) => {
      ctx.beginPath();
      pts.forEach((pt, idx) => {
        const r = rotatePoint(pt, rx * 0.8, ry * rotMul);
        const [px, py] = project(r, cx, cy, scale);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    };

    drawRing(ringA, -0.7, 'rgba(79, 140, 255, 0.34)');
    drawRing(ringB, 0.45, 'rgba(226, 195, 145, 0.24)');

    particles.forEach((pt, idx) => {
      const r = rotatePoint(pt, rx * 0.6, ry * (idx % 2 === 0 ? 0.55 : -0.35));
      const [px, py, pz] = project(r, cx, cy, scale);
      const alpha = Math.max(0.18, Math.min(0.85, (1.8 - pz) * 0.28));
      const rad = Math.max(1, 2.4 - pz * 0.5);
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fillStyle = idx % 3 === 0 ? `rgba(226, 195, 145, ${alpha})` : `rgba(125, 211, 252, ${alpha})`;
      ctx.fill();
    });

    const projected = ico.vertices.map((v) => project(rotatePoint(v, rx, ry), cx, cy, scale));
    ico.edges.forEach(([a, b]) => {
      const [ax, ay, az] = projected[a];
      const [bx, by, bz] = projected[b];
      const avgZ = (az + bz) / 2;
      const alpha = Math.max(0.16, Math.min(0.78, 0.52 - avgZ * 0.24));
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = avgZ < 0 ? `rgba(125, 211, 252, ${alpha})` : `rgba(226, 195, 145, ${alpha * 0.8})`;
      ctx.lineWidth = avgZ < 0 ? 1.45 : 0.9;
      ctx.stroke();
    });

    projected.forEach(([px, py, pz]) => {
      const r = Math.max(1.8, 3.6 - pz * 1.1);
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fillStyle = pz < 0 ? '#E2C391' : 'rgba(79, 140, 255, 0.65)';
      ctx.fill();
    });
  };

  const loop = () => {
    if (!active || reducedMotion) return;
    angle += 0.0045;
    drawFrame();
    rafId = requestAnimationFrame(loop);
  };

  resize();
  drawFrame();

  window.addEventListener('resize', () => {
    resize();
    if (reducedMotion || !active) drawFrame();
  }, { passive: true });

  window.addEventListener('scroll', () => {
    scrollTilt = Math.min(0.45, window.scrollY / 900);
    if (reducedMotion) drawFrame();
  }, { passive: true });

  hero.addEventListener('pointermove', (event) => {
    const rect = hero.getBoundingClientRect();
    targetMouseX = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    targetMouseY = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
  }, { passive: true });

  hero.addEventListener('pointerleave', () => {
    targetMouseX = 0;
    targetMouseY = 0;
  }, { passive: true });

  if (!reducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      active = entries.some((e) => e.isIntersecting) && !document.hidden;
      if (rafId) cancelAnimationFrame(rafId);
      if (active) rafId = requestAnimationFrame(loop);
    }, { threshold: 0.05 });
    observer.observe(hero);

    document.addEventListener('visibilitychange', () => {
      if (rafId) cancelAnimationFrame(rafId);
      active = !document.hidden;
      if (active) rafId = requestAnimationFrame(loop);
    });
  } else if (!reducedMotion) {
    rafId = requestAnimationFrame(loop);
  }
};
