const initializeMatterBackground = async () => {
  const canvasHost = document.getElementById("wrapper-canvas");

  if (!canvasHost) throw new Error("Matter.js canvas container was not found.");

  const { default: Matter } = await import(
    "https://cdn.jsdelivr.net/npm/matter-js@0.20.0/+esm"
  );
  if (!Matter) throw new Error("Matter.js failed to load.");

  const { Bodies, Body, Common, Composite, Engine, Events, Render, Runner } = Matter;
  const hero = canvasHost.closest(".hero");

  const PARTICLE_COUNT = 60;
  const ATTRACTOR_RADIUS = 40;
  const ATTRACTION_RANGE = 150;
  const ATTRACTOR_FOLLOW_EASE = 0.12;

  const BASE_ACCEL = 3.6e-6;
  const BASE_MAX_SPEED = 5;

  const REFERENCE_SIZE = 14;
  const MIN_SIZE_FACTOR = 0.45;
  const MAX_SIZE_FACTOR = 7;
  const SPEED_VARIANCE_RANGE = [0.6, 1.3];

  const OVERSHOOT_SIZE_FACTOR_MIN = 1.4;
  const OVERSHOOT_STRENGTH = 0.4;
  const OVERSHOOT_SPEED_BURST = 2.5;
  const POINTER_VELOCITY_DECAY = 0.9;

  const getThemeColor = (name) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const getCanvasBackground = () => getThemeColor("--color-canvas-background");
  const getAttractorBackground = () =>
    getThemeColor("--color-attractor-background");
  const getParticleColors = () => ({
    pink: {
      fill: getThemeColor("--particle-pink"),
      stroke: getThemeColor("--particle-pink-stroke"),
    },
    blue: {
      fill: getThemeColor("--particle-blue"),
      stroke: getThemeColor("--particle-blue-stroke"),
    },
    ghost: {
      fill: getThemeColor("--particle-gray"),
      stroke: getThemeColor("--particle-gray-stroke"),
    },
    outline: {
      fill: getThemeColor("--particle-outline"),
      stroke: getThemeColor("--particle-outline-stroke"),
    },
  });
  let colors = getParticleColors();

  const bounds = hero.getBoundingClientRect();
  const engine = Engine.create();
  engine.positionIterations = 3;
  engine.velocityIterations = 2;
  const runner = Runner.create();
  const render = Render.create({
    element: canvasHost,
    engine,
    options: {
      width: bounds.width,
      height: bounds.height,
      wireframes: false,
      background: getCanvasBackground(),
    },
  });
  engine.gravity.scale = 0;

  let pointer = { x: bounds.width / 2, y: bounds.height / 2 };
  let pointerVelocity = { x: 0, y: 0 };

  const attractor = Bodies.circle(pointer.x, pointer.y, ATTRACTOR_RADIUS, {
    isStatic: true,
    render: {
      fillStyle: getAttractorBackground(),
      strokeStyle: getAttractorBackground(),
      lineWidth: 0,
    },
  });
  Composite.add(engine.world, attractor);

  const makeBoundaries = () => {
    const thickness = 100;
    const options = { isStatic: true, render: { visible: false } };
    const { width: w, height: h } = bounds;
    return [
      Bodies.rectangle(w / 2, -thickness / 2, w + thickness * 2, thickness, options),
      Bodies.rectangle(w / 2, h + thickness / 2, w + thickness * 2, thickness, options),
      Bodies.rectangle(-thickness / 2, h / 2, thickness, h + thickness * 2, options),
      Bodies.rectangle(w + thickness / 2, h / 2, thickness, h + thickness * 2, options),
    ];
  };
  let boundaries = makeBoundaries();
  Composite.add(engine.world, boundaries);

  const sizeToSpeedFactor = (size) =>
    Common.clamp(REFERENCE_SIZE / Math.max(size, 1), MIN_SIZE_FACTOR, MAX_SIZE_FACTOR);

  const createAttractedBody = (factory, size, colorRole) => {
    const body = factory();
    const color = colors[colorRole];
    body.render.fillStyle = color.fill;
    body.render.strokeStyle = color.stroke;
    body.plugin = {
      sizeFactor: sizeToSpeedFactor(size),
      speedVariance: Common.random(...SPEED_VARIANCE_RANGE),
      colorRole,
    };
    return body;
  };

  const createParticleCluster = (x, y) => {
    const polygonSize = Common.random() > 0.6 ? Common.random(10, 80) : Common.random(4, 60);
    const polygon = createAttractedBody(
      () =>
        Bodies.polygon(x, y, Common.random(3, 6), polygonSize, {
          mass: polygonSize / 20,
          friction: 0,
          frictionAir: 0.02,
          angle: Common.random(0, Math.PI * 2),
          render: { lineWidth: 1 },
        }),
      polygonSize,
      "outline",
    );

    const isAccent = Common.random() > 0.3;
    const circleSpecs = [
      { radius: Common.random(2, 8), mass: 0.1, friction: 0, frictionAir: 0.01, colorRole: isAccent ? "pink" : "ghost", lineWidth: 1 },
      { radius: Common.random(2, 20), mass: 6, friction: 0, frictionAir: 0, colorRole: isAccent ? "blue" : "ghost", lineWidth: 2.5 },
      { radius: Common.random(2, 30), mass: 0.2, friction: 0.6, frictionAir: 0.8, colorRole: "ghost", lineWidth: 1.5 },
    ];

    const circles = circleSpecs.map((spec) =>
      createAttractedBody(
        () =>
          Bodies.circle(x, y, spec.radius, {
            mass: spec.mass,
            friction: spec.friction,
            frictionAir: spec.frictionAir,
            render: { lineWidth: spec.lineWidth },
          }),
        spec.radius,
        spec.colorRole,
      ),
    );

    return [polygon, ...circles];
  };

  const attractedBodies = Array.from({ length: PARTICLE_COUNT }, () =>
    createParticleCluster(Common.random(0, bounds.width), Common.random(0, bounds.height)),
  ).flat();
  Composite.add(engine.world, attractedBodies);

  document.addEventListener("portfolio:themechange", () => {
    colors = getParticleColors();
    const canvasBackground = getCanvasBackground();
    const attractorBackground = getAttractorBackground();
    render.options.background = canvasBackground;
    attractor.render.fillStyle = attractorBackground;
    attractor.render.strokeStyle = attractorBackground;

    for (const body of attractedBodies) {
      const color = colors[body.plugin.colorRole];
      body.render.fillStyle = color.fill;
      body.render.strokeStyle = color.stroke;
    }

    Render.world(render);
  });

  const pullTowardAttractor = (body, pointerSpeed) => {
    const offsetX = attractor.position.x - body.position.x;
    const offsetY = attractor.position.y - body.position.y;
    const distance = Math.hypot(offsetX, offsetY);
    if (distance === 0) return;

    const { sizeFactor, speedVariance } = body.plugin;

    const accel = Math.min(distance, ATTRACTION_RANGE) * BASE_ACCEL * sizeFactor * speedVariance;
    const forceMagnitude = accel * body.mass;
    Body.applyForce(body, body.position, {
      x: (offsetX / distance) * forceMagnitude,
      y: (offsetY / distance) * forceMagnitude,
    });

    const isSmallEnoughToOvershoot = sizeFactor > OVERSHOOT_SIZE_FACTOR_MIN;
    const isCloseEnough = distance < ATTRACTION_RANGE;
    if (pointerSpeed > 1 && isCloseEnough && isSmallEnoughToOvershoot) {
      Body.setVelocity(body, {
        x: body.velocity.x + pointerVelocity.x * OVERSHOOT_STRENGTH * speedVariance,
        y: body.velocity.y + pointerVelocity.y * OVERSHOOT_STRENGTH * speedVariance,
      });
    }
  };

  const clampSpeed = (body, pointerSpeed) => {
    const { sizeFactor } = body.plugin;
    const burst = 1 + Math.min(pointerSpeed * 0.09, OVERSHOOT_SPEED_BURST);
    const maxSpeed = BASE_MAX_SPEED * sizeFactor * burst;
    const speed = Math.hypot(body.velocity.x, body.velocity.y);
    if (speed > maxSpeed) {
      const scale = maxSpeed / speed;
      Body.setVelocity(body, { x: body.velocity.x * scale, y: body.velocity.y * scale });
    }
  };

  Events.on(engine, "beforeUpdate", () => {
    Body.translate(attractor, {
      x: (pointer.x - attractor.position.x) * ATTRACTOR_FOLLOW_EASE,
      y: (pointer.y - attractor.position.y) * ATTRACTOR_FOLLOW_EASE,
    });

    const pointerSpeed = Math.hypot(pointerVelocity.x, pointerVelocity.y);
    for (const body of attractedBodies) {
      pullTowardAttractor(body, pointerSpeed);
      clampSpeed(body, pointerSpeed);
    }

    pointerVelocity = {
      x: pointerVelocity.x * POINTER_VELOCITY_DECAY,
      y: pointerVelocity.y * POINTER_VELOCITY_DECAY,
    };
  });

  hero.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    const next = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    pointerVelocity = { x: next.x - pointer.x, y: next.y - pointer.y };
    pointer = next;
  });

  new ResizeObserver(() => {
    const rect = hero.getBoundingClientRect();
    bounds.width = rect.width;
    bounds.height = rect.height;
    Render.setSize(render, bounds.width, bounds.height);

    Composite.remove(engine.world, boundaries);
    boundaries = makeBoundaries();
    Composite.add(engine.world, boundaries);

    Body.setPosition(attractor, { x: bounds.width / 2, y: bounds.height / 2 });
    pointer = { x: bounds.width / 2, y: bounds.height / 2 };
  }).observe(hero);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    Render.world(render);
  } else {
    let isRunning = false;
    let isHeroVisible = false;
    const updateRunner = () => {
      const shouldRun = isHeroVisible && window.innerWidth > 768;

      if (shouldRun && !isRunning) {
        Runner.run(runner, engine);
        Render.run(render);
        isRunning = true;
      } else if (!shouldRun && isRunning) {
        Runner.stop(runner);
        Render.stop(render);
        isRunning = false;
      }
    };

    new IntersectionObserver(([entry]) => {
      isHeroVisible = entry.isIntersecting;
      updateRunner();
    }).observe(hero);
    window.addEventListener("resize", updateRunner, { passive: true });
  }
};

export const initMatterBackground = () => {
  let initialization;
  const initializeWhenWide = () => {
  if (window.innerWidth > 768 && !initialization) {
    initialization = initializeMatterBackground();
  }
  };

  window.addEventListener("resize", initializeWhenWide, { passive: true });
  initializeWhenWide();
};
