import { useState, useEffect, useRef } from "react";
import {
  motion,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { FaReact, FaNodeJs, FaPhp, FaDatabase } from "react-icons/fa";
import "./About.css";

const techStackCards = [
  { id: "react", name: "React.js", Icon: FaReact, color: "#38bdf8" },
  { id: "nodejs", name: "Node.js", Icon: FaNodeJs, color: "#4ade80" },
  { id: "php", name: "PHP", Icon: FaPhp, color: "#a78bfa" },
  { id: "mysql", name: "MySQL", Icon: FaDatabase, color: "#22d3ee" },
];

const floatingIcons = [
  { id: "float-react", label: "React.js", Icon: FaReact, color: "#38bdf8", className: "about-float-react", duration: 4.2 },
  { id: "float-node", label: "Node.js", Icon: FaNodeJs, color: "#4ade80", className: "about-float-node", duration: 4.8 },
  { id: "float-php", label: "PHP", Icon: FaPhp, color: "#a78bfa", className: "about-float-php", duration: 4.5 },
  { id: "float-mysql", label: "MySQL", Icon: FaDatabase, color: "#22d3ee", className: "about-float-mysql", duration: 5.1 },
];

const floatingSnippets = [
  { id: "snip-npm", text: "npm run dev", className: "about-snippet-npm", duration: 5.4 },
  { id: "snip-git", text: "git commit", className: "about-snippet-git", duration: 4.9 },
  { id: "snip-code", text: "{ code: true }", className: "about-snippet-code", duration: 5.8 },
];

function About() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const [isAboutVisible, setIsAboutVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsAboutVisible(entry.isIntersecting);
      },
      { threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 22 });

  const imgX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const imgY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);
  const floatX = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const floatY = useTransform(smoothY, [-0.5, 0.5], [14, -14]);

  const handleStageMove = (e) => {
    if (prefersReducedMotion) return;
    if (typeof window !== "undefined" && window.innerWidth < 960) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleStageLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section ref={sectionRef} className="section about-section" id="about">
      <div className="container">
        <motion.div
          className="section-header about-section-header"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2 className="section-title about-title-centered">
            <span className="about-heading-gradient">About Me</span>
            <motion.span
              className="section-title-underline about-underline-centered"
              initial={prefersReducedMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden="true"
            />
          </h2>
        </motion.div>

        <div className="about-split-grid">
          <motion.div
            className="about-illustration-stage"
            onMouseMove={handleStageMove}
            onMouseLeave={handleStageLeave}
            initial={prefersReducedMotion ? false : { opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="about-ambient-glow" aria-hidden="true" />

            <motion.div
              className="about-illustration-wrap"
              style={prefersReducedMotion ? undefined : { x: imgX, y: imgY }}
              animate={
                prefersReducedMotion || !isAboutVisible
                  ? { y: 0 }
                  : { y: [0, -8, 0] }
              }
              transition={
                prefersReducedMotion || !isAboutVisible
                  ? { duration: 0.2 }
                  : { duration: 6, repeat: Infinity, ease: "easeInOut" }
              }
            >
              <img
                src="/images/about-developer.webp"
                alt="3D illustration of a software developer working on a laptop"
                width={800}
                height={800}
                loading="eager"
                decoding="async"
                className="about-developer-img"
              />
            </motion.div>

            {floatingIcons.map((item, idx) => {
              const Icon = item.Icon;
              return (
                <motion.div
                  key={item.id}
                  className={`about-floating-icon ${item.className}`}
                  title={item.label}
                  aria-hidden="true"
                  style={prefersReducedMotion ? undefined : { x: floatX, y: floatY }}
                >
                  <motion.span
                    className="about-floating-inner"
                    animate={
                      prefersReducedMotion || !isAboutVisible
                        ? { y: 0 }
                        : { y: [0, idx % 2 === 0 ? -7 : 7, 0] }
                    }
                    transition={
                      prefersReducedMotion || !isAboutVisible
                        ? { duration: 0.2 }
                        : {
                            duration: item.duration,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }
                    }
                  >
                    <Icon size={20} style={{ color: item.color }} />
                  </motion.span>
                </motion.div>
              );
            })}

            {floatingSnippets.map((snip, idx) => (
              <motion.div
                key={snip.id}
                className={`about-floating-snippet ${snip.className}`}
                aria-hidden="true"
                style={prefersReducedMotion ? undefined : { x: floatX, y: floatY }}
              >
                <motion.span
                  className="about-snippet-inner"
                  animate={
                    prefersReducedMotion || !isAboutVisible
                      ? { y: 0 }
                      : { y: [0, idx % 2 === 0 ? 6 : -6, 0] }
                  }
                  transition={
                    prefersReducedMotion || !isAboutVisible
                      ? { duration: 0.2 }
                      : {
                          duration: snip.duration,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }
                  }
                >
                  {snip.text}
                </motion.span>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            className="about-content-col"
            initial={prefersReducedMotion ? false : { opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <h3 className="about-content-heading">Software Developer &amp; Problem Solver</h3>

            <div className="about-paragraphs">
              <p className="about-paragraph">
                I&apos;m passionate about software development and building meaningful digital
                solutions. My academic background in Information Technology at the University of
                Moratuwa has provided me with a strong foundation in software engineering,
                database management and web technologies.
              </p>
              <p className="about-paragraph">
                Through hands-on projects, I have gained practical experience building responsive
                interfaces, full-stack applications, REST APIs and real-time systems using modern
                technologies.
              </p>
              <p className="about-paragraph">
                I enjoy solving problems, writing clean and maintainable code, and continuously
                exploring new technologies.
              </p>
            </div>

            <div className="about-tech-grid" aria-label="Core technologies">
              {techStackCards.map((tech, idx) => {
                const TechIcon = tech.Icon;
                return (
                  <motion.div
                    key={tech.id}
                    className="glass-card about-tech-card"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.4,
                      delay: prefersReducedMotion ? 0 : 0.12 + idx * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <span className="about-tech-icon" aria-hidden="true">
                      <TechIcon size={20} style={{ color: tech.color }} />
                    </span>
                    <span className="about-tech-name">{tech.name}</span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default About;
