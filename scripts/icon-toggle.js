export const initIconToggle = () => {
  const THEME_STORAGE_KEY = 'portfolio-theme';
  const iconToggle = document.querySelector('[data-icon-toggle]');
  const sunIcon = iconToggle?.querySelector('.icon-toggle__symbol--sun');
  const moonIcon = iconToggle?.querySelector('.icon-toggle__symbol--moon');
  const themeRoot = document.documentElement;
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  if (
    !(iconToggle instanceof HTMLButtonElement) ||
    !(sunIcon instanceof SVGSVGElement) ||
    !(moonIcon instanceof SVGSVGElement)
  ) {
    throw new Error('Theme toggle button or icons were not found.');
  }

  const getStoredTheme = () => {
    try {
      const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      return storedTheme === 'light' || storedTheme === 'dark'
        ? storedTheme
        : null;
    } catch (error) {
      console.warn('Could not read the saved theme preference.', error);
      return null;
    }
  };

  const saveThemePreference = (theme) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (error) {
      console.warn('Could not save the theme preference.', error);
    }
  };

  const setTheme = (theme, notifyThemeChange = true) => {
    const isDark = theme === 'dark';
    themeRoot.dataset.theme = theme;
    iconToggle.setAttribute('aria-pressed', String(isDark));
    iconToggle.setAttribute(
      'aria-label',
      `Switch to ${isDark ? 'light' : 'dark'} theme`,
    );

    if (themeColorMeta) {
      themeColorMeta.content = getComputedStyle(themeRoot)
        .getPropertyValue('--color-page-background')
        .trim();
    }

    if (notifyThemeChange) {
      document.dispatchEvent(new Event('portfolio:themechange'));
    }
  };

  const getThemeTransitionDuration = () => {
    const duration = getComputedStyle(themeRoot)
      .getPropertyValue('--theme-transition-duration')
      .trim();
    const value = Number.parseFloat(duration);

    if (!Number.isFinite(value)) return 750;
    return duration.endsWith('ms') ? value : value * 1000;
  };

  const storedTheme = getStoredTheme();
  const systemThemePreference = window.matchMedia(
    '(prefers-color-scheme: dark)',
  );
  let hasManualThemePreference = storedTheme !== null;
  let currentTheme =
    storedTheme ?? (systemThemePreference.matches ? 'dark' : 'light');
  let isPointerOverToggle = false;
  let hoverAnimationSuppressed = false;
  iconToggle.dataset.hoverAnimation = 'false';
  setTheme(currentTheme, false);

  systemThemePreference.addEventListener('change', ({ matches }) => {
    if (hasManualThemePreference) return;

    currentTheme = matches ? 'dark' : 'light';
    setTheme(currentTheme);
  });

  const animateIconSwap = (outgoingIcon, incomingIcon, duration) => {
    for (const icon of [outgoingIcon, incomingIcon]) {
      for (const animation of icon.getAnimations()) {
        animation.cancel();
      }
    }

    const animationOptions = {
      duration,
      easing: 'cubic-bezier(0.42, 0, 1, 1)',
    };

    outgoingIcon.animate(
      [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 1, transform: 'translateY(12px)', offset: 0.2 },
        { opacity: 0, transform: 'translateY(36px)' },
      ],
      animationOptions,
    );
    incomingIcon.animate(
      [
        { opacity: 0, transform: 'translateY(-32px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      animationOptions,
    );
  };

  const transitionTheme = async (theme, outgoingIcon, incomingIcon) => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    iconToggle.disabled = true;

    try {
      if (
        !reducedMotion &&
        typeof document.startViewTransition === 'function'
      ) {
        const bounds = iconToggle.getBoundingClientRect();
        themeRoot.style.setProperty(
          '--theme-origin-x',
          `${bounds.left + bounds.width / 2}px`,
        );
        themeRoot.style.setProperty(
          '--theme-origin-y',
          `${bounds.top + bounds.height / 2}px`,
        );

        const transition = document.startViewTransition(() => {
          iconToggle.dataset.transitioning = 'true';
          setTheme(theme);
        });
        await transition.finished;
      } else {
        iconToggle.dataset.transitioning = 'true';
        setTheme(theme);

        if (!reducedMotion) {
          const transitionDuration = getThemeTransitionDuration();
          animateIconSwap(outgoingIcon, incomingIcon, transitionDuration);
          await new Promise((resolve) =>
            window.setTimeout(resolve, transitionDuration),
          );
        }
      }
    } finally {
      themeRoot.style.removeProperty('--theme-origin-x');
      themeRoot.style.removeProperty('--theme-origin-y');
      if (hoverAnimationSuppressed) {
        iconToggle.dataset.hoverAnimation = 'false';
      }
      delete iconToggle.dataset.transitioning;
      iconToggle.disabled = false;
    }
  };

  iconToggle.addEventListener('pointerenter', () => {
    if (iconToggle.disabled) return;
    isPointerOverToggle = true;
    if (!hoverAnimationSuppressed) {
      iconToggle.dataset.hoverAnimation = 'true';
    }
  });

  iconToggle.addEventListener('pointermove', () => {
    if (
      !iconToggle.disabled &&
      isPointerOverToggle &&
      hoverAnimationSuppressed
    ) {
      hoverAnimationSuppressed = false;
      iconToggle.dataset.hoverAnimation = 'true';
    }
  });

  iconToggle.addEventListener('pointerleave', () => {
    isPointerOverToggle = false;
    hoverAnimationSuppressed = false;
    iconToggle.dataset.hoverAnimation = 'false';
  });

  iconToggle.addEventListener('click', async () => {
    if (iconToggle.disabled) return;

    if (isPointerOverToggle) {
      hoverAnimationSuppressed = true;
    }

    const outgoingIcon = currentTheme === 'light' ? moonIcon : sunIcon;
    const incomingIcon = currentTheme === 'light' ? sunIcon : moonIcon;
    const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
    saveThemePreference(nextTheme);
    hasManualThemePreference = true;
    currentTheme = nextTheme;
    await transitionTheme(currentTheme, outgoingIcon, incomingIcon);
  });
};
