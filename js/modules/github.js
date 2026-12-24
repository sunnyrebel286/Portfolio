export const initGithub = () => {
  const githubLinks = document.querySelectorAll('#github a[href^="http"]');
  githubLinks.forEach((link) => {
    link.setAttribute('rel', 'noopener noreferrer');
    link.setAttribute('target', '_blank');
  });
};
