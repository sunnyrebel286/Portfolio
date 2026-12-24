const buildCommands = (actions) => [
  { label: 'Go to About', group: 'Section', run: () => { window.location.hash = '#about'; } },
  { label: 'Go to Skills', group: 'Section', run: () => { window.location.hash = '#skills'; } },
  { label: 'Go to Architecture', group: 'Section', run: () => { window.location.hash = '#architecture'; } },
  { label: 'Go to Interactive Rewards Lab', group: 'Section', run: () => { window.location.hash = '#rewards-lab'; } },
  { label: 'Go to Projects', group: 'Section', run: () => { window.location.hash = '#projects'; } },
  { label: 'Go to GitHub Repositories', group: 'Section', run: () => { window.location.hash = '#github'; } },
  { label: 'Go to Experience', group: 'Section', run: () => { window.location.hash = '#experience'; } },
  { label: 'Go to Education', group: 'Section', run: () => { window.location.hash = '#education'; } },
  { label: 'Go to Contact', group: 'Section', run: () => { window.location.hash = '#contact'; } },
  { label: 'Open TypeSider Case Study', group: 'Project', run: () => { window.location.href = 'case-studies/typesider.html'; } },
  { label: 'Open HOOSSH Case Study', group: 'Project', run: () => { window.location.href = 'case-studies/hoossh.html'; } },
  { label: 'Open Print-Ready Resume', group: 'Action', run: () => { window.location.href = 'resume.html'; } },
  { label: 'Download Resume PDF', group: 'Action', run: () => { actions.downloadResume(); } },
  { label: 'Copy Email Address', group: 'Action', run: () => { actions.copyEmail(); } },
  { label: 'Save Contact (.vcf)', group: 'Action', run: () => { actions.saveVCard(); } },
  { label: 'Toggle Light / Dark Theme', group: 'Action', run: () => { actions.toggleTheme(); } },
  { label: 'Open GitHub Profile', group: 'Link', run: () => { window.open('https://github.com/sunnyrebel286', '_blank', 'noopener,noreferrer'); } },
  { label: 'Open LinkedIn Profile', group: 'Link', run: () => { window.open('https://www.linkedin.com/in/sani-kumar/', '_blank', 'noopener,noreferrer'); } },
];

const fuzzyMatch = (text, query) => {
  const hay = text.toLowerCase();
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  let pos = 0;
  for (const ch of needle) {
    const idx = hay.indexOf(ch, pos);
    if (idx === -1) return false;
    pos = idx + 1;
  }
  return true;
};

let isInitialized = false;
let openPaletteFn = null;

export const openCommandPalette = (actions) => {
  if (!isInitialized) {
    initPalette(actions);
    isInitialized = true;
  }
  openPaletteFn?.();
};

const initPalette = (actions) => {
  const modal = document.querySelector('#command-palette');
  const backdrop = document.querySelector('#palette-backdrop');
  const input = document.querySelector('#palette-input');
  const list = document.querySelector('#palette-listbox');
  const closeBtn = document.querySelector('#palette-close');
  if (!modal || !input || !list) return;

  const commands = buildCommands(actions);
  let filtered = [...commands];
  let activeIndex = 0;
  let lastFocused = null;

  const close = () => {
    modal.setAttribute('hidden', '');
    document.body.classList.remove('is-modal-open');
    input.setAttribute('aria-expanded', 'false');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  };

  const renderList = () => {
    filtered = commands.filter((cmd) => fuzzyMatch(`${cmd.label} ${cmd.group}`, input.value));
    activeIndex = 0;
    const nodes = filtered.map((cmd, idx) => {
      const li = document.createElement('li');
      li.id = `palette-opt-${idx}`;
      li.role = 'option';
      li.className = idx === activeIndex ? 'palette-option is-active' : 'palette-option';
      li.setAttribute('aria-selected', idx === activeIndex ? 'true' : 'false');

      const label = document.createElement('span');
      label.textContent = cmd.label;
      const group = document.createElement('span');
      group.className = 'palette-group';
      group.textContent = cmd.group;

      li.append(label, group);
      li.addEventListener('click', () => {
        close();
        cmd.run();
      });
      return li;
    });

    if (nodes.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'palette-empty';
      empty.textContent = 'No matching commands.';
      list.replaceChildren(empty);
      input.removeAttribute('aria-activedescendant');
    } else {
      list.replaceChildren(...nodes);
      input.setAttribute('aria-activedescendant', 'palette-opt-0');
    }
  };

  const updateActive = () => {
    const items = list.querySelectorAll('[role="option"]');
    items.forEach((item, idx) => {
      const selected = idx === activeIndex;
      item.classList.toggle('is-active', selected);
      item.setAttribute('aria-selected', selected ? 'true' : 'false');
      if (selected) {
        input.setAttribute('aria-activedescendant', item.id);
        item.scrollIntoView({ block: 'nearest' });
      }
    });
  };

  openPaletteFn = () => {
    lastFocused = document.activeElement;
    modal.removeAttribute('hidden');
    document.body.classList.add('is-modal-open');
    input.value = '';
    input.setAttribute('aria-expanded', 'true');
    renderList();
    input.focus();
  };

  input.addEventListener('input', renderList);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (filtered.length) {
        activeIndex = (activeIndex + 1) % filtered.length;
        updateActive();
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (filtered.length) {
        activeIndex = (activeIndex - 1 + filtered.length) % filtered.length;
        updateActive();
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = filtered[activeIndex];
      if (target) {
        close();
        target.run();
      }
    }
  });

  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', close);

  document.addEventListener('keydown', (event) => {
    if (modal.hasAttribute('hidden')) return;
    if (event.key === 'Escape') {
      close();
      return;
    }
    if (event.key === 'Tab') {
      const focusable = [input, closeBtn].filter(Boolean);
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
