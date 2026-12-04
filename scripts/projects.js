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
  const compactLayout = window.matchMedia('(max-width: 900px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeProject = null;
  const layoutAnimations = new WeakMap();

  const captureCompactLayout = () => {
    const positions = new Map([[preview, preview.getBoundingClientRect()]]);

    for (const project of projects) {
      const trigger = project.querySelector('.project-item__trigger');
      if (trigger) {
        positions.set(trigger, trigger.getBoundingClientRect());
      }
    }

    return positions;
  };

  const animateCompactLayout = (previousPositions) => {
    if (reducedMotion.matches) return;

    for (const [element, previousPosition] of previousPositions) {
      const currentPosition = element.getBoundingClientRect();
      const offsetY = previousPosition.top - currentPosition.top;
      if (Math.abs(offsetY) < 1 || typeof element.animate !== 'function') {
        continue;
      }

      layoutAnimations.get(element)?.cancel();
      const animation = element.animate(
        [
          { transform: `translate3d(0, ${offsetY}px, 0)` },
          { transform: 'translate3d(0, 0, 0)' },
        ],
        {
          duration: 520,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        },
      );
      layoutAnimations.set(element, animation);
      animation.addEventListener(
        'finish',
        () => layoutAnimations.delete(element),
        { once: true },
      );
    }
  };

  const placePreview = () => {
    const parent =
      compactLayout.matches && activeProject ? activeProject : showcase;

    if (preview.parentElement !== parent) {
      parent.prepend(preview);
    }
  };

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

  const activateProject = (project, revealProject = false) => {
    const nextImage = project.dataset.image;
    if (!nextImage) return;

    const previousPositions =
      compactLayout.matches && project !== activeProject
        ? captureCompactLayout()
        : null;

    for (const item of projects) {
      const isActive = item === project;
      item.classList.toggle('is-active', isActive);
      item
        .querySelector('.project-item__trigger')
        ?.setAttribute('aria-pressed', String(isActive));
    }

    activeProject = project;
    placePreview();

    if (previousPositions) {
      animateCompactLayout(previousPositions);

      const projectPosition = project.getBoundingClientRect();
      if (
        revealProject &&
        (projectPosition.top < 88 ||
          projectPosition.bottom > window.innerHeight - 16)
      ) {
        project.scrollIntoView({
          behavior: reducedMotion.matches ? 'auto' : 'smooth',
          block: 'center',
        });
      }
    }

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

  activeProject =
    Array.from(projects).find((project) =>
      project.classList.contains('is-active'),
    ) ??
    projects[0] ??
    null;
  placePreview();
  compactLayout.addEventListener('change', placePreview);

  for (const project of projects) {
    const trigger = project.querySelector('.project-item__trigger');
    project.addEventListener('mouseenter', () => {
      if (!compactLayout.matches) {
        activateProject(project);
      }
    });
    trigger?.addEventListener('focus', () => {
      if (!compactLayout.matches) {
        activateProject(project);
      }
    });
    trigger?.addEventListener('click', () => activateProject(project, true));
  }
};
