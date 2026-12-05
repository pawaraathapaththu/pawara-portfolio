import { createPortal } from "react-dom";
import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { FaGithub } from "react-icons/fa";
import {
  ExternalLink,
  Sparkles,
  Eye,
  Images,
  X,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Play,
} from "lucide-react";
import { projectsData } from "../../data/projectsData";
import "./Projects.css";

function ProjectCard({ project, index, onOpenGallery, onOpenDetails }) {
  const prefersReducedMotion = useReducedMotion();
  const [imageLoaded, setImageLoaded] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 160, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 160, damping: 20 });

  const tiltX = useTransform(smoothY, [-0.5, 0.5], [2, -2]);
  const tiltY = useTransform(smoothX, [-0.5, 0.5], [-2, 2]);

  const handleMouseMove = (e) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPx = e.clientX - rect.left;
    const yPx = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--mouse-x", `${xPx}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${yPx}px`);

    if (typeof window !== "undefined" && window.innerWidth >= 901) {
      mouseX.set(xPx / rect.width - 0.5);
      mouseY.set(yPx / rect.height - 0.5);
    }
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const screenshotCount = project.screenshots ? project.screenshots.length : 0;

  return (
    <motion.article
      className="glass-card project-card"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      style={
        prefersReducedMotion
          ? undefined
          : { rotateX: tiltX, rotateY: tiltY, transformPerspective: 900 }
      }
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="project-cursor-border" aria-hidden="true" />

      <div
        className="project-media"
        onClick={() => onOpenGallery(project)}
        role="button"
        tabIndex={0}
        aria-label={`Open screenshot gallery for ${project.title}`}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenGallery(project);
          }
        }}
      >
        <img
          src={project.image}
          alt={`${project.title} cover artwork`}
          className={`project-image ${imageLoaded ? "is-loaded" : ""}`}
          loading={index < 2 ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setImageLoaded(true)}
        />

        <span className="project-media-category">{project.category}</span>

        {project.featured && (
          <span className="project-media-featured">
            <Sparkles size={12} aria-hidden="true" />
            Featured
          </span>
        )}

        <span className="project-gallery-hover-pill" aria-hidden="true">
          <Images size={14} />
          <span>View Gallery{screenshotCount > 0 ? ` (${screenshotCount})` : ""}</span>
        </span>
      </div>

      <div className="project-content">
        <h3 className="project-title">{project.title}</h3>
        <p className="project-summary">{project.summary}</p>

        <div className="project-tech-list">
          {project.technologies.map((tech) => (
            <span key={tech} className="tech-tag">
              {tech}
            </span>
          ))}
        </div>

        <div className="project-actions">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm"
            >
              <FaGithub size={15} />
              <span>GitHub</span>
            </a>
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onOpenGallery(project)}
          >
            <Images size={15} />
            <span>Gallery</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onOpenDetails(project)}
          >
            <Eye size={15} />
            <span>Details</span>
          </button>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              <ExternalLink size={15} />
              <span>Live Demo</span>
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}

