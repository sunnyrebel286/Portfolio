const projectData = {
  typesider: {
    title: 'TypeSider Platform',
    tag: 'Live Production Platform',
    img: 'assets/images/typesider.webp',
    width: 1024,
    height: 550,
    alt: 'TypeSider live interface showing Tyzaps balance, reward coins, and brand vouchers',
    desc: 'Production dashboard view of TypeSider gift-card rewards ecosystem. Features rolling-window eligibility checks, Tyzaps coin balance, and dual-server time-synchronized voucher expiry.',
    link: '#experience',
    linkText: 'Read Experience Details',
  },
  hoossh: {
    title: 'Hoossh CRM & Field Sales',
    tag: 'Enterprise SaaS Platform',
    img: 'assets/images/hoossh.webp',
    width: 1400,
    height: 764,
    alt: 'Hoossh business analytics and field sales tracking dashboard',
    desc: 'Official preview of the Hoossh enterprise sales suite showcasing desktop and mobile sales tracking, analytics, and reporting powered by SQL Server and ASP.NET MVC.',
    link: 'https://www.hoossh.com/web/homeweb',
    linkText: 'Visit Official Hoossh Site',
  },
  weathersense: {
    title: 'WeatherSense Tracker',
    tag: 'Deployed React Application',
    img: 'assets/images/weathersense.webp',
    width: 1174,
    height: 707,
    alt: 'WeatherSense India weather tracker dashboard preview',
    desc: 'Live deployed preview of WeatherSense on Vercel showing city lookups across Indian metros, condition indicators, dynamic gradients, and a simulated 3-day forecast.',
    link: 'https://weather-sense-eight.vercel.app/',
    linkText: 'Open Live Application',
  },
};

export const initLightbox = () => {
  const lightboxModal = document.querySelector('#project-lightbox');
  if (!lightboxModal) return;

  const lightboxBackdrop = document.querySelector('#lightbox-backdrop');
  const lightboxCloseBtn = document.querySelector('#lightbox-close-btn');
  const lightboxBtnClose = document.querySelector('#lightbox-btn-close');
  const lightboxImg = document.querySelector('#lightbox-img');
  const lightboxTitle = document.querySelector('#lightbox-title');
  const lightboxTag = document.querySelector('#lightbox-tag');
  const lightboxDesc = document.querySelector('#lightbox-desc');
  const lightboxLinkPrimary = document.querySelector('#lightbox-link-primary');

  let lastFocusedElement = null;

  const getFocusable = () =>
    Array.from(
      lightboxModal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
    );

  const openLightbox = (key) => {
    const data = projectData[key];
    if (!data) return;

    lastFocusedElement = document.activeElement;

    if (lightboxImg) {
      lightboxImg.src = data.img;
      lightboxImg.alt = data.alt;
      lightboxImg.width = data.width;
      lightboxImg.height = data.height;
    }
    if (lightboxTitle) lightboxTitle.textContent = data.title;
    if (lightboxTag) lightboxTag.textContent = data.tag;
    if (lightboxDesc) lightboxDesc.textContent = data.desc;
    if (lightboxLinkPrimary) {
      lightboxLinkPrimary.href = data.link;
      lightboxLinkPrimary.textContent = data.linkText;
      if (data.link.startsWith('http')) {
        lightboxLinkPrimary.setAttribute('target', '_blank');
        lightboxLinkPrimary.setAttribute('rel', 'noopener noreferrer');
      } else {
        lightboxLinkPrimary.removeAttribute('target');
        lightboxLinkPrimary.removeAttribute('rel');
      }
    }

    lightboxModal.removeAttribute('hidden');
    document.body.classList.add('is-modal-open');
    lightboxCloseBtn?.focus();
  };

  const closeLightbox = () => {
    lightboxModal.setAttribute('hidden', '');
    document.body.classList.remove('is-modal-open');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  };

  document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openLightbox(trigger.getAttribute('data-lightbox'));
    });
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(trigger.getAttribute('data-lightbox'));
      }
    });
  });

  lightboxCloseBtn?.addEventListener('click', closeLightbox);
  lightboxBtnClose?.addEventListener('click', closeLightbox);
  lightboxBackdrop?.addEventListener('click', closeLightbox);
  lightboxLinkPrimary?.addEventListener('click', () => {
    if (lightboxLinkPrimary.getAttribute('href')?.startsWith('#')) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (lightboxModal.hasAttribute('hidden')) return;

    if (e.key === 'Escape') {
      closeLightbox();
      return;
    }

    if (e.key === 'Tab') {
      const focusable = getFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
};
