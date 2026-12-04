const SOUND_START_SECONDS = 0.02;
const SOUND_END_SECONDS = 0.58;
const SOUND_VOLUME = 0.1;

export const socialSound = () => {
  const socialLinks = document.querySelectorAll(".hero-socials__link");

  if (socialLinks.length === 0) {
    throw new Error("Social links for the hover sound were not found.");
  }

  const sound = new Audio(
    new URL("../assets/audio/water-drip.mp3", import.meta.url),
  );
  sound.preload = "auto";
  sound.volume = SOUND_VOLUME;
  sound.load();

  let stopTimeout;
  const playSound = () => {
    window.clearTimeout(stopTimeout);
    sound.pause();
    sound.currentTime = SOUND_START_SECONDS;

    void sound
      .play()
      .then(() => {
        stopTimeout = window.setTimeout(
          () => sound.pause(),
          Math.max(0, (SOUND_END_SECONDS - sound.currentTime) * 1000),
        );
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          console.warn("Could not play the social hover sound.", error);
        }
      });
  };

  socialLinks.forEach((link) => {
    link.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") {
        playSound();
      }
    });

    link.addEventListener("focus", () => {
      if (link.matches(":focus-visible")) {
        playSound();
      }
    });
  });
};
