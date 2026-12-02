export const initProjectsShowcase = () => {
  const showcase = document.querySelector('[data-projects-showcase]');
  const preview = showcase?.querySelector('[data-project-preview]');
  const image = showcase?.querySelector('[data-project-image]');
  const projects = showcase?.querySelectorAll('[data-project]');

  if (
    !(showcase instanceof HTMLElement) ||
    !(preview instanceof HTMLElement) ||
    !(image instanceof HTMLImageElement) ||
    !projects
  ) {
    return;
  }

  const activateProject = (project) => {
    const nextImage = project.dataset.image;
    if (!nextImage || nextImage === image.getAttribute('src')) return;

    for (const item of projects) {
      const isActive = item === project;
      item.classList.toggle('is-active', isActive);
      item
        .querySelector('.project-item__trigger')
        ?.setAttribute('aria-pressed', String(isActive));
    }

    preview.classList.add('is-changing');
    image.animate(
      [
        { opacity: 0.18, transform: 'translateY(18px) scale(0.992)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' },
      ],
      { duration: 520, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    );
    image.src = nextImage;
    image.alt = project.dataset.alt ?? '';
    preview.setAttribute(
      'aria-label',
      `${project.dataset.title ?? 'Project'} preview`,
    );
    window.setTimeout(() => preview.classList.remove('is-changing'), 320);
  };

  for (const project of projects) {
    const trigger = project.querySelector('.project-item__trigger');
    project.addEventListener('mouseenter', () => activateProject(project));
    trigger?.addEventListener('focus', () => activateProject(project));
    trigger?.addEventListener('click', () => activateProject(project));
  }
};
