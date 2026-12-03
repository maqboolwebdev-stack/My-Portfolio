// Initialize page features from one module entry point.
import { iconToggle } from "./icon-toggle.js";
import { initMatterBackground } from "./matters.js";
import { scrollHeader } from "./scroll-header.js";
import { socialSound } from "./social-sound.js";
import { tabTitle } from "./tab-title.js";
import { projectsShowcase } from "./projects.js";
import { contactForm } from "./contact-form.js";

iconToggle();
scrollHeader();
socialSound();
tabTitle();
projectsShowcase();
contactForm();
void initMatterBackground();
