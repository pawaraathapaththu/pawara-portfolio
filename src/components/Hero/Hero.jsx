import { createElement, useState, useEffect, useRef } from "react";
import {
  motion,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, Download, Mail, MapPin, GraduationCap } from "lucide-react";
import { FaGithub, FaFacebookF, FaInstagram, FaHackerrank, FaLinkedin, FaReact, FaNodeJs, FaPhp, FaDatabase } from "react-icons/fa";
import { usePublicContact, downloadPublicCV } from "../../lib/usePublicContact";
import HeroParticles from "./HeroParticles";
import "./Hero.css";

const floatingTechIcons = [
  { id: "react", label: "React.js", Icon: FaReact, color: "#38bdf8", armClass: "orbit-arm-1", speed: 3.6 },
  { id: "nodejs", label: "Node.js", Icon: FaNodeJs, color: "#4ade80", armClass: "orbit-arm-2", speed: 4.3 },
  { id: "mysql", label: "MySQL", Icon: FaDatabase, color: "#22d3ee", armClass: "orbit-arm-3", speed: 3.9 },
  { id: "php", label: "PHP", Icon: FaPhp, color: "#a78bfa", armClass: "orbit-arm-4", speed: 4.9 },
];

function useTypewriter(words, isActive = true) {
  const prefersReducedMotion = useReducedMotion();
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(words[0].length);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || !isActive) return undefined;

    const currentWord = words[wordIndex];
    let timeout;

    if (!isDeleting && charIndex < currentWord.length) {
      timeout = setTimeout(() => setCharIndex((c) => c + 1), 58);
    } else if (!isDeleting && charIndex === currentWord.length) {
      timeout = setTimeout(() => setIsDeleting(true), 1800);
    } else if (isDeleting && charIndex > 0) {
      timeout = setTimeout(() => setCharIndex((c) => c - 1), 32);
    } else if (isDeleting && charIndex === 0) {
      timeout = setTimeout(() => {
        setIsDeleting(false);
        setWordIndex((w) => (w + 1) % words.length);
      }, 220);
    }

    return () => clearTimeout(timeout);
  }, [words, wordIndex, charIndex, isDeleting, prefersReducedMotion, isActive]);

  if (prefersReducedMotion) {
    return words[0];
  }
  return words[wordIndex].slice(0, charIndex);
}

function MagneticButton({ children, className, ...props }) {
  const prefersReducedMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18 });
  const springY = useSpring(y, { stiffness: 260, damping: 18 });

  const handleMouseMove = (e) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
    x.set(dx);
    y.set(dy);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.a
      className={className}
      style={prefersReducedMotion ? undefined : { x: springX, y: springY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      {children}
    </motion.a>
  );
}

