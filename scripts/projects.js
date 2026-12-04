export const projectsShowcase = () => {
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

  const imageCache = new Map();
  let activeProject = null;

  const cacheImage = (source) => {
    const existingCache = imageCache.get(source);
    if (existingCache) return existingCache;

    const preloadedImage = new Image();
    let cachedImage;
    const promise = new Promise((resolve, reject) => {
      preloadedImage.addEventListener(
        'load',
        () => {
          cachedImage.loaded = true;
          resolve(preloadedImage);
        },
        { once: true },
      );
      preloadedImage.addEventListener(
        'error',
        () => reject(new Error(`Unable to load project image: ${source}`)),
        { once: true },
      );
    });

    cachedImage = { image: preloadedImage, promise, loaded: false };
    imageCache.set(source, cachedImage);
    preloadedImage.src = source;

    return cachedImage;
  };

  const preloadImages = () => {
    const sources = new Set(
      Array.from(projects, (project) => project.dataset.image).filter(Boolean),
    );

    for (const source of sources) {
      cacheImage(source).promise.catch((error) => console.error(error));
    }
  };

  window.addEventListener('load', preloadImages, { once: true });

  const showProjectImage = (project, source) => {
    preview.classList.remove('is-loading');
    preview.setAttribute('aria-busy', 'false');
    preview.classList.add('is-changing');
    image.classList.add('is-fading');
    image.src = source;
    image.alt = project.dataset.alt ?? '';
    preview.setAttribute(
      'aria-label',
      `${project.dataset.title ?? 'Project'} preview`,
    );
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => image.classList.remove('is-fading'));
    });
    window.setTimeout(() => preview.classList.remove('is-changing'), 320);
  };

  const activateProject = (project) => {
    const nextImage = project.dataset.image;
    if (!nextImage) return;

    for (const item of projects) {
      const isActive = item === project;
      item.classList.toggle('is-active', isActive);
      item
        .querySelector('.project-item__trigger')
        ?.setAttribute('aria-pressed', String(isActive));
    }

    activeProject = project;
    if (nextImage === image.getAttribute('src')) {
      preview.classList.remove('is-loading');
      preview.setAttribute('aria-busy', 'false');
      return;
    }

    const cachedImage = cacheImage(nextImage);
    if (cachedImage.loaded) {
      showProjectImage(project, nextImage);
      return;
    }

    preview.classList.add('is-loading');
    preview.setAttribute('aria-busy', 'true');
    cachedImage.promise.then(
      () => {
        if (activeProject === project) {
          showProjectImage(project, nextImage);
        }
      },
      (error) => {
        if (activeProject === project) {
          preview.classList.remove('is-loading');
          preview.setAttribute('aria-busy', 'false');
          console.error(error);
        }
      },
    );
  };

  for (const project of projects) {
    const trigger = project.querySelector('.project-item__trigger');
    project.addEventListener('mouseenter', () => activateProject(project));
    trigger?.addEventListener('focus', () => activateProject(project));
    trigger?.addEventListener('click', () => activateProject(project));
  }
};
