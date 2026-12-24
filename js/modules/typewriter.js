export const initTypewriter = (prefersReducedMotion) => {
  const typewriterEl = document.querySelector('#typewriter-text');
  if (!typewriterEl || prefersReducedMotion) return;

  let words = ['ASP.NET Core Web APIs', 'REST APIs & Architecture', 'Database & Query Optimization'];
  try {
    const parsed = JSON.parse(typewriterEl.getAttribute('data-words') || '[]');
    if (Array.isArray(parsed) && parsed.length > 0) words = parsed;
  } catch {
    words = ['ASP.NET Core Web APIs', 'REST APIs & Architecture', 'Database & Query Optimization'];
  }

  let wordIndex = 0;
  let charIndex = words[0].length;
  let isDeleting = true;

  const type = () => {
    const currentWord = words[wordIndex % words.length];

    if (isDeleting) {
      charIndex -= 1;
      typewriterEl.textContent = currentWord.substring(0, charIndex);
    } else {
      charIndex += 1;
      typewriterEl.textContent = currentWord.substring(0, charIndex);
    }

    let delay = isDeleting ? 45 : 90;

    if (!isDeleting && charIndex === currentWord.length) {
      delay = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex += 1;
      delay = 400;
    }

    setTimeout(type, delay);
  };

  setTimeout(type, 1600);
};
