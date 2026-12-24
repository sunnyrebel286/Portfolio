import { copyToClipboard } from './clipboard.js';
import { showToast } from './toast.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const setFieldError = (input, errorEl, message) => {
  if (!input || !errorEl) return;
  if (message) {
    input.setAttribute('aria-invalid', 'true');
    errorEl.textContent = message;
    errorEl.removeAttribute('hidden');
  } else {
    input.removeAttribute('aria-invalid');
    errorEl.textContent = '';
    errorEl.setAttribute('hidden', '');
  }
};

export const initContact = () => {
  document.querySelectorAll('.copy-email-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-email') || 'sunnyrebel286@gmail.com';
      const copied = await copyToClipboard(email);
      if (copied) {
        showToast(`Copied ${email} to clipboard!`);
      } else {
        showToast(`Email: ${email}`);
      }
    });
  });

  const contactForm = document.querySelector('#quick-contact-form');
  if (!contactForm) return;

  const nameInput = document.querySelector('#contact-name');
  const emailInput = document.querySelector('#contact-email');
  const subjectInput = document.querySelector('#contact-subject');
  const messageInput = document.querySelector('#contact-message');
  const formStatus = document.querySelector('#contact-form-status');

  const errorMap = [
    { input: nameInput, errorEl: document.querySelector('#error-name') },
    { input: emailInput, errorEl: document.querySelector('#error-email') },
    { input: subjectInput, errorEl: document.querySelector('#error-subject') },
    { input: messageInput, errorEl: document.querySelector('#error-message') },
  ];

  errorMap.forEach(({ input, errorEl }) => {
    input?.addEventListener('input', () => {
      setFieldError(input, errorEl, '');
      if (formStatus) formStatus.textContent = '';
    });
  });

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = nameInput?.value.trim() || '';
    const email = emailInput?.value.trim() || '';
    const subject = subjectInput?.value.trim() || '';
    const message = messageInput?.value.trim() || '';

    let firstInvalid = null;

    if (name.length < 2) {
      setFieldError(nameInput, document.querySelector('#error-name'), 'Please enter your name.');
      firstInvalid = firstInvalid || nameInput;
    } else {
      setFieldError(nameInput, document.querySelector('#error-name'), '');
    }

    if (!EMAIL_PATTERN.test(email)) {
      setFieldError(emailInput, document.querySelector('#error-email'), 'Please enter a valid email address.');
      firstInvalid = firstInvalid || emailInput;
    } else {
      setFieldError(emailInput, document.querySelector('#error-email'), '');
    }

    if (subject.length < 3) {
      setFieldError(subjectInput, document.querySelector('#error-subject'), 'Please enter a subject.');
      firstInvalid = firstInvalid || subjectInput;
    } else {
      setFieldError(subjectInput, document.querySelector('#error-subject'), '');
    }

    if (message.length < 10) {
      setFieldError(messageInput, document.querySelector('#error-message'), 'Please write at least 10 characters.');
      firstInvalid = firstInvalid || messageInput;
    } else {
      setFieldError(messageInput, document.querySelector('#error-message'), '');
    }

    if (firstInvalid) {
      if (formStatus) formStatus.textContent = 'Please correct the highlighted fields above.';
      firstInvalid.focus();
      return;
    }

    if (formStatus) formStatus.textContent = '';

    const mailtoBody = encodeURIComponent(`Hi Sani,\n\n${message}\n\nFrom: ${name} (${email})`);
    const mailtoUrl = `mailto:sunnyrebel286@gmail.com?subject=${encodeURIComponent(subject)}&body=${mailtoBody}`;

    showToast('Opening your email client...');
    setTimeout(() => {
      window.location.href = mailtoUrl;
    }, 350);
  });
};
