const HEADER_REVEAL_DELAY = 260;
const HEADER_GLOW_DURATION = 900;
const desktopHeader = window.matchMedia("(min-width: 769px)");

export const scrollHeader = () => {
  const header = document.querySelector(".site-header");

  if (!(header instanceof HTMLElement)) {
    throw new Error("Site header was not found.");
  }

  let lastScrollY = window.scrollY;
  let isPinned = lastScrollY === 0;
  let hasRevealedSinceTop = false;
  let revealTimeout;
  let glowTimeout;

  const playArrivalGlow = () => {
    if (!desktopHeader.matches) return;

    delete header.dataset.arriving;
    window.clearTimeout(glowTimeout);

    window.requestAnimationFrame(() => {
      header.dataset.arriving = "true";
      glowTimeout = window.setTimeout(() => {
        delete header.dataset.arriving;
      }, HEADER_GLOW_DURATION);
    });
  };

  const revealHeader = () => {
    window.clearTimeout(revealTimeout);
    revealTimeout = window.setTimeout(() => {
      header.style.setProperty("--header-scroll-offset", "0px");
      delete header.dataset.scrollMoving;
      isPinned = true;
      hasRevealedSinceTop = true;
    }, HEADER_REVEAL_DELAY);
  };

  const settleAtHome = () => {
    window.clearTimeout(revealTimeout);
    header.dataset.scrollMoving = "true";
    header.style.setProperty("--header-scroll-offset", "0px");
    isPinned = true;
    hasRevealedSinceTop = false;

    window.requestAnimationFrame(() => {
      delete header.dataset.scrollMoving;
      playArrivalGlow();
    });
  };

  const followPageScroll = () => {
    const scrollY = window.scrollY;
    const isScrollingUp = scrollY < lastScrollY;
    lastScrollY = scrollY;

    if (scrollY === 0) {
      settleAtHome();
      return;
    }

    if (isScrollingUp && isPinned) return;
    if (isPinned && hasRevealedSinceTop) return;

    isPinned = false;
    header.dataset.scrollMoving = "true";
    header.style.setProperty("--header-scroll-offset", `${-scrollY}px`);
    revealHeader();
  };

  const enableScrollHeader = () => {
    lastScrollY = window.scrollY;
    isPinned = lastScrollY === 0;
    hasRevealedSinceTop = false;
    window.addEventListener("scroll", followPageScroll, { passive: true });

    if (window.scrollY > 0) {
      isPinned = false;
      header.dataset.scrollMoving = "true";
      header.style.setProperty(
        "--header-scroll-offset",
        `${-window.scrollY}px`,
      );
      revealHeader();
    }
  };

  const disableScrollHeader = () => {
    window.removeEventListener("scroll", followPageScroll);
    window.clearTimeout(revealTimeout);
    window.clearTimeout(glowTimeout);
    header.style.removeProperty("--header-scroll-offset");
    delete header.dataset.scrollMoving;
    delete header.dataset.arriving;
  };

  const updateScrollHeader = () => {
    if (desktopHeader.matches) {
      enableScrollHeader();
    } else {
      disableScrollHeader();
    }
  };

  desktopHeader.addEventListener("change", updateScrollHeader);
  updateScrollHeader();
};
