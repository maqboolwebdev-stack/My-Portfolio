export const contactForm = () => {
  const form = document.querySelector("#contact-form");
  const submitButton = form?.querySelector('button[type="submit"]');
  const submitLabel = submitButton?.querySelector("[data-submit-label]");
  const status = document.querySelector("#contact-status");

  if (
    !(form instanceof HTMLFormElement) ||
    !(submitButton instanceof HTMLButtonElement) ||
    !(submitLabel instanceof HTMLElement) ||
    !(status instanceof HTMLElement)
  ) {
    return;
  }

  const originalButtonText = submitLabel.textContent;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "";
    submitButton.disabled = true;
    submitLabel.textContent = "Sending...";

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: new FormData(form),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to send your message.");
      }

      status.textContent = "Your message has been sent successfully.";
      form.reset();
    } catch (error) {
      status.textContent =
        error instanceof Error
          ? `Unable to send your message: ${error.message}`
          : "Something went wrong. Please try again.";
    } finally {
      submitButton.disabled = false;
      submitLabel.textContent = originalButtonText;
    }
  });
};
