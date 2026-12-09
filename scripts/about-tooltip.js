export const aboutTooltip = () => {
  const trigger = document.querySelector(".tooltip");
  const content = trigger?.querySelector(".tooltip-text");

  if (!(trigger instanceof HTMLElement) || !(content instanceof HTMLElement)) {
    return;
  }

  const constrainedViewport = window.matchMedia("(max-width: 1024px)");

  const positionContent = () => {
    if (!constrainedViewport.matches) {
      content.style.removeProperty("left");
      content.style.removeProperty("top");
      content.style.removeProperty("--tooltip-arrow-left");
      content.classList.remove("is-below");
      return;
    }

    const triggerBounds = trigger.getBoundingClientRect();
    const contentBounds = content.getBoundingClientRect();
    const edgeSpacing = 16;
    const gap = 8;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = document.documentElement.clientHeight;
    const maxLeft = viewportWidth - contentBounds.width - edgeSpacing;
    const left = Math.max(
      edgeSpacing,
      Math.min(
        triggerBounds.left + triggerBounds.width / 2 - contentBounds.width / 2,
        maxLeft,
      ),
    );
    const maxTop = viewportHeight - contentBounds.height - edgeSpacing;
    const aboveTop = triggerBounds.top - contentBounds.height - gap;
    const belowTop = triggerBounds.bottom + gap;
    const showBelow = aboveTop < edgeSpacing && belowTop <= maxTop;
    const top = showBelow ? belowTop : Math.max(edgeSpacing, aboveTop);
    const arrowLeft = Math.min(
      contentBounds.width - edgeSpacing,
      Math.max(
        edgeSpacing,
        triggerBounds.left + triggerBounds.width / 2 - left,
      ),
    );

    content.style.left = `${left}px`;
    content.style.top = `${top}px`;
    content.style.setProperty("--tooltip-arrow-left", `${arrowLeft}px`);
    content.classList.toggle("is-below", showBelow);
  };

  trigger.addEventListener("pointerenter", positionContent);
  trigger.addEventListener("focusin", positionContent);
  window.addEventListener("resize", positionContent);
  window.addEventListener("scroll", positionContent, { passive: true });
};
