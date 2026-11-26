const root = document.documentElement;
const themeButton = document.querySelector('#theme-toggle');
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-nav');
const systemThemePreference = window.matchMedia('(prefers-color-scheme: dark)');

const updateThemeControl = () => {
  const isDark = root.dataset.theme === 'dark';
  const nextTheme = isDark ? 'light' : 'dark';
  themeButton.setAttribute('aria-label', `Switch to ${nextTheme} theme`);
  themeButton.querySelector('.theme-label').textContent = isDark ? 'Light' : 'Dark';
  themeButton.querySelector('.theme-icon').textContent = isDark ? '☼' : '☾';
  document.querySelector('meta[name="theme-color"]').content = isDark ? '#0B1020' : '#F7F7F4';
};

const savedTheme = localStorage.getItem('portfolio-theme');
let hasSavedTheme = savedTheme === 'dark' || savedTheme === 'light';
const applyTheme = (theme) => {
  root.dataset.theme = theme;
  updateThemeControl();
};

if (!hasSavedTheme) {
  applyTheme(systemThemePreference.matches ? 'dark' : 'light');
}

updateThemeControl();
themeButton.addEventListener('click', () => {
  const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('portfolio-theme', nextTheme);
  hasSavedTheme = true;
  applyTheme(nextTheme);
});

systemThemePreference.addEventListener('change', (event) => {
  if (!hasSavedTheme) applyTheme(event.matches ? 'dark' : 'light');
});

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
  if (menuButton.getAttribute('aria-expanded') === 'true'
      && !navigation.contains(event.target)
      && !menuButton.contains(event.target)) {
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

document.querySelector('#current-year').textContent = new Date().getFullYear();

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealElements = document.querySelectorAll(
  '.hero-portrait-wrap, .about-intro, .section-heading, .section-heading-row > div',
);

if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

  revealElements.forEach((element) => {
    element.classList.add('reveal-on-scroll');
    revealObserver.observe(element);
  });
}

if ('IntersectionObserver' in window) {
  const sectionLinks = new Map(
    Array.from(navigation.querySelectorAll('a[href^="#"]'))
      .map((link) => [document.querySelector(link.getAttribute('href')), link])
      .filter(([section]) => section),
  );
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        sectionLinks.forEach((link) => link.removeAttribute('aria-current'));
        sectionLinks.get(entry.target)?.setAttribute('aria-current', 'location');
      }
    });
  }, { rootMargin: '-22% 0px -68% 0px' });

  sectionLinks.forEach((_, section) => sectionObserver.observe(section));
}

/* ==========================================================================
   Toast Notification System
   ========================================================================== */
const toastElement = document.querySelector('#toast');
let toastTimer = null;

const showToast = (message = 'Copied to clipboard!') => {
  if (!toastElement) return;
  const messageEl = toastElement.querySelector('.toast-message');
  if (messageEl) messageEl.textContent = message;

  toastElement.removeAttribute('aria-hidden');
  toastElement.classList.add('is-visible');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastElement.classList.remove('is-visible');
    toastElement.setAttribute('aria-hidden', 'true');
  }, 2800);
};

/* ==========================================================================
   Scroll Progress & Back to Top
   ========================================================================== */
const progressBar = document.querySelector('#scroll-progress');
const backToTopBtn = document.querySelector('#back-to-top');

