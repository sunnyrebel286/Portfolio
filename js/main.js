const STORAGE_KEY = 'portfolio-theme';
const GITHUB_CACHE_KEY = 'portfolio-gh-repos-v1';
const GITHUB_CACHE_TTL_MS = 10 * 60 * 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GITHUB_API_URL = 'https://api.github.com/users/sunnyrebel286/repos?sort=pushed&per_page=20';
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const PREVIEW_DATA = {
  typesider: {
    kicker: 'PROFESSIONAL WORK · LIVE',
    title: 'TypeSider Platform',
    src: 'assets/images/typesider.webp',
    width: 1024,
    height: 550,
    alt: 'TypeSider gift-card rewards platform screenshot',
    caption: 'Gift-card rewards platform built with ASP.NET Core, C#, MySQL, and EF Core. Desktop app is live; mobile app is rolling out.',
    link: 'case-studies/typesider.html',
    linkLabel: 'Read case study',
  },
  hoossh: {
    kicker: 'PROFESSIONAL WORK · 2025 TO 2026',
    title: 'HOOSSH CRM and Field Sales Platform',
    src: 'assets/images/hoossh.webp',
    width: 1400,
    height: 764,
    alt: 'HOOSSH CRM and field sales management platform screenshot',
    caption: 'CRM and field sales management suite for lead tracking, client check-ins, order pipelines, and sales analytics.',
    link: 'case-studies/hoossh.html',
    linkLabel: 'Read case study',
  },
  weathersense: {
    kicker: 'INDEPENDENT PROJECT',
    title: 'WeatherSense',
    src: 'assets/images/weathersense.webp',
    width: 1174,
    height: 707,
    alt: 'WeatherSense weather tracker screenshot',
    caption: 'Weather tracker with multi-city search across Indian cities and a three-day forecast using simulated values.',
    link: 'https://weather-sense-eight.vercel.app/',
    linkLabel: 'Open live demo',
  },
};

let toastTimer = null;

const showToast = (message) => {
  const toast = document.querySelector('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.removeAttribute('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.setAttribute('hidden', '');
  }, 3000);
};

const copyText = async (text) => {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.className = 'sr-only';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
};

const downloadVCard = () => {
  const vcard = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'FN:Sani Kumar',
    'N:Kumar;Sani;;;',
    'TITLE:Backend Developer',
    'ORG:Typesider Pvt. Ltd.',
    'TEL;TYPE=CELL:+91-9570206906',
    'EMAIL;TYPE=INTERNET:sunnyrebel286@gmail.com',
    'URL:https://sunnyrebel286.github.io/Portfolio/',
    'ADR;TYPE=WORK:;;Noida;Uttar Pradesh;;India',
    'END:VCARD',
  ].join('\r\n');

  const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = 'Sani_Kumar.vcf';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  showToast('Saved contact card (Sani_Kumar.vcf)');
};

const toggleThemeState = () => {
  const root = document.documentElement;
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    return;
  }
};

