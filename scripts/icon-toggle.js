const iconToggle = document.querySelector("[data-icon-toggle]");
const themeRoot = document.documentElement;
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

if (!(iconToggle instanceof HTMLButtonElement)) {
  throw new Error("Sun/moon icon toggle button was not found.");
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
setTheme(currentTheme);

iconToggle.addEventListener("click", () => {
  currentTheme = currentTheme === "light" ? "dark" : "light";
  setTheme(currentTheme);
});
