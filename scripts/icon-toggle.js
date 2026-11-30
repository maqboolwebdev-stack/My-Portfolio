const iconToggle = document.querySelector("[data-icon-toggle]");
const sunIcon = iconToggle?.querySelector(".icon-toggle__symbol--sun");
const moonIcon = iconToggle?.querySelector(".icon-toggle__symbol--moon");
const themeRoot = document.documentElement;
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

if (
  !(iconToggle instanceof HTMLButtonElement) ||
  !(sunIcon instanceof SVGSVGElement) ||
  !(moonIcon instanceof SVGSVGElement)
) {
  throw new Error("Theme toggle button or icons were not found.");
}

const setTheme = (theme) => {
  const isDark = theme === "dark";
  themeRoot.dataset.theme = theme;
  iconToggle.setAttribute("aria-pressed", String(isDark));
  iconToggle.setAttribute(
    "aria-label",
    `Switch to ${isDark ? "light" : "dark"} theme`,
  );

  if (themeColorMeta) {
    themeColorMeta.content = getComputedStyle(themeRoot)
      .getPropertyValue("--color-page-background")
      .trim();
  }

  document.dispatchEvent(new Event("portfolio:themechange"));
};

let currentTheme = themeRoot.dataset.theme === "dark" ? "dark" : "light";
let isPointerOverToggle = false;
let hoverAnimationSuppressed = false;
iconToggle.dataset.hoverAnimation = "false";
setTheme(currentTheme);

const animateIconSwap = (outgoingIcon, incomingIcon) => {
  for (const icon of [outgoingIcon, incomingIcon]) {
    for (const animation of icon.getAnimations()) {
      animation.cancel();
    }
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const animationOptions = {
    duration: 420,
    easing: "cubic-bezier(0.2, 0.75, 0.2, 1)",
  };

  outgoingIcon.animate(
    [
      { opacity: 1, transform: "translateY(0)" },
      { opacity: 0, transform: "translateY(32px)" },
    ],
    animationOptions,
  );
  incomingIcon.animate(
    [
      { opacity: 0, transform: "translateY(-32px)" },
      { opacity: 1, transform: "translateY(0)" },
    ],
    animationOptions,
  );
};

iconToggle.addEventListener("pointerenter", () => {
  isPointerOverToggle = true;
  if (!hoverAnimationSuppressed) {
    iconToggle.dataset.hoverAnimation = "true";
  }
});

iconToggle.addEventListener("pointermove", () => {
  if (isPointerOverToggle && hoverAnimationSuppressed) {
    hoverAnimationSuppressed = false;
    iconToggle.dataset.hoverAnimation = "true";
  }
});

iconToggle.addEventListener("pointerleave", () => {
  isPointerOverToggle = false;
  hoverAnimationSuppressed = false;
  iconToggle.dataset.hoverAnimation = "false";
});

iconToggle.addEventListener("click", () => {
  if (isPointerOverToggle) {
    hoverAnimationSuppressed = true;
    iconToggle.dataset.hoverAnimation = "false";
  }

  const outgoingIcon = currentTheme === "light" ? moonIcon : sunIcon;
  const incomingIcon = currentTheme === "light" ? sunIcon : moonIcon;
  currentTheme = currentTheme === "light" ? "dark" : "light";
  setTheme(currentTheme);
  animateIconSwap(outgoingIcon, incomingIcon);
});