const initTheme = () => {
  const root = document.documentElement;
  const toggle = document.querySelector('#theme-toggle');
  if (!toggle) return;

  const updateButton = () => {
    const isDark = root.dataset.theme !== 'light';
    toggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} theme`);
    const icon = toggle.querySelector('.theme-icon');
    const label = toggle.querySelector('.theme-label');
    if (icon) icon.textContent = isDark ? '☼' : '☾';
    if (label) label.textContent = isDark ? 'Light' : 'Dark';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = isDark ? '#0B1020' : '#F6F5F0';
  };

  let saved = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    saved = null;
  }

  if (saved === 'light' || saved === 'dark') {
    root.dataset.theme = saved;
  } else {
    root.dataset.theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  updateButton();

  toggle.addEventListener('click', () => {
    toggleThemeState();
    updateButton();
  });

  return () => {
    toggleThemeState();
    updateButton();
  };
};

const initNavigation = () => {
  const menuBtn = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#primary-nav');
  if (!menuBtn || !nav) return;

  const closeMenu = () => {
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open navigation menu');
    nav.classList.remove('is-open');
  };

  menuBtn.addEventListener('click', () => {
    const open = menuBtn.getAttribute('aria-expanded') === 'true';
    if (open) closeMenu();
    else {
      menuBtn.setAttribute('aria-expanded', 'true');
      menuBtn.setAttribute('aria-label', 'Close navigation menu');
      nav.classList.add('is-open');
    }
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuBtn.focus();
    }
  });

  window.matchMedia('(min-width: 1100px)').addEventListener('change', (event) => {
    if (event.matches) closeMenu();
  });

  if ('IntersectionObserver' in window) {
    const dots = new Map(
      Array.from(document.querySelectorAll('.section-dot'))
        .map((a) => [document.querySelector(a.getAttribute('href')), a])
        .filter(([sec]) => Boolean(sec)),
    );
    const links = new Map(
      Array.from(nav.querySelectorAll('a[href^="#"]'))
        .map((a) => [document.querySelector(a.getAttribute('href')), a])
        .filter(([section]) => Boolean(section)),
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            links.forEach((a) => a.removeAttribute('aria-current'));
            links.get(entry.target)?.setAttribute('aria-current', 'location');
            dots.forEach((a) => a.classList.remove('is-active'));
            dots.get(entry.target)?.classList.add('is-active');
          }
        });
      },
      { rootMargin: '-25% 0px -65% 0px' },
    );
    links.forEach((_, section) => observer.observe(section));
  }
};

const initScrollUi = () => {
  const bar = document.querySelector('#scroll-progress');
  const update = () => {
    if (!bar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = `scaleX(${ratio})`;
  };
  window.addEventListener('scroll', update, { passive: true });
  update();

  if (!REDUCED_MOTION && 'IntersectionObserver' in window) {
    const targets = document.querySelectorAll('.section-header, .about-heading, .credentials-layout > div');
    const rev = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 },
    );
    targets.forEach((el) => {
      el.classList.add('reveal');
      rev.observe(el);
    });
  }
};

const initIstClock = () => {
  const clockEl = document.querySelector('#hero-live-clock');
  if (!clockEl) return;
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  const render = () => {
    clockEl.textContent = `${formatter.format(new Date())} IST`;
  };
  render();
  setInterval(render, 1000);
};

const initTypewriter = () => {
  const el = document.querySelector('#typewriter-text');
  if (!el || REDUCED_MOTION) return;
  let words = ['ASP.NET Core Web APIs', 'REST APIs and Architecture', 'Database and Query Optimization'];
  try {
    const parsed = JSON.parse(el.getAttribute('data-words') || '[]');
    if (Array.isArray(parsed) && parsed.length > 0) words = parsed;
  } catch {
    words = ['ASP.NET Core Web APIs', 'REST APIs and Architecture', 'Database and Query Optimization'];
  }
  let wordIndex = 0;
  let charIndex = words[0].length;
  let deleting = true;
  const tick = () => {
    const word = words[wordIndex % words.length];
    charIndex += deleting ? -1 : 1;
    el.textContent = word.slice(0, charIndex);
    let delay = deleting ? 45 : 85;
    if (!deleting && charIndex === word.length) {
      delay = 1900;
      deleting = true;
    } else if (deleting && charIndex === 0) {
      deleting = false;
      wordIndex += 1;
      delay = 350;
    }
    setTimeout(tick, delay);
  };
  setTimeout(tick, 1800);
};

const initSkillFilters = () => {
  const tabs = document.querySelectorAll('.filter-tab');
  const cards = document.querySelectorAll('.skill-card');
  if (!tabs.length || !cards.length) return;
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.getAttribute('data-filter');
      tabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-pressed', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-pressed', 'true');
      cards.forEach((card) => {
        const match = filter === 'all' || card.getAttribute('data-category') === filter;
        if (match) card.removeAttribute('hidden');
        else card.setAttribute('hidden', '');
      });
    });
  });
};

const initArchitectureShowcase = () => {
  const tabs = document.querySelectorAll('.code-tab');
  const panes = document.querySelectorAll('.code-pane');
  const copyBtn = document.querySelector('#copy-code-btn');
  const runBtn = document.querySelector('#run-sim-btn');
  const output = document.querySelector('#sim-output');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.getAttribute('data-tab');
      tabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      panes.forEach((p) => {
        p.classList.remove('is-active');
        p.setAttribute('hidden', '');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      const target = document.querySelector(`.code-pane[data-pane="${key}"]`);
      if (target) {
        target.removeAttribute('hidden');
        target.classList.add('is-active');
      }
    });
  });

  copyBtn?.addEventListener('click', async () => {
    const activeCode = document.querySelector('.code-pane.is-active code');
    if (!activeCode) return;
    const copied = await copyText(activeCode.textContent || '');
    copyBtn.textContent = copied ? 'Copied' : 'Copy';
    showToast(copied ? 'Code sample copied' : 'Unable to copy code sample');
    setTimeout(() => {
      copyBtn.textContent = 'Copy';
    }, 2000);
  });

  if (runBtn && output) {
    let running = false;
    const nodes = document.querySelectorAll('#arch-flow .flow-node');
    const arrows = document.querySelectorAll('#arch-flow .flow-arrow');

    runBtn.addEventListener('click', () => {
      if (running) return;
      if (!output.hasAttribute('hidden')) {
        output.setAttribute('hidden', '');
        nodes.forEach((n) => n.classList.remove('is-flowing'));
        arrows.forEach((a) => a.classList.remove('is-flowing'));
        runBtn.textContent = 'Run Architecture Simulation';
        return;
      }
      running = true;
      runBtn.disabled = true;
      runBtn.textContent = 'Running simulation…';
      nodes.forEach((n) => n.classList.remove('is-flowing'));
      arrows.forEach((a) => a.classList.remove('is-flowing'));

      const sequence = [nodes[0], arrows[0], nodes[1], arrows[1], nodes[2], arrows[2], nodes[3], arrows[3], nodes[4]];
      if (REDUCED_MOTION) {
        sequence.forEach((el) => el?.classList.add('is-flowing'));
        output.removeAttribute('hidden');
        runBtn.disabled = false;
        runBtn.textContent = 'Reset Simulation';
        running = false;
        showToast('Sample trace ready (HTTP 200 OK)');
        return;
      }
      sequence.forEach((el, index) => setTimeout(() => el?.classList.add('is-flowing'), index * 140));
      setTimeout(() => {
        output.removeAttribute('hidden');
        runBtn.disabled = false;
        runBtn.textContent = 'Reset Simulation';
        running = false;
        showToast('Sample trace ready (HTTP 200 OK)');
      }, sequence.length * 140 + 120);
    });
  }
};

const initLightbox = () => {
  const modal = document.querySelector('#lightbox');
  if (!modal) return;
  const backdrop = document.querySelector('#lightbox-backdrop');
  const closeBtn = document.querySelector('#lightbox-close');
  const dismissBtn = document.querySelector('#lightbox-dismiss');
  const kicker = document.querySelector('#lightbox-kicker');
  const title = document.querySelector('#lightbox-title');
  const image = document.querySelector('#lightbox-image');
  const caption = document.querySelector('#lightbox-caption');
  const link = document.querySelector('#lightbox-link');
  let lastTrigger = null;

  const closeModal = () => {
    modal.setAttribute('hidden', '');
    document.body.classList.remove('is-modal-open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  };

  const openModal = (key, trigger) => {
    const item = PREVIEW_DATA[key];
    if (!item) return;
    lastTrigger = trigger || document.activeElement;
    if (kicker) kicker.textContent = item.kicker;
    if (title) title.textContent = item.title;
    if (image) {
      image.src = item.src;
      image.width = item.width;
      image.height = item.height;
      image.alt = item.alt;
    }
    if (caption) caption.textContent = item.caption;
    if (link) {
      if (item.link) {
        link.href = item.link;
        link.textContent = item.linkLabel;
        if (item.link.startsWith('http')) {
          link.setAttribute('target', '_blank');
          link.setAttribute('rel', 'noopener noreferrer');
        } else {
          link.removeAttribute('target');
          link.removeAttribute('rel');
        }
        link.removeAttribute('hidden');
      } else {
        link.setAttribute('hidden', '');
      }
    }
    modal.removeAttribute('hidden');
    document.body.classList.add('is-modal-open');
    closeBtn?.focus();
  };

  document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', () => openModal(trigger.getAttribute('data-lightbox'), trigger));
  });
  closeBtn?.addEventListener('click', closeModal);
  dismissBtn?.addEventListener('click', closeModal);
  backdrop?.addEventListener('click', closeModal);

  document.addEventListener('keydown', (event) => {
    if (modal.hasAttribute('hidden')) return;
    if (event.key === 'Escape') {
      closeModal();
      return;
    }
    if (event.key === 'Tab') {
      const focusable = Array.from(modal.querySelectorAll('a[href]:not([hidden]), button:not([hidden]):not([disabled])'));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
};

const renderLanguageChart = (chartEl, repos) => {
  if (!chartEl) return;
  const counts = {};
  repos.forEach((r) => {
    if (r.language) counts[r.language] = (counts[r.language] || 0) + 1;
  });
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, n]) => sum + n, 0);
  if (!total) return;

  const palette = ['#D8B98A', '#7DD3FC', '#A5B4FC', '#7EE7B8', '#F9A8D4'];
  const svgNs = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNs, 'svg');
  svg.setAttribute('viewBox', '0 0 400 18');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Language share across public repositories: ${entries.map(([k, v]) => `${k} ${Math.round((v / total) * 100)}%`).join(', ')}`);
  svg.setAttribute('class', 'lang-bar-svg');

  let x = 0;
  entries.forEach(([lang, count], idx) => {
    const w = (count / total) * 400;
    const rect = document.createElementNS(svgNs, 'rect');
    rect.setAttribute('x', String(x));
    rect.setAttribute('y', '0');
    rect.setAttribute('width', String(Math.max(2, w)));
    rect.setAttribute('height', '18');
    rect.setAttribute('fill', palette[idx % palette.length]);
    svg.appendChild(rect);
    x += w;
  });

  const legend = document.createElement('ul');
  legend.className = 'lang-legend';
  entries.forEach(([lang, count]) => {
    const li = document.createElement('li');
    li.textContent = `${lang}: ${Math.round((count / total) * 100)}%`;
    legend.appendChild(li);
  });

  chartEl.replaceChildren(svg, legend);
  chartEl.removeAttribute('hidden');
};

