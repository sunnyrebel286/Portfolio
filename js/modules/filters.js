export const initSkillFilters = () => {
  const filterButtons = document.querySelectorAll('.skills-filter-btn');
  const skillGroups = document.querySelectorAll('.toolkit-group');
  if (!filterButtons.length || !skillGroups.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');

      skillGroups.forEach((group) => {
        const category = group.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          group.removeAttribute('hidden');
        } else {
          group.setAttribute('hidden', '');
        }
      });
    });
  });
};
