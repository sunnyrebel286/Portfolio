import { copyToClipboard } from './clipboard.js';
import { showToast } from './toast.js';

export const initTerminal = () => {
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
        terminalPanes.forEach((p) => {
          p.classList.remove('is-active');
          p.setAttribute('hidden', '');
        });

        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');
        const activePane = document.querySelector(`.terminal-pane[data-pane="${targetPane}"]`);
        if (activePane) {
          activePane.removeAttribute('hidden');
          activePane.classList.add('is-active');
        }
      });
    });
  }

  if (copyCodeBtn) {
    copyCodeBtn.addEventListener('click', async () => {
      const activeCodeBlock = document.querySelector('.terminal-pane.is-active .code-block');
      if (!activeCodeBlock) return;
      const copied = await copyToClipboard(activeCodeBlock.textContent || '');
      if (copied) {
        const copyTextEl = copyCodeBtn.querySelector('.copy-code-text');
        if (copyTextEl) copyTextEl.textContent = 'Copied!';
        showToast('Architecture snippet copied!');
        setTimeout(() => {
          if (copyTextEl) copyTextEl.textContent = 'Copy';
        }, 2000);
      } else {
        showToast('Unable to copy to clipboard');
      }
    });
  }

  if (runApiBtn && apiOutput) {
    let isSimulating = false;
    const flowSteps = document.querySelectorAll('#arch-flow-diagram .flow-step');
    const flowArrows = document.querySelectorAll('#arch-flow-diagram .flow-arrow');

    runApiBtn.addEventListener('click', () => {
      if (isSimulating) return;

      const labelSpan = runApiBtn.querySelector('span');
      const isHidden = apiOutput.hasAttribute('hidden');
      if (isHidden) {
        isSimulating = true;
        runApiBtn.disabled = true;
        if (labelSpan) labelSpan.textContent = 'Running Request Pipeline...';

        flowSteps.forEach((s) => s.classList.remove('is-flowing'));
        flowArrows.forEach((a) => a.classList.remove('is-flowing'));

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
            setTimeout(() => el.classList.add('is-flowing'), delay);
          }
        });

        setTimeout(() => {
          apiOutput.removeAttribute('hidden');
          runApiBtn.disabled = false;
          if (labelSpan) labelSpan.textContent = 'Hide Simulation Output';
          isSimulating = false;
          showToast('Sample pipeline trace ready (HTTP 200 OK)');
        }, 1600);
      } else {
        apiOutput.setAttribute('hidden', '');
        flowSteps.forEach((s) => s.classList.remove('is-flowing'));
        flowArrows.forEach((a) => a.classList.remove('is-flowing'));
        if (labelSpan) labelSpan.textContent = 'Run Architecture Simulation';
      }
    });
  }
};