function Hero({ isReady = true, hero }) {
  const contact = usePublicContact();
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const [isHeroVisible, setIsHeroVisible] = useState(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsHeroVisible(entry.isIntersecting);
      },
      { threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const typedRole = useTypewriter(hero.animated_roles, isReady && isHeroVisible);
  const hasGitHub = Boolean(
    contact.social.github && contact.social.github.trim() !== ""
  );
  const hasLinkedIn = Boolean(
    contact.social.linkedin && contact.social.linkedin.trim() !== ""
  );
  const hasEmail = Boolean(
    contact.social.email && contact.social.email.trim() !== ""
  );

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 22 });

  const tiltX = useTransform(smoothY, [-0.5, 0.5], [7, -7]);
  const tiltY = useTransform(smoothX, [-0.5, 0.5], [-7, 7]);
  const iconParallaxX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const iconParallaxY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);

  const handleHeroMouseMove = (e) => {
    if (prefersReducedMotion) return;
    if (typeof window !== "undefined" && window.innerWidth < 901) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleHeroMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={sectionRef}
      className="hero-section"
      id="home"
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
    >
      <HeroParticles />
      <div className="container hero-grid">
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 24 }}
          animate={isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="hero-greeting">{hero.greeting}</p>

          <h1 className="hero-title">
            <motion.span
              className="hero-name-word"
              initial={{ opacity: 0, y: 18 }}
              animate={isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.5, delay: 0.14 }}
            >
              {hero.first_name}
            </motion.span>{" "}
            <motion.span
              className="hero-name-word gradient-text-animated"
              initial={{ opacity: 0, y: 18 }}
              animate={isReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.5, delay: 0.26 }}
            >
              {hero.last_name}
            </motion.span>
          </h1>

          <div className="hero-role-wrapper" aria-live="polite">
            <h2 className="hero-role">
              <span>{typedRole}</span>
              <span className="typing-cursor" aria-hidden="true" />
            </h2>
          </div>

          <p className="hero-description">
            {hero.description}
          </p>

          <div className="hero-meta">
            <span className="hero-meta-item">
              <GraduationCap size={16} />
              {hero.education_label}
            </span>
            {contact.location && (
<span className="hero-meta-item">
              <MapPin size={16} />
              {hero.location}
            </span>
)}
          </div>

          <div className="hero-actions">
            <MagneticButton href="#projects" className="btn btn-primary">
              <span>View Projects</span>
              <ArrowRight size={17} />
            </MagneticButton>

            {contact.cvUrl && (
<a
              href={contact.cvUrl}
              onClick={(event) => { event.preventDefault(); downloadPublicCV(contact).catch(() => window.alert("Unable to download CV. Please try again.")); }}
              download={contact.cvFileName}
              className="btn btn-secondary"
            >
              <Download size={17} />
              <span>Download CV</span>
            </a>
)}

            <a href="#contact" className="btn btn-ghost">
              <Mail size={17} />
              <span>Contact</span>
            </a>
          </div>

          {(hasGitHub || hasLinkedIn || hasEmail || contact.social.facebook || contact.social.instagram || contact.social.hackerrank) && (
            <div className="hero-socials" aria-label="Social links">
              {hasGitHub && (
                <a
                  href={contact.social.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-social-icon"
                  aria-label="GitHub"
                  title="GitHub"
                >
                  <FaGithub size={19} aria-hidden="true" />
                </a>
              )}

              {[
                { key: "facebook", label: "Facebook", Icon: FaFacebookF },
                { key: "instagram", label: "Instagram", Icon: FaInstagram },
                { key: "hackerrank", label: "HackerRank", Icon: FaHackerrank },
              ].map(({ key, label, Icon }) => contact.social[key]?.trim() && (
                <a key={key} href={contact.social[key]} target="_blank"
                  rel="noopener noreferrer" className={`hero-social-icon hero-social-${key}`}
                  aria-label={label} title={label}>
                  {createElement(Icon, { size: 19, 'aria-hidden': true })}
                </a>
              ))}

              {hasLinkedIn && (
                <a
                  href={contact.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-social-icon"
                  aria-label="LinkedIn"
                  title="LinkedIn"
                >
                  <FaLinkedin size={19} aria-hidden="true" />
                </a>
              )}

              {hasEmail && (
                <a
                  href={`mailto:${contact.social.email}`}
                  className="hero-social-icon"
                  aria-label="Email"
                  title="Email"
                >
                  <Mail size={19} aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </motion.div>

        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={isReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94 }}
          transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="profile-composition"
            style={
              prefersReducedMotion
                ? undefined
                : { rotateX: tiltX, rotateY: tiltY, transformPerspective: 900 }
            }
          >
            <div className="profile-frame-outer">
              <div className="profile-glow" aria-hidden="true" />
              <div className="profile-ring" aria-hidden="true" />
              <div className="profile-image-container">
                <img
                  src={hero.profile_image}
                  alt={hero.first_name + String.fromCharCode(32) + hero.last_name}
                  width={460}
                  height={460}
                  loading="eager"
                  fetchPriority="high"
                  className="profile-photo"
                />
              </div>
            </div>

            {floatingTechIcons.map((item, idx) => {
              const TechIcon = item.Icon;
              return (
                <div key={item.id} className={`orbit-arm ${item.armClass}`}>
                  <motion.div
                    className="orbit-tech-badge glass-card"
                    title={item.label}
                    aria-label={item.label}
                    style={
                      prefersReducedMotion
                        ? undefined
                        : { x: iconParallaxX, y: iconParallaxY }
                    }
                  >
                    <motion.span
                      className="orbit-tech-inner"
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : (isHeroVisible ? { y: [0, idx % 2 === 0 ? -5 : 5, 0] } : { y: 0 })
                      }
                      transition={{
                        duration: isHeroVisible ? item.speed : 0.2,
                        repeat: isHeroVisible ? Infinity : 0,
                        ease: "easeInOut",
                      }}
                    >
                      <TechIcon size={21} style={{ color: item.color }} aria-hidden="true" />
                    </motion.span>
                  </motion.div>
                </div>
              );
            })}
          </motion.div>
        </motion.div>
      </div>

      <a
        href="#about"
        className="scroll-down-indicator"
        aria-label="Scroll down to About section"
      >
        <span className="mouse-shell" aria-hidden="true">
          <span className="mouse-dot" />
        </span>
      </a>
    </section>
  );
}

export default Hero;