const updateScrollMetrics = () => {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollPercent = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

  if (progressBar) {
    progressBar.style.width = `${scrollPercent}%`;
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

/* ==========================================================================
   Typewriter Effect
   ========================================================================== */
const typewriterEl = document.querySelector('#typewriter-text');
if (typewriterEl && !prefersReducedMotion) {
  let words = [];
  try {
    words = JSON.parse(typewriterEl.getAttribute('data-words')) || [];
  } catch (err) {
    words = ['ASP.NET Core Web APIs', 'REST APIs & Architecture', 'Database & Query Optimization'];
  }

  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  const type = () => {
    const currentWord = words[wordIndex % words.length];

    if (isDeleting) {
      typewriterEl.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typewriterEl.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
    }

    let delay = isDeleting ? 45 : 90;

    if (!isDeleting && charIndex === currentWord.length) {
      delay = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex++;
      delay = 400;
    }

    setTimeout(type, delay);
  };

  setTimeout(type, 600);
}

/* ==========================================================================
   Hero Canvas Background (Constellation Nodes)
   ========================================================================== */
const canvas = document.querySelector('#hero-canvas');
if (canvas && !prefersReducedMotion) {
  const ctx = canvas.getContext('2d');
  let animationFrameId;
  let isCanvasActive = true;
  let width = (canvas.width = canvas.offsetWidth);
  let height = (canvas.height = canvas.offsetHeight);

  const resizeCanvas = () => {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
  };
  window.addEventListener('resize', resizeCanvas, { passive: true });

  const numParticles = Math.min(48, Math.floor((width * height) / 16000));
  const particles = [];
  const mouse = { x: -1000, y: -1000 };

  for (let i = 0; i < numParticles; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      radius: Math.random() * 1.6 + 0.8,
    });
  }

  const heroSection = document.querySelector('#home');
  if (heroSection) {
    heroSection.addEventListener('pointermove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    }, { passive: true });

    heroSection.addEventListener('pointerleave', () => {
      mouse.x = -1000;
      mouse.y = -1000;
    }, { passive: true });
  }

  const renderParticles = () => {
    if (!isCanvasActive) return;
    ctx.clearRect(0, 0, width, height);

    const isDark = root.dataset.theme === 'dark';
    const pointColor = isDark ? 'rgba(191, 215, 255, 0.65)' : 'rgba(65, 105, 255, 0.45)';
    const lineColor = isDark ? 'rgba(65, 105, 255, 0.15)' : 'rgba(65, 105, 255, 0.09)';

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      // Mouse gentle interaction
      const dxMouse = mouse.x - p.x;
      const dyMouse = mouse.y - p.y;
      const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
      if (distMouse < 120) {
        p.x -= (dxMouse / distMouse) * 0.8;
        p.y -= (dyMouse / distMouse) * 0.8;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = pointColor;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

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
    const canvasObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isCanvasActive = entry.isIntersecting && !document.hidden;
        if (isCanvasActive) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = requestAnimationFrame(renderParticles);
        }
      });
    }, { threshold: 0.05 });
    canvasObserver.observe(heroSection);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        isCanvasActive = false;
        cancelAnimationFrame(animationFrameId);
      } else {
        isCanvasActive = true;
        cancelAnimationFrame(animationFrameId);
        animationFrameId = requestAnimationFrame(renderParticles);
      }
    });
  } else {
    animationFrameId = requestAnimationFrame(renderParticles);
  }
}

/* ==========================================================================
   Clipboard Helper with Fallback
   ========================================================================== */
const copyToClipboard = async (text) => {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {}
  }
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    textArea.remove();
    return successful;
  } catch (err) {
    return false;
  }
};

/* ==========================================================================
   Code Terminal Showcase
   ========================================================================== */
const terminalTabs = document.querySelectorAll('.terminal-tab');
const terminalPanes = document.querySelectorAll('.terminal-pane');
const copyCodeBtn = document.querySelector('#copy-code-btn');
const runApiBtn = document.querySelector('#run-api-test-btn');
const apiOutput = document.querySelector('#terminal-api-output');

if (terminalTabs.length && terminalPanes.length) {
  terminalTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetPane = tab.getAttribute('data-tab');
      terminalTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      terminalPanes.forEach((p) => p.classList.remove('is-active'));

      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      const activePane = document.querySelector(`.terminal-pane[data-pane="${targetPane}"]`);
      if (activePane) activePane.classList.add('is-active');
    });
  });
}

if (copyCodeBtn) {
  copyCodeBtn.addEventListener('click', async () => {
    const activeCodeBlock = document.querySelector('.terminal-pane.is-active .code-block');
    if (!activeCodeBlock) return;
    const copied = await copyToClipboard(activeCodeBlock.innerText || activeCodeBlock.textContent);
    if (copied) {
      const copyTextEl = copyCodeBtn.querySelector('.copy-code-text');
      if (copyTextEl) copyTextEl.textContent = 'Copied!';
      showToast('✓ Architecture snippet copied!');
      setTimeout(() => {
        if (copyTextEl) copyTextEl.textContent = 'Copy';
      }, 2000);
    } else {
      showToast('Unable to copy to clipboard');
    }
  });
}

/* ==========================================================================
   Architecture Pipeline Request Simulation
   ========================================================================== */
