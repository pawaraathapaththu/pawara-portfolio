import { useState, useEffect, useCallback, useRef, lazy, Suspense } from "react";
import { MotionConfig, AnimatePresence } from "framer-motion";
import Lenis from "lenis";
import Preloader from "./components/Preloader/Preloader";
import BackgroundEffects from "./components/BackgroundEffects/BackgroundEffects";
import CustomCursor from "./components/CustomCursor/CustomCursor";
import Navbar from "./components/Navbar/Navbar";
import Hero from "./components/Hero/Hero";
import { navLinks } from "./data/portfolioData";
import "./App.css";

const About = lazy(() => import("./components/About/About"));
const Education = lazy(() => import("./components/Education/Education"));
const Skills = lazy(() => import("./components/Skills/Skills"));
const Projects = lazy(() => import("./components/Projects/Projects"));
const Certificates = lazy(() => import("./components/Certificates/Certificates"));
const Contact = lazy(() => import("./components/Contact/Contact"));
const Footer = lazy(() => import("./components/Footer/Footer"));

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
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) return false;
      return sessionStorage.getItem(PRELOADER_SESSION_KEY) !== "1";
    } catch {
      return true;
    }
  });
  const [activeSection, setActiveSection] = useState("home");
  const lenisRef = useRef(null);
  const programmaticTargetRef = useRef(null);
  const programmaticTimerRef = useRef(null);

  const handlePreloaderComplete = useCallback(() => {
    try {
      sessionStorage.setItem(PRELOADER_SESSION_KEY, "1");
    } catch {
      // Ignore storage errors in restricted environments
    }
    setShowPreloader(false);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("light", !dark);
    document.documentElement.classList.toggle("dark", dark);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute("content", dark ? "#070b14" : "#f6f8fc");
    }
    try {
      localStorage.setItem("portfolio-theme", dark ? "dark" : "light");
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [dark]);

  // Lenis inertial smooth scrolling (respects prefers-reduced-motion)
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = null;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      lenisRef.current = null;
      lenis.destroy();
    };
  }, []);

  // Anchor navigation with accurate Navbar + breathing-room offset
  useEffect(() => {
    const getScrollTargetTop = (targetEl, id) => {
      if (id === "home") return 0;

      const navEl = document.querySelector(".navbar-outer");
      const navHeight = navEl ? navEl.getBoundingClientRect().height : 74;
      const breathingRoom = 28;
      const anchorEl = targetEl.querySelector(".section-header") || targetEl;
      const anchorTop = anchorEl.getBoundingClientRect().top + window.scrollY;
      return Math.max(0, anchorTop - navHeight - breathingRoom);
    };

    const handleAnchorClick = (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const id = hash.slice(1);
      const targetEl = document.getElementById(id);
      if (!targetEl) return;

      e.preventDefault();
      setActiveSection(id);

      if (programmaticTimerRef.current) {
        clearTimeout(programmaticTimerRef.current);
      }
      programmaticTargetRef.current = id;
      programmaticTimerRef.current = setTimeout(() => {
        programmaticTargetRef.current = null;
      }, 1250);

      requestAnimationFrame(() => {
        const freshTarget = document.getElementById(id);
        if (!freshTarget) return;
        const top = getScrollTargetTop(freshTarget, id);

        if (lenisRef.current) {
          lenisRef.current.scrollTo(top, {
            onComplete: () => {
              programmaticTargetRef.current = null;
            },
          });
        } else {
          const prefersReduced =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.scrollTo({
            top,
            behavior: prefersReduced ? "auto" : "smooth",
          });
        }
      });
    };

    document.addEventListener("click", handleAnchorClick);
    return () => {
      document.removeEventListener("click", handleAnchorClick);
      if (programmaticTimerRef.current) {
        clearTimeout(programmaticTimerRef.current);
      }
    };
  }, []);

  // Deterministic scroll spy synchronized with section headers and lazy-loaded heights
  useEffect(() => {
    const sectionIds = navLinks.map((item) => item.id);
    let rafId = null;

    const updateActiveSection = () => {
      rafId = null;

      if (programmaticTargetRef.current) {
        setActiveSection(programmaticTargetRef.current);
        return;
      }

      const navEl = document.querySelector(".navbar-outer");
      const navHeight = navEl ? navEl.getBoundingClientRect().height : 74;
      const triggerOffset = navHeight + 72;

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;
      if (atBottom) {
        setActiveSection(sectionIds[sectionIds.length - 1]);
        return;
      }

      let currentId = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const anchorEl = id === "home" ? el : el.querySelector(".section-header") || el;
        if (anchorEl.getBoundingClientRect().top <= triggerOffset) {
          currentId = id;
        }
      }
      setActiveSection(currentId);
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateActiveSection);
      }
    };

    const handleUserScrollInput = () => {
      if (programmaticTargetRef.current) {
        programmaticTargetRef.current = null;
        if (programmaticTimerRef.current) {
          clearTimeout(programmaticTimerRef.current);
        }
      }
    };

    updateActiveSection();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    window.addEventListener("wheel", handleUserScrollInput, { passive: true });
    window.addEventListener("touchstart", handleUserScrollInput, { passive: true });

    let resizeObserver = null;
    const mainEl = document.getElementById("main-content");
    if (mainEl && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(handleScroll);
      resizeObserver.observe(mainEl);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      window.removeEventListener("wheel", handleUserScrollInput);
      window.removeEventListener("touchstart", handleUserScrollInput);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className={`portfolio ${dark ? "dark" : "light"}`}>
        <AnimatePresence mode="wait">
          {showPreloader && (
            <Preloader key="preloader" onComplete={handlePreloaderComplete} />
          )}
        </AnimatePresence>

        <CustomCursor />

        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <BackgroundEffects />

        <Navbar
          dark={dark}
          onToggleTheme={() => setDark((prev) => !prev)}
          activeSection={activeSection}
          onSelectSection={setActiveSection}
        />

        <main id="main-content">
          <Hero isReady={!showPreloader} />
          <Suspense fallback={<div className="section" aria-hidden="true" />}>
            <About />
            <Education />
            <Skills />
            <Projects />
            <Certificates />
            <Contact />
          </Suspense>
        </main>

        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      </div>
    </MotionConfig>
  );
}

export default App;
