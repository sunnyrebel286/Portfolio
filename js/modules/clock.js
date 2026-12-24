export const initClock = () => {
  const heroClockEl = document.querySelector('#hero-live-clock');
  if (!heroClockEl) return;

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const updateIstClock = () => {
    const now = new Date();
    heroClockEl.textContent = `${formatter.format(now)} IST`;
  };

  updateIstClock();
  setInterval(updateIstClock, 1000);
};
