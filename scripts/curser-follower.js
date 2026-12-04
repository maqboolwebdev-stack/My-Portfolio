const desktopPointer = () => {
  return window.matchMedia('(min-width: 768px) and (pointer: fine)').matches;
};

export function cursorFollower() {
  const follower = document.querySelector('.cursor-follower');
  if (!follower || !desktopPointer()) return;

  const size = follower.offsetWidth || 24;
  const half = size / 2;

  let mouseX = -100;
  let mouseY = -100;
  let currentX = -100;
  let currentY = -100;

  const speed = 0.15;

  window.addEventListener(
    'mousemove',
    (e) => {
      mouseX = e.clientX - half;
      mouseY = e.clientY - half;
    },
    { passive: true },
  );

  function animate() {
    currentX += (mouseX - currentX) * speed;
    currentY += (mouseY - currentY) * speed;

    follower.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}

desktopPointer();
