// Initialize page features from one module entry point.
import { initIconToggle } from "./icon-toggle.js";
import { initMatterBackground } from "./matters.js";
import { initSocialSound } from "./social-sound.js";
import { initTabTitle } from "./tab-title.js";

initIconToggle();
initSocialSound();
initTabTitle();
void initMatterBackground();
