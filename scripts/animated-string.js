export const animatedString = () => {
  const stringBox = document.querySelector('#string');
  const stringPath = document.querySelector('#string-path');

  if (!stringBox || !stringPath) return;

  const gsap = window.gsap;
  if (!gsap) {
    console.error('GSAP is required to animate the contact string.');
    return;
  }

  const startX = 10;
  const endX = 990;
  const baselineY = 100;
  const defaultControlX = 500;
  const defaultControlY = 100;

  const initialPath = `M ${startX} ${baselineY} Q ${defaultControlX} ${defaultControlY} ${endX} ${baselineY}`;

  function mapPointerToViewBox(event) {
    const rect = stringBox.getBoundingClientRect();
    const relativeX = (event.clientX - rect.left) / rect.width;
    const relativeY = (event.clientY - rect.top) / rect.height;

    const clampedX = Math.max(0, Math.min(1, relativeX));
    const clampedY = Math.max(0, Math.min(1, relativeY));

    return {
      x: clampedX * 1000,
      y: clampedY * 200,
    };
  }

  stringBox.addEventListener('mousemove', (event) => {
    const { x, y } = mapPointerToViewBox(event);
    const updatedPath = `M ${startX} ${baselineY} Q ${x} ${y} ${endX} ${baselineY}`;

    gsap.to(stringPath, {
      attr: { d: updatedPath },
      duration: 0.2,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  });

  stringBox.addEventListener('mouseleave', () => {
    gsap.to(stringPath, {
      attr: { d: initialPath },
      duration: 1.3,
      ease: 'elastic.out(1, 0.15)',
      overwrite: 'auto',
    });
  });
};
