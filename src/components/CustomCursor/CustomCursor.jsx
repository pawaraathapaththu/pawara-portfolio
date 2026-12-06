
import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import "./CustomCursor.css";

function CustomCursor() {
  const prefersReducedMotion = useReducedMotion();

  const layerRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const isDesktop = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    if (!isDesktop || window.innerWidth < 768) return;

    const layer = layerRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;

    if (!layer || !dot || !ring) return;

    let frameId = null;
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let hovered = false;

    const renderCursor = () => {
      frameId = null;

      if (!visible) return;

      ringX += (mouseX - ringX) * 0.28;
      ringY += (mouseY - ringY) * 0.28;

      dot.style.transform =
        `translate3d(${mouseX}px, ${mouseY}px, 0)`;

      ring.style.transform =
        `translate3d(${ringX}px, ${ringY}px, 0) scale(${hovered ? 1.55 : 1})`;

      if (
        Math.abs(mouseX - ringX) > 0.15 ||
        Math.abs(mouseY - ringY) > 0.15
      ) {
        frameId = requestAnimationFrame(renderCursor);
      }
    };

    const scheduleRender = () => {
      if (frameId === null && visible) {
        frameId = requestAnimationFrame(renderCursor);
      }
    };

    const handleMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!visible) {
        visible = true;
        ringX = mouseX;
        ringY = mouseY;
        layer.style.visibility = "visible";
      }

      scheduleRender();
    };

    const handleOver = (e) => {
      if (!(e.target instanceof Element)) return;

      const target = e.target.closest(
        'a, button, [role="button"], input, textarea, select, label'
      );

      const nextHovered = Boolean(target);

      if (nextHovered !== hovered) {
        hovered = nextHovered;
        ring.classList.toggle("is-hovering", hovered);
        scheduleRender();
      }
    };

    const hideCursor = () => {
      visible = false;
      layer.style.visibility = "hidden";

      if (frameId !== null) {
        cancelAnimationFrame(frameId);
        frameId = null;
      }
    };

    const handleOut = (e) => {
      if (!e.relatedTarget) {
        hideCursor();
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        hideCursor();
      }
    };

    window.addEventListener("mousemove", handleMove, {
      passive: true,
    });

    document.addEventListener("mouseover", handleOver, {
      passive: true,
    });

    document.addEventListener("mouseout", handleOut);
    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    window.addEventListener("blur", hideCursor);

    return () => {
      hideCursor();

      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseover", handleOver);
      document.removeEventListener("mouseout", handleOut);

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );

      window.removeEventListener("blur", hideCursor);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <div
      ref={layerRef}
      className="custom-cursor-layer"
      style={{ visibility: "hidden" }}
      aria-hidden="true"
    >
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring" />
    </div>
  );
}

export default CustomCursor;
