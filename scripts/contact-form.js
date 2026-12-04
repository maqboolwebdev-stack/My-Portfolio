export const contactForm = () => {
  const form = document.querySelector("#contact-form");
  const submitButton = form?.querySelector('button[type="submit"]');
  const submitLabel = submitButton?.querySelector("[data-submit-label]");
  const status = form?.querySelector("#contact-status");
  const successOverlay = form?.querySelector("[data-contact-success]");
  const successMessage = successOverlay?.querySelector(
    ".contact-form__success-message",
  );
  const formControls = form?.querySelectorAll(
    ".contact-form__field, .contact-form__submit",
  );

  if (
    !(form instanceof HTMLFormElement) ||
    !(submitButton instanceof HTMLButtonElement) ||
    !(submitLabel instanceof HTMLElement) ||
    !(status instanceof HTMLElement) ||
    !(successOverlay instanceof HTMLElement) ||
    !(successMessage instanceof HTMLElement) ||
    !formControls
  ) {
    return;
  }

  const COVER_COMPLETE_MS = 880;
  const SUCCESS_HOLD_MS = 1760;
  const REVERSE_COMPLETE_MS = 880;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const originalButtonText = submitLabel.textContent;

  const animateSuccess = () => {
    const coverDuration = reducedMotion.matches ? 0 : COVER_COMPLETE_MS;
    const holdDuration = reducedMotion.matches ? 1000 : SUCCESS_HOLD_MS;
    const reverseDuration = reducedMotion.matches ? 0 : REVERSE_COMPLETE_MS;

    form.classList.add("is-success");
    submitButton.disabled = true;
    formControls.forEach((control) => {
      control.inert = true;
    });

    window.setTimeout(() => {
      form.classList.add("is-covered");
      successOverlay.removeAttribute("aria-hidden");
      successMessage.focus({ preventScroll: true });
    }, coverDuration);

    window.setTimeout(() => {
      form.classList.add("is-reversing");
      form.classList.remove("is-covered");
    }, coverDuration + holdDuration);

    window.setTimeout(() => {
      form.classList.remove("is-success", "is-covered", "is-reversing");
      successOverlay.setAttribute("aria-hidden", "true");
      formControls.forEach((control) => {
        control.inert = false;
      });
      submitButton.disabled = false;
      submitButton.focus({ preventScroll: true });
    }, coverDuration + holdDuration + reverseDuration);
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;

    status.textContent = "";
    submitButton.disabled = true;
    submitLabel.textContent = "Sending...";
    let keepSubmitDisabled = false;

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: new FormData(form),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to send your message.");
      }

      form.reset();
      animateSuccess();
      keepSubmitDisabled = true;
    } catch (error) {
      status.textContent =
        error instanceof Error
          ? `Unable to send your message: ${error.message}`
          : "Something went wrong. Please try again.";
    } finally {
      if (!keepSubmitDisabled) {
        submitButton.disabled = false;
      }
      submitLabel.textContent = originalButtonText;
    }
  });
};
