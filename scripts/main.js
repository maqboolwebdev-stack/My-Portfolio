// Initialize page features from one module entry point.
import { iconToggle } from "./icon-toggle.js";
import { initMatterBackground } from "./matters.js";
import { scrollHeader } from "./scroll-header.js";
import { socialSound } from "./social-sound.js";
import { tabTitle } from "./tab-title.js";
import { projectsShowcase } from "./projects.js";
import { contactForm } from "./contact-form.js";
import { animatedString } from "./animated-string.js";
import { enableCleanAnchorScroll } from './tab-history.js';
import { premiumScroll } from './premium-scrolling.js';
import { cursorFollower } from './curser-follower.js';
import { prettyPrint } from './pretty-print.js';
import { aboutTooltip } from "./about-tooltip.js";

iconToggle();
scrollHeader();
socialSound();
tabTitle();
projectsShowcase();
contactForm();
animatedString();
enableCleanAnchorScroll();
premiumScroll();
cursorFollower();
prettyPrint();
aboutTooltip();
void initMatterBackground();
