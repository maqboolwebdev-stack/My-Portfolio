export const initTabTitle = () => {
  const pageTitle = document.title;
  const inactiveTitle = "Be sure to checkout this before closing the internet :P";

  const updatePageTitle = () => {
    const isActive =
      document.visibilityState === "visible" && document.hasFocus();

    document.title = isActive ? pageTitle : inactiveTitle;
  };

  document.addEventListener("visibilitychange", updatePageTitle);
  window.addEventListener("blur", updatePageTitle);
  window.addEventListener("focus", updatePageTitle);

  updatePageTitle();
};
