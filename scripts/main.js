// Initialize page features from one module entry point.
import { initIconToggle } from "./icon-toggle.js";
import { initMatterBackground } from "./matters.js";
import { initScrollHeader } from "./scroll-header.js";
import { initSocialSound } from "./social-sound.js";
import { initTabTitle } from "./tab-title.js";
import { initProjectsShowcase } from "./projects.js";

initIconToggle();
initScrollHeader();
initSocialSound();
initTabTitle();
initProjectsShowcase();
void initMatterBackground();
