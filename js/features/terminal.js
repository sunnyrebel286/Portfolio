const COMMAND_NAMES = ['help', 'about', 'skills', 'projects', 'experience', 'contact', 'resume', 'theme', 'clear', 'github'];

const COMMAND_OUTPUT = {
  help: 'Available commands: help, about, skills, projects, experience, contact, resume, theme, clear, github',
  about: 'Sani Kumar — Backend Developer (C#, .NET, ASP.NET Core) in Noida, Uttar Pradesh, India. Focus: contract-first API design, data and query discipline, maintainable architecture, continuous learning.',
  skills: 'Backend: C#, .NET, ASP.NET Core, MVC, Entity Framework, REST APIs | Databases: MySQL, SQL Server, PostgreSQL | Frontend: JavaScript, React, HTML5, CSS3, Tailwind CSS | Other: Java, C++ | Desktop: .NET Framework, WPF, WinForms | Tools: Git, GitHub, Visual Studio, VS Code, Postman, Swagger, IntelliJ, PyCharm.',
  projects: '1) TypeSider Platform (ASP.NET Core, C#, MySQL, EF Core) — sole backend owner. 2) HOOSSH CRM (ASP.NET MVC, C#, SQL Server, REST API) — Emerging Star of the Month. 3) WeatherSense (React, Tailwind CSS, simulated 3-day forecast).',
  experience: 'Feb 2026-Present: Backend Developer, Typesider Pvt. Ltd. | Jul 2025-Feb 2026: Software Developer, Countrees AI Technologies Pvt. Ltd. | Jan 2025-Jun 2025: Software Developer Intern, Techoctanet Services Pvt. Ltd.',
  contact: 'Email: sunnyrebel286@gmail.com | GitHub: github.com/sunnyrebel286 | LinkedIn: linkedin.com/in/sani-kumar/',
  resume: 'Opening print-ready resume page (resume.html).',
  github: 'GitHub profile: https://github.com/sunnyrebel286',
};

let initialized = false;
let openFn = null;

export const toggleTerminal = (actions) => {
  if (!initialized) {
    initTerminal(actions);
    initialized = true;
  }
  openFn?.();
};

const initTerminal = (actions) => {
  const modal = document.querySelector('#terminal-modal');
  const backdrop = document.querySelector('#terminal-backdrop');
  const closeBtn = document.querySelector('#terminal-close');
  const output = document.querySelector('#terminal-output');
  const input = document.querySelector('#terminal-input');
  const form = document.querySelector('#terminal-form');
  if (!modal || !output || !input || !form) return;

  const history = [];
  let histIdx = 0;
  let lastFocused = null;

  const appendLine = (text, isCmd = false) => {
    const line = document.createElement('p');
    line.className = isCmd ? 'term-line term-line--cmd' : 'term-line';
    line.textContent = isCmd ? `$ ${text}` : text;
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
  };

  const close = () => {
    modal.setAttribute('hidden', '');
    document.body.classList.remove('is-modal-open');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  };

  openFn = () => {
    if (!modal.hasAttribute('hidden')) {
      close();
      return;
    }
    lastFocused = document.activeElement;
    modal.removeAttribute('hidden');
    document.body.classList.add('is-modal-open');
    if (output.children.length === 0) {
      appendLine('Interactive portfolio terminal. Type "help" for available commands.');
    }
    input.focus();
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const cmd = input.value.trim().toLowerCase();
    input.value = '';
    if (!cmd) return;
    history.push(cmd);
    histIdx = history.length;
    appendLine(cmd, true);

    if (cmd === 'clear') {
      output.replaceChildren();
      return;
    }
    if (cmd === 'theme') {
      actions.toggleTheme();
      appendLine('Toggled light/dark theme.');
      return;
    }
    if (cmd === 'resume') {
      appendLine(COMMAND_OUTPUT.resume);
      window.location.href = 'resume.html';
      return;
    }
    if (Object.prototype.hasOwnProperty.call(COMMAND_OUTPUT, cmd)) {
      appendLine(COMMAND_OUTPUT[cmd]);
    } else {
      appendLine(`Unknown command "${cmd}". Type "help" for valid commands.`);
    }
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault();
      histIdx = Math.max(0, histIdx - 1);
      input.value = history[histIdx] || '';
    } else if (event.key === 'ArrowDown' && history.length) {
      event.preventDefault();
      histIdx = Math.min(history.length, histIdx + 1);
      input.value = history[histIdx] || '';
    } else if (event.key === 'Tab') {
      const prefix = input.value.trim().toLowerCase();
      const match = COMMAND_NAMES.find((name) => name.startsWith(prefix));
      if (match) {
        event.preventDefault();
        input.value = match;
      }
    }
  });

  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', close);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hasAttribute('hidden')) {
      close();
    }
  });
};
