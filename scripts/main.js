// Initialize page features from one module entry point.
import { initIconToggle } from "./icon-toggle.js";
import { initMatterBackground } from "./matters.js";
import { initTabTitle } from "./tab-title.js";

initIconToggle();
initTabTitle();
void initMatterBackground();