const loadGithubRepos = async () => {
  const statusEl = document.querySelector('#github-status');
  const gridEl = document.querySelector('#github-repo-grid');
  const chartEl = document.querySelector('#github-chart');
  if (!statusEl || !gridEl) return;

  let repos = null;
  try {
    const raw = sessionStorage.getItem(GITHUB_CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw);
      if (Date.now() - cached.savedAt < GITHUB_CACHE_TTL_MS && Array.isArray(cached.repos)) {
        repos = cached.repos;
      }
    }
  } catch {
    repos = null;
  }

  try {
    if (!repos) {
      const response = await fetch(GITHUB_API_URL, { headers: { Accept: 'application/vnd.github+json' } });
      if (!response.ok) throw new Error(`GitHub API returned HTTP ${response.status}.`);
      const payload = await response.json();
      if (!Array.isArray(payload)) throw new Error('Unexpected response format from GitHub API.');
      repos = payload.filter((repo) => repo && !repo.fork);
      try {
        sessionStorage.setItem(GITHUB_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), repos }));
      } catch {
        void 0;
      }
    }

    if (repos.length === 0) {
      statusEl.textContent = 'No public non-fork repositories were returned. View profile on github.com/sunnyrebel286.';
      return;
    }

    renderLanguageChart(chartEl, repos);

    const fragment = document.createDocumentFragment();
    repos.slice(0, 3).forEach((repo) => {
      const card = document.createElement('article');
      card.className = 'repo-card';

      const top = document.createElement('div');
      top.className = 'repo-card-top';

      const heading = document.createElement('h3');
      const anchor = document.createElement('a');
      anchor.href = repo.html_url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.textContent = repo.name;
      heading.appendChild(anchor);
      top.appendChild(heading);

      if (repo.language) {
        const lang = document.createElement('span');
        lang.className = 'repo-lang';
        lang.textContent = repo.language;
        top.appendChild(lang);
      }

      const desc = document.createElement('p');
      desc.textContent = repo.description || 'Public repository on GitHub.';

      card.append(top, desc);
      fragment.appendChild(card);
    });

    gridEl.replaceChildren(fragment);
    gridEl.removeAttribute('hidden');
    statusEl.setAttribute('hidden', '');
  } catch (err) {
    statusEl.classList.add('is-error');
    const link = document.createElement('a');
    link.href = 'https://github.com/sunnyrebel286';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'View repositories on GitHub';
    statusEl.replaceChildren(document.createTextNode(`Could not load repositories (${err.message}). `), link);
  }
};

