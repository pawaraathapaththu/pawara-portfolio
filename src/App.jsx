import { useState, useEffect, useCallback, useRef, lazy, Suspense } from "react";
import { MotionConfig, AnimatePresence } from "framer-motion";
import Lenis from "lenis";
import Preloader from "./components/Preloader/Preloader";
import BackgroundEffects from "./components/BackgroundEffects/BackgroundEffects";
import CustomCursor from "./components/CustomCursor/CustomCursor";
import Navbar from "./components/Navbar/Navbar";
import Hero from "./components/Hero/Hero";
import Footer from "./components/Footer/Footer";
import { navLinks } from "./data/portfolioData";
import { getAppearance, DEFAULT_THEME } from "./lib/appearance";
import "./App.css";

const About = lazy(() => import("./components/About/About"));
const Education = lazy(() => import("./components/Education/Education"));
const Skills = lazy(() => import("./components/Skills/Skills"));
const Projects = lazy(() => import("./components/Projects/Projects"));
const Certificates = lazy(() => import("./components/Certificates/Certificates"));
const Contact = lazy(() => import("./components/Contact/Contact"));

const PRELOADER_SESSION_KEY = "portfolio-preloader-seen";

function App() {
  const [dark, setDark] = useState(() => {
    try {
      const saved = localStorage.getItem("portfolio-theme");
      return saved ? saved === "dark" : true;
    } catch {
      return true;
    }
  });

  const [showPreloader, setShowPreloader] = useState(() => {
    try {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reducedMotion) return false;

      return sessionStorage.getItem(PRELOADER_SESSION_KEY) !== "1";
    } catch {
      return true;
    }
  });

  const [activeSection, setActiveSection] = useState("home");

  // Dynamic appearance settings
  const [appearance, setAppearance] = useState(DEFAULT_THEME);

  const lenisRef = useRef(null);
  const programmaticTargetRef = useRef(null);
  const programmaticTimerRef = useRef(null);
  const anchorRafRef = useRef(null);

  // Load published appearance settings from Supabase
  useEffect(() => {
    let active = true;

    getAppearance()
      .then((settings) => {
        if (active) {
          setAppearance(settings);
        }
      })
      .catch(() => {
        // Keep default colours if the database is unavailable.
      });

    return () => {
      active = false;
    };
  }, []);

  // Apply dynamic colour variables
  useEffect(() => {
    const root = document.documentElement;

    root.style.setProperty(
      "--appearance-bg",
      appearance.background
    );

    root.style.setProperty(
      "--appearance-primary",
      appearance.primary_color
    );

    root.style.setProperty(
      "--appearance-secondary",
      appearance.secondary_color
    );

    root.style.setProperty(
      "--appearance-accent",
      appearance.accent_color
    );

    return () => {
      root.style.removeProperty("--appearance-bg");
      root.style.removeProperty("--appearance-primary");
      root.style.removeProperty("--appearance-secondary");
      root.style.removeProperty("--appearance-accent");
    };
  }, [appearance]);

  const handlePreloaderComplete = useCallback(() => {
    try {
      sessionStorage.setItem(PRELOADER_SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }

    setShowPreloader(false);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setDark((prev) => !prev);
  }, []);

  // Theme management
  useEffect(() => {
    document.documentElement.classList.toggle("light", !dark);
    document.documentElement.classList.toggle("dark", dark);

    const themeMeta = document.querySelector('meta[name="theme-color"]');

    if (themeMeta) {
      themeMeta.setAttribute(
        "content",
        dark ? appearance.background : "#f6f8fc"
      );
    }

    try {
      localStorage.setItem(
        "portfolio-theme",
        dark ? "dark" : "light"
      );
    } catch {
      // Ignore storage errors
    }
  }, [dark, appearance.background]);

  // Lenis Snappy smooth scrolling
  // Respects prefers-reduced-motion
  useEffect(() => {
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    let lenis = null;
    let rafId = null;

    const stopLenis = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }

      if (lenis) {
        lenis.destroy();
        lenis = null;
      }

      lenisRef.current = null;
    };

    const startLenis = () => {
      if (
        motionPreference.matches ||
        document.hidden ||
        lenis
      ) {
        return;
      }

      lenis = new Lenis({
        lerp: 0.18,
        smoothWheel: true,
        wheelMultiplier: 1.0,
        syncTouch: false,
      });

      lenisRef.current = lenis;

      const raf = (time) => {
        if (!lenis) return;

        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };

      rafId = requestAnimationFrame(raf);
    };

    const handlePreferenceChange = () => {
      if (motionPreference.matches || document.hidden) {
        stopLenis();
      } else {
        startLenis();
      }
    };

    startLenis();

    motionPreference.addEventListener(
      "change",
      handlePreferenceChange
    );

    document.addEventListener(
      "visibilitychange",
      handlePreferenceChange
    );

    return () => {
      stopLenis();

      motionPreference.removeEventListener(
        "change",
        handlePreferenceChange
      );

      document.removeEventListener(
        "visibilitychange",
        handlePreferenceChange
      );
    };
  }, []);

  // Smooth anchor navigation
  useEffect(() => {
    const getScrollTargetTop = (targetEl, id) => {
      if (id === "home") return 0;

      const navEl = document.querySelector(".navbar-outer");

      const navBottom = navEl
        ? navEl.getBoundingClientRect().bottom
        : 88;

      const breathingRoom = 28;

      const anchorEl =
        targetEl.querySelector(".section-header") || targetEl;

      const anchorTop =
        anchorEl.getBoundingClientRect().top + window.scrollY;

      return Math.max(
        0,
        anchorTop - navBottom - breathingRoom
      );
    };

    const handleAnchorClick = (e) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const anchor = e.target.closest('a[href^="#"]');

      if (!anchor) return;

      const hash = anchor.getAttribute("href");

      if (!hash || hash === "#" || hash === "#main-content") {
        return;
      }

      const id = hash.slice(1);
      const targetEl = document.getElementById(id);

      if (!targetEl) return;

      e.preventDefault();

      setActiveSection(id);

      if (programmaticTimerRef.current) {
        clearTimeout(programmaticTimerRef.current);
      }

      if (anchorRafRef.current !== null) {
        cancelAnimationFrame(anchorRafRef.current);
      }

      programmaticTargetRef.current = id;

      programmaticTimerRef.current = setTimeout(() => {
        programmaticTargetRef.current = null;
      }, 1400);

      anchorRafRef.current = requestAnimationFrame(() => {
        anchorRafRef.current = null;

        const freshTarget = document.getElementById(id);

        if (!freshTarget) return;

        const top = getScrollTargetTop(freshTarget, id);

        if (lenisRef.current) {
          lenisRef.current.scrollTo(top, {
            onComplete: () => {
              if (programmaticTargetRef.current === id) {
                programmaticTargetRef.current = null;
              }
            },
          });
        } else {
          const prefersReduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
          ).matches;

          window.scrollTo({
            top,
            behavior: prefersReduced ? "auto" : "smooth",
          });
        }
      });
    };

    document.addEventListener("click", handleAnchorClick);

    return () => {
      document.removeEventListener(
        "click",
        handleAnchorClick
      );

      if (programmaticTimerRef.current) {
        clearTimeout(programmaticTimerRef.current);
      }

      if (anchorRafRef.current !== null) {
        cancelAnimationFrame(anchorRafRef.current);
      }
    };
  }, []);

  // Optimized scroll spy
  // Cached section offsets
  useEffect(() => {
    const sectionIds = navLinks.map((item) => item.id);

    let rafId = null;
    let layoutRafId = null;
    let sectionOffsets = [];
    let cachedTriggerOffset = 146;
    let cachedBottomThreshold = Infinity;
    let lastScrollCheck = -Infinity;

    const refreshSections = () => {
      const navEl = document.querySelector(".navbar-outer");

      const navHeight = navEl
        ? navEl.getBoundingClientRect().height
        : 74;

      cachedTriggerOffset = navHeight + 72;

      cachedBottomThreshold = Math.max(
        0,
        document.documentElement.scrollHeight -
          window.innerHeight -
          24
      );

      const scrollY = window.scrollY;

      sectionOffsets = sectionIds
        .map((id) => {
          const el = document.getElementById(id);

          if (!el) return null;

          const anchor =
            id === "home"
              ? el
              : el.querySelector(".section-header") || el;

          return {
            id,
            top: anchor.getBoundingClientRect().top + scrollY,
          };
        })
        .filter(Boolean);
    };

    const updateActiveSection = () => {
      rafId = null;
      lastScrollCheck = performance.now();

      if (programmaticTargetRef.current) {
        const target = programmaticTargetRef.current;

        setActiveSection((prev) =>
          prev === target ? prev : target
        );

        return;
      }

      const scrollY = window.scrollY;
      const atBottom = scrollY >= cachedBottomThreshold;

      let currentId = sectionIds[0] || "home";

      if (atBottom && sectionOffsets.length) {
        currentId = sectionOffsets[sectionOffsets.length - 1].id;
      } else {
        const threshold = scrollY + cachedTriggerOffset;

        for (const section of sectionOffsets) {
          if (section.top <= threshold) {
            currentId = section.id;
          }
        }
      }

      setActiveSection((prev) =>
        prev === currentId ? prev : currentId
      );
    };

    const handleScroll = () => {
      if (
        rafId === null &&
        performance.now() - lastScrollCheck >= 32
      ) {
        rafId = requestAnimationFrame(updateActiveSection);
      }
    };

    const handleLayoutChange = () => {
      if (layoutRafId !== null) return;

      layoutRafId = requestAnimationFrame(() => {
        layoutRafId = null;
        refreshSections();
        updateActiveSection();
      });
    };

    const handleUserScrollInput = () => {
      if (programmaticTargetRef.current) {
        programmaticTargetRef.current = null;

        if (programmaticTimerRef.current) {
          clearTimeout(programmaticTimerRef.current);
        }
      }
    };

    const handleScrollEnd = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateActiveSection);
      }
    };

    refreshSections();
    updateActiveSection();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    window.addEventListener("scrollend", handleScrollEnd, {
      passive: true,
    });

    window.addEventListener("resize", handleLayoutChange, {
      passive: true,
    });

    window.addEventListener("wheel", handleUserScrollInput, {
      passive: true,
    });

    window.addEventListener(
      "touchstart",
      handleUserScrollInput,
      { passive: true }
    );

    let resizeObserver = null;
    let mutationObserver = null;

    const mainEl = document.getElementById("main-content");

    if (mainEl && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(handleLayoutChange);
      resizeObserver.observe(mainEl);
    }

    if (mainEl && typeof MutationObserver !== "undefined") {
      mutationObserver = new MutationObserver(handleLayoutChange);

      mutationObserver.observe(mainEl, {
        childList: true,
      });
    }

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }

      if (layoutRafId !== null) {
        cancelAnimationFrame(layoutRafId);
      }

      window.removeEventListener("scroll", handleScroll);

      window.removeEventListener(
        "scrollend",
        handleScrollEnd
      );

      window.removeEventListener(
        "resize",
        handleLayoutChange
      );

      window.removeEventListener(
        "wheel",
        handleUserScrollInput
      );

      window.removeEventListener(
        "touchstart",
        handleUserScrollInput
      );

      if (resizeObserver) resizeObserver.disconnect();
      if (mutationObserver) mutationObserver.disconnect();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className={`portfolio ${dark ? "dark" : "light"}`}>
        <AnimatePresence mode="wait">
          {showPreloader && (
            <Preloader
              key="preloader"
              onComplete={handlePreloaderComplete}
            />
          )}
        </AnimatePresence>

        <CustomCursor />

        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <BackgroundEffects />

        <Navbar
          dark={dark}
          onToggleTheme={handleToggleTheme}
          activeSection={activeSection}
          onSelectSection={setActiveSection}
        />

        <main id="main-content">
          <Hero isReady={!showPreloader} />

          <Suspense
            fallback={
              <div className="section" aria-hidden="true" />
            }
          >
            <About />
            <Education />
            <Skills />
            <Projects />
            <Certificates />
            <Contact />
          </Suspense>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}

export default App;