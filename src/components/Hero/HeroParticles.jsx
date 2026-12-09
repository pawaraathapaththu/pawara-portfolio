import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

function HeroParticles() {
  const canvasRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;

    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let animId = null;
    let lastFrame = 0;
    let width = 0;
    let height = 0;
    let isVisible = true;
    let particles = [];

    // Dynamic particle colour
    let particleRGB = "56, 189, 248";

    const root = document.documentElement;

    const updateParticleColour = () => {
      particleRGB = "56, 189, 248";

      if (!root.classList.contains("dark")) return;

      const styles = getComputedStyle(root);

      const primary = styles
        .getPropertyValue("--appearance-primary")
        .trim()
        .toLowerCase();

      // Preserve the original Electric Ocean particle colour
      if (!primary || primary === "#3b82f6") return;

      if (!/^#[0-9a-f]{6}$/i.test(primary)) return;

      const red = parseInt(primary.slice(1, 3), 16);
      const green = parseInt(primary.slice(3, 5), 16);
      const blue = parseInt(primary.slice(5, 7), 16);

      particleRGB = `${red}, ${green}, ${blue}`;
    };

    updateParticleColour();

    const colourObserver = new MutationObserver(
      updateParticleColour
    );

    colourObserver.observe(root, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });

    const FPS = 30;
    const FRAME_INTERVAL = 1000 / FPS;
    const PARTICLE_COUNT = 20;
    const CONNECTION_DISTANCE = 125;
    const CONNECTION_DISTANCE_SQ =
      CONNECTION_DISTANCE * CONNECTION_DISTANCE;

    const createParticles = () => {
      particles = Array.from(
        { length: PARTICLE_COUNT },
        (_, i) => ({
          x: ((i * 97) % 100) * 0.01 * width,
          y: ((i * 53) % 100) * 0.01 * height,

          vx:
            (i % 2 === 0 ? 1 : -1) *
            (0.18 + (i % 4) * 0.06),

          vy:
            (i % 3 === 0 ? 1 : -1) *
            (0.15 + (i % 3) * 0.06),

          r: 1.5 + (i % 2) * 0.8,
        })
      );
    };

    const resize = () => {
      const parent = canvas.parentElement;

      if (!parent) return;

      width = parent.clientWidth;
      height = parent.clientHeight;

      const dpr = 1;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      createParticles();
    };

    const shouldAnimate = () =>
      isVisible &&
      !document.hidden &&
      desktopQuery.matches;

    const render = (time) => {
      animId = null;

      if (!shouldAnimate()) return;

      animId = requestAnimationFrame(render);

      const elapsed = time - lastFrame;

      if (elapsed < FRAME_INTERVAL) return;

      const delta = Math.min(
        elapsed / (1000 / 60),
        3
      );

      lastFrame = time;

      ctx.clearRect(0, 0, width, height);

      ctx.fillStyle = `rgba(${particleRGB}, 0.42)`;
      ctx.lineWidth = 1;

      // Update particle positions

      for (const p of particles) {
        p.x += p.vx * delta;
        p.y += p.vy * delta;

        if (p.x < 0 || p.x > width) {
          p.vx *= -1;
          p.x = Math.max(0, Math.min(width, p.x));
        }

        if (p.y < 0 || p.y > height) {
          p.vy *= -1;
          p.y = Math.max(0, Math.min(height, p.y));
        }
      }

      // Draw all particles in one batch

      ctx.beginPath();

      for (const p of particles) {
        ctx.moveTo(p.x + p.r, p.y);
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      }

      ctx.fill();

      // Draw particle connections

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];

          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < CONNECTION_DISTANCE_SQ) {
            const alpha =
              (1 - Math.sqrt(distSq) / CONNECTION_DISTANCE) *
              0.16;

            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);

            ctx.strokeStyle =
              `rgba(${particleRGB}, ${alpha.toFixed(3)})`;

            ctx.stroke();
          }
        }
      }
    };

    const stopAnimation = () => {
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const startAnimation = () => {
      if (animId !== null || !shouldAnimate()) return;

      lastFrame = performance.now();
      animId = requestAnimationFrame(render);
    };

    const updateAnimation = () => {
      if (shouldAnimate()) {
        startAnimation();
      } else {
        stopAnimation();

        if (!desktopQuery.matches) {
          ctx.clearRect(0, 0, width, height);
        }
      }
    };

    const handleResize = () => {
      resize();
      updateAnimation();
    };

    resize();

    // Pause particles when Hero leaves the viewport

    let observer = null;

    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
          updateAnimation();
        },
        { threshold: 0 }
      );

      observer.observe(canvas);
    }

    window.addEventListener("resize", handleResize, {
      passive: true,
    });

    document.addEventListener(
      "visibilitychange",
      updateAnimation
    );

    desktopQuery.addEventListener(
      "change",
      updateAnimation
    );

    updateAnimation();

    return () => {
      stopAnimation();

      colourObserver.disconnect();

      if (observer) observer.disconnect();

      window.removeEventListener("resize", handleResize);

      document.removeEventListener(
        "visibilitychange",
        updateAnimation
      );

      desktopQuery.removeEventListener(
        "change",
        updateAnimation
      );
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="hero-particles-canvas"
      aria-hidden="true"
    />
  );
}

export default HeroParticles;