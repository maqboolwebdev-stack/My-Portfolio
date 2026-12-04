export const animatedString = () => {
  const contactSection = document.querySelector('#contact');
  const stringWrapper = document.querySelector('#string');
  const stringPath = document.querySelector('#string-path');
  const contactHeading = document.querySelector('#contact-title');

  if (
    !(contactSection instanceof HTMLElement) ||
    !(stringWrapper instanceof HTMLElement) ||
    !(contactHeading instanceof HTMLElement) ||
    !stringPath
  ) {
    return;
  }

  const gsap = window.gsap;
  if (!gsap) {
    console.error('GSAP is required to animate the contact string.');
    return;
  }

  const startX = 10;
  const endX = 990;
  const bendLimitPx = 100;
  const activationRadiusPx = 8;
  const defaultControlX = 500;
  let releasedBelowLimit = false;
  let isFollowing = false;

  function getBaselineY() {
    const wrapperRect = stringWrapper.getBoundingClientRect();
    const headingRect = contactHeading.getBoundingClientRect();

    return ((headingRect.bottom - wrapperRect.top) / wrapperRect.height) * 200;
  }

  function getPath(controlY) {
    const baselineY = getBaselineY();
    return `M ${startX} ${baselineY} Q ${defaultControlX} ${controlY} ${endX} ${baselineY}`;
  }

  function mapPointerToViewBox(event) {
    const rect = stringWrapper.getBoundingClientRect();
    const baselineY = getBaselineY();
    const relativeX = (event.clientX - rect.left) / rect.width;
    const baselinePx = rect.top + (baselineY / 200) * rect.height;
    const pointerOffsetPx = event.clientY - baselinePx;
    const limitedOffsetPx = Math.max(
      -bendLimitPx,
      Math.min(bendLimitPx, pointerOffsetPx),
    );
    const bendOffsetPx = pointerOffsetPx > bendLimitPx ? 0 : limitedOffsetPx;

    return {
      x: Math.max(0, Math.min(1, relativeX)) * 1000,
      y: baselineY + ((bendOffsetPx * 2) / rect.height) * 200,
      isBelowLimit: pointerOffsetPx > bendLimitPx,
      isNearString:
        Math.abs(pointerOffsetPx) <= activationRadiusPx &&
        relativeX >= 0 &&
        relativeX <= 1,
    };
  }

  contactSection.addEventListener('mousemove', (event) => {
    const { x, y, isBelowLimit, isNearString } = mapPointerToViewBox(event);

    if (isBelowLimit) {
      if (isFollowing && !releasedBelowLimit) {
        releaseString();
      }
      isFollowing = false;
      releasedBelowLimit = true;
      return;
    }

    releasedBelowLimit = false;
    if (!isFollowing && !isNearString) return;
    isFollowing = true;

    const updatedPath = `M ${startX} ${getBaselineY()} Q ${x} ${y} ${endX} ${getBaselineY()}`;

    gsap.to(stringPath, {
      attr: { d: updatedPath },
      duration: 0.2,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  });

  contactSection.addEventListener('mouseleave', () => {
    if (!releasedBelowLimit) releaseString();
    releasedBelowLimit = false;
    isFollowing = false;
  });

  function releaseString() {
    gsap.to(stringPath, {
      attr: { d: getPath(getBaselineY()) },
      duration: 1.3,
      ease: 'elastic.out(1, 0.15)',
      overwrite: 'auto',
    });
  }

  window.addEventListener('resize', () => {
    gsap.set(stringPath, {
      attr: { d: getPath(getBaselineY()) },
    });
  });

  gsap.set(stringPath, {
    attr: { d: getPath(getBaselineY()) },
  });
};
