const SOUND_START_SECONDS = 0.02;
const SOUND_END_SECONDS = 0.58;
const SOUND_VOLUME = 0.1;

export const socialSound = async () => {
  const socialLinks = document.querySelectorAll(".hero-socials__link");
  if (socialLinks.length === 0) {
    throw new Error("Social links for the hover sound were not found.");
  }

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioCtx();

  const gain = ctx.createGain();
  gain.gain.value = SOUND_VOLUME;
  gain.connect(ctx.destination);

  const url = new URL("../assets/audio/water-drip.mp3", import.meta.url);
  const response = await fetch(url);
  const arrayBuffer = await response.arrayBuffer();
  const audioBuffer = await ctx.decodeAudioData(arrayBuffer);

  let currentSource = null;

  const playSound = () => {
    if (ctx.state === "suspended") ctx.resume();
    if (currentSource) currentSource.stop();

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(gain);
    source.start(0, SOUND_START_SECONDS, SOUND_END_SECONDS - SOUND_START_SECONDS);
    currentSource = source;
  };

  socialLinks.forEach((link) => {
    link.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") playSound();
    });

    link.addEventListener("focus", () => {
      if (link.matches(":focus-visible")) playSound();
    });
  });
};