const initContactForm = () => {
  const copyBtn = document.querySelector('#copy-email-btn');
  copyBtn?.addEventListener('click', async () => {
    const email = copyBtn.getAttribute('data-email') || 'sunnyrebel286@gmail.com';
    const copied = await copyText(email);
    showToast(copied ? `Copied ${email}` : `Email: ${email}`);
  });

  document.querySelectorAll('.save-contact-btn').forEach((btn) => {
    btn.addEventListener('click', downloadVCard);
  });

  document.querySelector('#resume-print-btn')?.addEventListener('click', () => {
    window.print();
  });

  const form = document.querySelector('#contact-form');
  if (!form) return;

  const fields = [
    { input: document.querySelector('#contact-name'), error: document.querySelector('#name-error'), validate: (v) => (v.length >= 2 ? '' : 'Please enter your name.') },
    { input: document.querySelector('#contact-email'), error: document.querySelector('#email-error'), validate: (v) => (EMAIL_PATTERN.test(v) ? '' : 'Please enter a valid email address.') },
    { input: document.querySelector('#contact-subject'), error: document.querySelector('#subject-error'), validate: (v) => (v.length >= 3 ? '' : 'Please enter a subject.') },
    { input: document.querySelector('#contact-message'), error: document.querySelector('#message-error'), validate: (v) => (v.length >= 10 ? '' : 'Please write at least 10 characters.') },
  ];
  const feedback = document.querySelector('#form-feedback');

  const setError = (field, message) => {
    if (!field.input || !field.error) return;
    if (message) {
      field.input.setAttribute('aria-invalid', 'true');
      field.error.textContent = message;
      field.error.removeAttribute('hidden');
    } else {
      field.input.removeAttribute('aria-invalid');
      field.error.textContent = '';
      field.error.setAttribute('hidden', '');
    }
  };

  fields.forEach((field) => {
    field.input?.addEventListener('input', () => {
      setError(field, '');
      if (feedback) feedback.textContent = '';
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let firstInvalid = null;
    fields.forEach((field) => {
      const message = field.validate(field.input?.value.trim() || '');
      setError(field, message);
      if (message && !firstInvalid) firstInvalid = field.input;
    });
    if (firstInvalid) {
      if (feedback) feedback.textContent = 'Please fix the highlighted fields before opening your email draft.';
      firstInvalid.focus();
      return;
    }
    const name = fields[0].input.value.trim();
    const email = fields[1].input.value.trim();
    const subject = fields[2].input.value.trim();
    const message = fields[3].input.value.trim();
    const body = `Hi Sani,\n\n${message}\n\nFrom: ${name} (${email})`;
    const mailto = `mailto:sunnyrebel286@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (feedback) feedback.textContent = '';
    showToast('Opening email draft in your mail app…');
    setTimeout(() => {
      window.location.href = mailto;
    }, 300);
  });
};

const initLazyFeatures = (toggleTheme) => {
  const actions = {
    toggleTheme,
    copyEmail: async () => {
      const ok = await copyText('sunnyrebel286@gmail.com');
      showToast(ok ? 'Copied sunnyrebel286@gmail.com' : 'Email: sunnyrebel286@gmail.com');
    },
    saveVCard: downloadVCard,
    downloadResume: () => {
      const a = document.createElement('a');
      a.href = 'assets/documents/Sani_Kumar_Resume.pdf';
      a.download = 'Sani_Kumar_Resume.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
    },
  };

  let rewardsLoaded = false;
  const loadRewards = async () => {
    if (rewardsLoaded) return;
    rewardsLoaded = true;
    const mod = await import('./features/rewards-lab.js');
    mod.initRewardsLab();
  };

  const labEl = document.querySelector('#rewards-lab');
  if (labEl && 'IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          obs.disconnect();
          loadRewards();
        }
      },
      { rootMargin: '250px 0px' },
    );
    obs.observe(labEl);
  } else if (labEl) {
    loadRewards();
  }

  const triggerPalette = async () => {
    const mod = await import('./features/command-palette.js');
    mod.openCommandPalette(actions);
  };

  const triggerTerminal = async () => {
    const mod = await import('./features/terminal.js');
    mod.toggleTerminal(actions);
  };

  let hero3dLoaded = false;
  const loadHero3D = async () => {
    if (hero3dLoaded || !document.querySelector('#hero-3d-canvas')) return;
    hero3dLoaded = true;
    const mod = await import('./features/hero-3d.js');
    mod.initHero3D(REDUCED_MOTION);
  };
  loadHero3D();

  import('./features/spatial-3d.js').then((mod) => {
    mod.initSpatial3D(REDUCED_MOTION);
  });

  let pgLoaded = false;
  const loadPlayground = async () => {
    if (pgLoaded) return;
    pgLoaded = true;
    const mod = await import('./features/playground.js');
    mod.initPlayground();
  };
  const pgEl = document.querySelector('#playground');
  if (pgEl && 'IntersectionObserver' in window) {
    const pgObs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          pgObs.disconnect();
          loadPlayground();
        }
      },
      { rootMargin: '250px 0px' },
    );
    pgObs.observe(pgEl);
  } else if (pgEl) {
    loadPlayground();
  }

  document.querySelector('#palette-trigger')?.addEventListener('click', triggerPalette);
  document.querySelector('#terminal-trigger')?.addEventListener('click', triggerTerminal);

  document.addEventListener('keydown', (event) => {
    const tag = (event.target?.tagName || '').toLowerCase();
    const editing = tag === 'input' || tag === 'textarea' || event.target?.isContentEditable;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      triggerPalette();
    } else if (event.key === '`' && !editing && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      triggerTerminal();
    }
  });
};

const registerServiceWorker = () => {
  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      const swUrl = new URL('../sw.js', import.meta.url).href;
      navigator.serviceWorker.register(swUrl).catch(() => void 0);
    });
  }
};

const toggleTheme = initTheme() || toggleThemeState;
initNavigation();
initScrollUi();
initIstClock();
initTypewriter();
initSkillFilters();
initArchitectureShowcase();
initLightbox();
loadGithubRepos();
initContactForm();
initLazyFeatures(toggleTheme);
registerServiceWorker();