if (runApiBtn && apiOutput) {
  let isSimulating = false;
  const flowSteps = document.querySelectorAll('#arch-flow-diagram .flow-step');
  const flowArrows = document.querySelectorAll('#arch-flow-diagram .flow-arrow');

  runApiBtn.addEventListener('click', () => {
    if (isSimulating) return;

    const isHidden = apiOutput.hasAttribute('hidden');
    if (isHidden) {
      isSimulating = true;
      runApiBtn.disabled = true;
      runApiBtn.style.opacity = '0.75';
      runApiBtn.querySelector('span').textContent = '⏳ Executing Request Pipeline...';

      // Reset any active steps
      flowSteps.forEach((s) => s.classList.remove('is-flowing'));
      flowArrows.forEach((a) => a.classList.remove('is-flowing'));

      // Sequential animation: step 1 -> arrow 1 -> step 2 -> arrow 2 -> ...
      const sequence = [
        { el: flowSteps[0], delay: 0 },
        { el: flowArrows[0], delay: 180 },
        { el: flowSteps[1], delay: 350 },
        { el: flowArrows[1], delay: 520 },
        { el: flowSteps[2], delay: 700 },
        { el: flowArrows[2], delay: 880 },
        { el: flowSteps[3], delay: 1050 },
        { el: flowArrows[3], delay: 1220 },
        { el: flowSteps[4], delay: 1400 },
      ];

      sequence.forEach(({ el, delay }) => {
        if (el) {
          setTimeout(() => {
            el.classList.add('is-flowing');
          }, delay);
        }
      });

      setTimeout(() => {
        apiOutput.removeAttribute('hidden');
        runApiBtn.disabled = false;
        runApiBtn.style.opacity = '1';
        runApiBtn.querySelector('span').textContent = '🔄 Re-run Simulation';
        isSimulating = false;
        showToast('✓ Pipeline executed (HTTP 200 OK)');
      }, 1650);
    } else {
      apiOutput.setAttribute('hidden', '');
      flowSteps.forEach((s) => s.classList.remove('is-flowing'));
      flowArrows.forEach((a) => a.classList.remove('is-flowing'));
      runApiBtn.querySelector('span').textContent = '⚡ Run Architecture Simulation';
    }
  });
}

/* ==========================================================================
   Skills Category Filter
   ========================================================================== */
const filterButtons = document.querySelectorAll('.skills-filter-btn');
const skillGroups = document.querySelectorAll('.toolkit-group');

if (filterButtons.length && skillGroups.length) {
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      skillGroups.forEach((group) => {
        const category = group.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          group.classList.remove('is-hidden');
        } else {
          group.classList.add('is-hidden');
        }
      });
    });
  });
}

/* ==========================================================================
   Copy Email Handlers
   ========================================================================== */
document.querySelectorAll('.copy-email-btn').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const email = btn.getAttribute('data-email') || 'sunnyrebel286@gmail.com';
    const copied = await copyToClipboard(email);
    if (copied) {
      showToast(`✓ Copied ${email} to clipboard!`);
    } else {
      window.location.href = `mailto:${email}`;
    }
  });
});

/* ==========================================================================
   Contact Quick Form
   ========================================================================== */
const contactForm = document.querySelector('#quick-contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.querySelector('#contact-name')?.value.trim() || '';
    const email = document.querySelector('#contact-email')?.value.trim() || '';
    const subject = document.querySelector('#contact-subject')?.value.trim() || 'New Portfolio Inquiry';
    const message = document.querySelector('#contact-message')?.value.trim() || '';

    const mailtoBody = encodeURIComponent(
      `Hi Sani,\n\n${message}\n\nFrom: ${name} (${email})`
    );
    const mailtoUrl = `mailto:sunnyrebel286@gmail.com?subject=${encodeURIComponent(subject)}&body=${mailtoBody}`;

    showToast('✓ Opening your email client...');
    setTimeout(() => {
      window.location.href = mailtoUrl;
    }, 400);
  });
}

/* ==========================================================================
   3D Tilt Effect on Project Cards
   ========================================================================== */