function GalleryModal({ project, onClose }) {
  const prefersReducedMotion = useReducedMotion();
  const dialogRef = useRef(null);
  const thumbsRef = useRef(null);
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const gallery = useMemo(() => {
    if (!project) return [];
    return project.screenshots && project.screenshots.length > 0 ? project.screenshots : [];
  }, [project]);

  const hasMultipleSlides = gallery.length > 1;
  const activeSlide = gallery[slideIndex] || gallery[0];

  const handlePrevSlide = useCallback(() => {
    if (!hasMultipleSlides) return;
    setSlideIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  }, [hasMultipleSlides, gallery.length]);

  const handleNextSlide = useCallback(() => {
    if (!hasMultipleSlides) return;
    setSlideIndex((prev) => (prev + 1) % gallery.length);
  }, [hasMultipleSlides, gallery.length]);

  const toggleFullscreen = useCallback(async () => {
    const el = dialogRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
          return;
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
        return;
      }
    } catch {
      // Fallback to CSS expanded state if browser blocks Fullscreen API
    }
    setIsFullscreen((prev) => !prev);
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    if (!thumbsRef.current) return;
    const activeThumb = thumbsRef.current.children[slideIndex];
    if (activeThumb && typeof activeThumb.scrollIntoView === "function") {
      activeThumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [slideIndex]);

  useEffect(() => {
    if (!project) return undefined;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const getFocusable = () => {
      if (!dialogRef.current) return [];
      return Array.from(
        dialogRef.current.querySelectorAll(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        )
      );
    };

    const focusTimer = setTimeout(() => {
      const focusable = getFocusable();
      if (focusable.length > 0) focusable[0].focus();
    }, 20);

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
          return;
        }
        onClose();
        return;
      }

      if (hasMultipleSlides && e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrevSlide();
        return;
      }

      if (hasMultipleSlides && e.key === "ArrowRight") {
        e.preventDefault();
        handleNextSlide();
        return;
      }

      if (e.key === "Tab") {
        const focusable = getFocusable();
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      if (previousFocus && typeof previousFocus.focus === "function") {
        previousFocus.focus();
      }
    };
  }, [project, onClose, hasMultipleSlides, handlePrevSlide, handleNextSlide]);

  const handleTouchStart = (e) => {
    if (!hasMultipleSlides || e.touches.length !== 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    if (!hasMultipleSlides || touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) handleNextSlide();
      else handlePrevSlide();
    }
  };

  if (!project) return null;

  return (
    <motion.div
      className="project-modal-backdrop"
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-modal-title"
    >
      <motion.div
        ref={dialogRef}
        className={`glass-card project-gallery-dialog${isFullscreen ? " is-fullscreen" : ""}`}
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="project-modal-topbar">
          <div>
            <span className="project-category">{project.category} · Screenshot Gallery</span>
            <h3 id="gallery-modal-title" className="project-modal-title">
              {project.title}
            </h3>
          </div>

          <div className="project-gallery-topbar-actions">
            {gallery.length > 0 && (
              <span className="project-gallery-counter" aria-live="polite">
                {slideIndex + 1} / {gallery.length}
              </span>
            )}
            <button
              type="button"
              className="project-modal-close"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
            <button
              type="button"
              className="project-modal-close"
              onClick={onClose}
              aria-label="Close screenshot gallery"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div
          className="project-gallery-stage"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {activeSlide && (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${activeSlide.src}-${slideIndex}`}
                className="project-gallery-slide"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.985 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeSlide.type === "video" ? (
                  <video
                    src={activeSlide.src}
                    poster={activeSlide.poster}
                    className="project-gallery-media"
                    controls
                    autoPlay={!prefersReducedMotion}
                    muted
                    loop
                    playsInline
                  />
                ) : (
                  <img
                    src={activeSlide.src}
                    alt={`${project.title} — ${activeSlide.label}`}
                    className={`project-gallery-media${activeSlide.isMobile ? " is-mobile" : ""}`}
                    onClick={handleNextSlide}
                    style={{ cursor: hasMultipleSlides ? "pointer" : "default" }}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}

          {hasMultipleSlides && (
            <>
              <button
                type="button"
                className="project-modal-nav project-modal-prev"
                onClick={handlePrevSlide}
                aria-label="Previous screenshot"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                className="project-modal-nav project-modal-next"
                onClick={handleNextSlide}
                aria-label="Next screenshot"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          {activeSlide && (
            <div className="project-gallery-caption">
              <span>{activeSlide.label}</span>
            </div>
          )}
        </div>

        {hasMultipleSlides && (
          <div
            ref={thumbsRef}
            className="project-gallery-thumbs"
            role="tablist"
            aria-label="Screenshot thumbnails"
          >
            {gallery.map((item, idx) => {
              const isSelected = idx === slideIndex;
              return (
                <button
                  key={`${item.src}-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`View ${item.label}`}
                  className={`project-gallery-thumb${isSelected ? " is-active" : ""}`}
                  onClick={() => setSlideIndex(idx)}
                >
                  {item.type === "video" ? (
                    <div className="project-gallery-thumb-video">
                      <img src={item.poster || item.src} alt="" loading="lazy" />
                      <span className="project-gallery-thumb-play" aria-hidden="true">
                        <Play size={14} />
                      </span>
                    </div>
                  ) : (
                    <img
                      src={item.src}
                      alt=""
                      className={item.isMobile ? "is-mobile" : undefined}
                      loading="lazy"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function ProjectModal({ project, onClose, onOpenGallery }) {
  const prefersReducedMotion = useReducedMotion();
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!project) return undefined;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const getFocusable = () => {
      if (!dialogRef.current) return [];
      return Array.from(
        dialogRef.current.querySelectorAll(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        )
      );
    };

    const focusTimer = setTimeout(() => {
      const focusable = getFocusable();
      if (focusable.length > 0) focusable[0].focus();
    }, 20);

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }

      if (e.key === "Tab") {
        const focusable = getFocusable();
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (previousFocus && typeof previousFocus.focus === "function") {
        previousFocus.focus();
      }
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <motion.div
      className="project-modal-backdrop"
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <motion.div
        ref={dialogRef}
        className="glass-card project-modal-dialog"
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.95, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="project-modal-topbar">
          <div>
            <span className="project-category">{project.category}</span>
            <h3 id="project-modal-title" className="project-modal-title">
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            className="project-modal-close"
            onClick={onClose}
            aria-label="Close project details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="project-modal-body">
          <div className="project-modal-media">
            <img
              src={project.image}
              alt={`${project.title} cover`}
              className="project-modal-img"
            />
          </div>

          <p className="project-modal-summary">{project.summary}</p>

          {project.highlights && project.highlights.length > 0 && (
            <ul className="project-modal-highlights">
              {project.highlights.map((item, idx) => (
                <li key={idx}>
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="project-tech-list">
            {project.technologies.map((tech) => (
              <span key={tech} className="tech-tag">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="project-modal-footer">
          {project.screenshots && project.screenshots.length > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                onClose();
                onOpenGallery(project);
              }}
            >
              <Images size={15} />
              <span>Open Gallery ({project.screenshots.length})</span>
            </button>
          )}
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm"
            >
              <ExternalLink size={15} />
              <span>Live Demo</span>
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`btn ${project.liveUrl ? "btn-secondary" : "btn-primary"} btn-sm`}
            >
              <FaGithub size={16} />
              <span>View on GitHub</span>
            </a>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function Projects() {
  const [galleryProject, setGalleryProject] = useState(null);
  const [detailsProject, setDetailsProject] = useState(null);

  return (
    <section className="section" id="projects">
      <div className="container projects-container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
        >
          <span className="section-eyebrow">Projects</span>
          <h2 className="section-title section-title-decorated">
            <span>Featured Work</span>
            <motion.span
              className="section-title-underline"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden="true"
            />
          </h2>
          <p className="section-subtitle">
            Hands-on software engineering projects spanning full-stack web platforms, mobile
            applications, and database-driven desktop systems.
          </p>
        </motion.div>

        <div className="projects-grid">
          {projectsData.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              onOpenGallery={setGalleryProject}
              onOpenDetails={setDetailsProject}
            />
          ))}
        </div>
      </div>

      {createPortal(<>
      <AnimatePresence>
        {galleryProject && (
          <GalleryModal
            key={`gallery-${galleryProject.id}`}
            project={galleryProject}
            onClose={() => setGalleryProject(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {detailsProject && (
          <ProjectModal
            key={`details-${detailsProject.id}`}
            project={detailsProject}
            onClose={() => setDetailsProject(null)}
            onOpenGallery={setGalleryProject}
          />
        )}
      </AnimatePresence>
      </>, document.body)}
    </section>
  );
}

export default Projects;
