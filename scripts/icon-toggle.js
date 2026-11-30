const iconToggle = document.querySelector("[data-icon-toggle]");

if (!(iconToggle instanceof HTMLButtonElement)) {
  throw new Error("Sun/moon icon toggle button was not found.");
}

let isMoonIconVisible = false;

iconToggle.addEventListener("click", () => {
  isMoonIconVisible = !isMoonIconVisible;
  iconToggle.setAttribute("aria-pressed", String(isMoonIconVisible));
  iconToggle.setAttribute(
    "aria-label",
    isMoonIconVisible ? "Switch to sun icon" : "Switch to moon icon",
  );
});
