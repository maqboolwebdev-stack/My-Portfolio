function isDesktopPointer() {
  return window.matchMedia('(min-width: 768px) and (pointer: fine)').matches;
}

export const premiumScroll = () => {
  if (!isDesktopPointer() || typeof Lenis === 'undefined') {
    return null;
  }

  const lenis = new Lenis({
    duration: 1.6,
    easing: (t) => 1 - Math.pow(1 - t, 3),
    wheelMultiplier: 1,
    autoRaf: true,
  });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');

      if (targetId === '#') {
        e.preventDefault();
        lenis.scrollTo(0, { immediate: false });
        return;
      }

      const targetSection = document.querySelector(targetId);
      if (targetSection) {
        e.preventDefault();
        lenis.scrollTo(targetSection, { immediate: false });
      }
    });
  });

  return lenis;
};