if (window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion) {
  const cards = document.querySelectorAll('.featured-project');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -3.5;
      const rotateY = ((x - centerX) / centerX) * 3.5;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ==========================================================================
   Project High-Res Lightbox Modal Controller
   ========================================================================== */
const projectData = {
  typesider: {
    title: 'TypeSider Platform',
    tag: 'Live Production Platform',
    img: 'assets/images/typesider.png',
    alt: 'TypeSider Live Interface showing Tyzaps, reward coins, and brand vouchers',
    desc: 'Production dashboard view of TypeSider gift-card rewards ecosystem. Showcases live Tyzaps points, typing productivity metrics, flash deals, and partner brand voucher campaigns (MyMuse, The Man Company, Loop Earplugs, Croma, Borosil, Dyson, Zepto, ACKO).',
    link: '#experience',
    linkText: 'Read Experience Details ↗',
  },
  hoossh: {
    title: 'Hoossh CRM & Field Sales',
    tag: 'Enterprise SaaS Platform',
    img: 'assets/images/hoossh.png',
    alt: 'Hoossh Business Analytics and sales tracking dashboard',
    desc: 'Official 3D preview of the Hoossh enterprise sales suite. Demonstrates desktop and mobile sales rep tracking, monthly revenue breakdown, active client counts, automated check-ins, and analytics powered by optimized SQL Server queries.',
    link: 'https://www.hoossh.com/web/homeweb',
    linkText: 'Visit Official Hoossh Site ↗',
  },
  weathersense: {
    title: 'WeatherSense – India Weather Tracker',
    tag: 'Deployed React Application',
    img: 'assets/images/weathersense.png',
    alt: 'WeatherSense India Weather Tracker dashboard view',
    desc: 'Live deployed preview of WeatherSense on Vercel. Displays real-time city lookups across Indian metros (New Delhi 38°C, Hot and Hazy), atmospheric condition indicators (40% humidity, 15 km/h wind speed), dynamic weather color gradients, and 3-day meteorological forecast cards.',
    link: 'https://weather-sense-eight.vercel.app/',
    linkText: 'Open Live Application ↗',
  },
};

const lightboxModal = document.querySelector('#project-lightbox');
const lightboxBackdrop = document.querySelector('#lightbox-backdrop');
const lightboxCloseBtn = document.querySelector('#lightbox-close-btn');
const lightboxBtnClose = document.querySelector('#lightbox-btn-close');
const lightboxImg = document.querySelector('#lightbox-img');
const lightboxTitle = document.querySelector('#lightbox-title');
const lightboxTag = document.querySelector('#lightbox-tag');
const lightboxDesc = document.querySelector('#lightbox-desc');
const lightboxLinkPrimary = document.querySelector('#lightbox-link-primary');

let lastFocusedElement = null;

const openLightbox = (key) => {
  const data = projectData[key];
  if (!data || !lightboxModal) return;

  lastFocusedElement = document.activeElement;

  if (lightboxImg) {
    lightboxImg.src = data.img;
    lightboxImg.alt = data.alt;
  }
  if (lightboxTitle) lightboxTitle.textContent = data.title;
  if (lightboxTag) lightboxTag.textContent = data.tag;
  if (lightboxDesc) lightboxDesc.textContent = data.desc;
  if (lightboxLinkPrimary) {
    lightboxLinkPrimary.href = data.link;
    lightboxLinkPrimary.innerHTML = data.linkText;
    if (data.link.startsWith('http')) {
      lightboxLinkPrimary.setAttribute('target', '_blank');
      lightboxLinkPrimary.setAttribute('rel', 'noopener noreferrer');
    } else {
      lightboxLinkPrimary.removeAttribute('target');
      lightboxLinkPrimary.removeAttribute('rel');
    }
  }

  lightboxModal.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
  lightboxCloseBtn?.focus();
};

const closeLightbox = () => {
  if (!lightboxModal) return;
  lightboxModal.setAttribute('hidden', '');
  document.body.style.overflow = '';
  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
};

document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    const key = trigger.getAttribute('data-lightbox');
    openLightbox(key);
  });
  trigger.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const key = trigger.getAttribute('data-lightbox');
      openLightbox(key);
    }
  });
});

lightboxCloseBtn?.addEventListener('click', closeLightbox);
lightboxBtnClose?.addEventListener('click', closeLightbox);
lightboxBackdrop?.addEventListener('click', closeLightbox);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightboxModal && !lightboxModal.hasAttribute('hidden')) {
    closeLightbox();
  }
});

/* ==========================================================================
   Hero Live India Standard Time (IST) Clock
   ========================================================================== */
const heroClockEl = document.querySelector('#hero-live-clock');
if (heroClockEl) {
  const updateIstClock = () => {
    try {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
      heroClockEl.textContent = `${timeStr} IST`;
    } catch (err) {}
  };
  updateIstClock();
  setInterval(updateIstClock, 1000);
}
