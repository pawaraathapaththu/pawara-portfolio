import { motion, useReducedMotion } from "framer-motion";
import {
  FaReact,
  FaJs,
  FaHtml5,
  FaCss3Alt,
  FaNodeJs,
  FaPhp,
  FaDatabase,
  FaGitAlt,
  FaGithub,
} from "react-icons/fa";
import { SiSocketdotio, SiPostman } from "react-icons/si";
import { VscVscode } from "react-icons/vsc";
import {
  Webhook,
  Layout,
  Server,
  Database,
  Wrench,
  Sparkles,
  Users,
  Lightbulb,
  FolderKanban,
  MessageSquare,
} from "lucide-react";
import {
  skillCategories,
  currentlyLearning,
  professionalSkills,
} from "../../data/portfolioData";
import "./Skills.css";

const skillIconMap = {
  react: { Icon: FaReact, color: "#38bdf8" },
  javascript: { Icon: FaJs, color: "#facc15" },
  html: { Icon: FaHtml5, color: "#fb923c" },
  css: { Icon: FaCss3Alt, color: "#60a5fa" },
  nodejs: { Icon: FaNodeJs, color: "#4ade80" },
  php: { Icon: FaPhp, color: "#a78bfa" },
  api: { Icon: Webhook, color: "#22d3ee" },
  socketio: { Icon: SiSocketdotio, color: "var(--text-heading)" },
  mysql: { Icon: FaDatabase, color: "#38bdf8" },
  sql: { Icon: Database, color: "#60a5fa" },
  git: { Icon: FaGitAlt, color: "#f87171" },
  github: { Icon: FaGithub, color: "var(--text-heading)" },
  vscode: { Icon: VscVscode, color: "#3b82f6" },
  postman: { Icon: SiPostman, color: "#fb923c" },
};

const categoryIconMap = {
  frontend: Layout,
  backend: Server,
  database: Database,
  tools: Wrench,
};

const professionalIconMap = {
  teamwork: Users,
  creativity: Lightbulb,
  management: FolderKanban,
  communication: MessageSquare,
};

const marqueeItems = [
  { name: "React.js", iconKey: "react" },
  { name: "JavaScript", iconKey: "javascript" },
  { name: "HTML5", iconKey: "html" },
  { name: "CSS3", iconKey: "css" },
  { name: "Node.js", iconKey: "nodejs" },
  { name: "PHP", iconKey: "php" },
  { name: "REST APIs", iconKey: "api" },
  { name: "Socket.IO", iconKey: "socketio" },
  { name: "MySQL", iconKey: "mysql" },
  { name: "SQL", iconKey: "sql" },
  { name: "Git", iconKey: "git" },
  { name: "GitHub", iconKey: "github" },
  { name: "VS Code", iconKey: "vscode" },
  { name: "Postman", iconKey: "postman" },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

function Skills() {
  const prefersReducedMotion = useReducedMotion();

  const handleCardMouseMove = (e) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  };

  return (
    <section className="section" id="skills">
      <div className="container">
        <motion.div
          className="section-header"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
        >
          <span className="section-eyebrow">Technical Skills</span>
          <h2 className="section-title section-title-decorated">
            <span>Technologies &amp; Tools</span>
            <motion.span
              className="section-title-underline"
              initial={prefersReducedMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden="true"
            />
          </h2>
          <p className="section-subtitle">
            Core languages, frameworks, and tools I use to design and build full-stack web
            applications.
          </p>
        </motion.div>

        <motion.div
          className="skills-grid"
          variants={containerVariants}
          initial={prefersReducedMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.12 }}
        >
          {skillCategories.map((category) => {
            const CategoryIcon = categoryIconMap[category.id] || Layout;
            return (
              <motion.div
                key={category.id}
                className="glass-card skill-category-card"
                variants={cardVariants}
                onMouseMove={handleCardMouseMove}
              >
                <div className="skill-card-spotlight" aria-hidden="true" />

                <div className="skill-category-header">
                  <div className="skill-category-icon" aria-hidden="true">
                    <CategoryIcon size={20} />
                  </div>
                  <div className="skill-category-meta">
                    <h3 className="skill-category-title">{category.title}</h3>
                    <p className="skill-category-desc">{category.description}</p>
                  </div>
                </div>

                <div className="skill-tiles-grid">
                  {category.skills.map((skill) => {
                    const entry = skillIconMap[skill.iconKey];
                    const SkillIcon = entry?.Icon;
                    const iconColor = entry?.color || "var(--primary)";

                    return (
                      <div key={skill.name} className="skill-tile">
                        {SkillIcon && (
                          <span
                            className="skill-tile-icon"
                            style={{ color: iconColor }}
                            aria-hidden="true"
                          >
                            <SkillIcon size={17} />
                          </span>
                        )}
                        <span className="skill-tile-name">{skill.name}</span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Professional Skills Row */}
        {professionalSkills && professionalSkills.length > 0 && (
          <div className="prof-skills-block">
            <div className="prof-skills-header">
              <h3 className="prof-skills-heading">Professional Skills</h3>
              <span className="prof-skills-underline" aria-hidden="true" />
            </div>

            <motion.div
              className="prof-skills-grid"
              variants={containerVariants}
              initial={prefersReducedMotion ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
            >
              {professionalSkills.map((skill) => {
                const ProfIcon = professionalIconMap[skill.iconKey] || Users;
                return (
                  <motion.div
                    key={skill.name}
                    className="glass-card prof-skill-card"
                    variants={cardVariants}
                  >
                    <span className="prof-skill-icon-box" aria-hidden="true">
                      <ProfIcon size={20} />
                    </span>
                    <span className="prof-skill-label">{skill.name}</span>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        )}

        {/* Infinite Marquee Strip */}
        <div className="skills-marquee-wrap" aria-label="Technology stack marquee">
          <div className="skills-marquee-track">
            {[...marqueeItems, ...marqueeItems].map((item, idx) => {
              const entry = skillIconMap[item.iconKey];
              const ItemIcon = entry?.Icon;
              const iconColor = entry?.color || "var(--primary)";
              return (
                <div key={`${item.name}-${idx}`} className="marquee-chip">
                  {ItemIcon && (
                    <ItemIcon size={16} style={{ color: iconColor }} aria-hidden="true" />
                  )}
                  <span>{item.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Currently Learning Strip */}
        {currentlyLearning && currentlyLearning.length > 0 && (
          <motion.div
            className="glass-card learning-strip"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="learning-label">
              <Sparkles size={16} aria-hidden="true" />
              <span>Currently Learning</span>
            </div>
            <div className="learning-chips">
              {currentlyLearning.map((item) => (
                <span key={item} className="learning-chip">
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}

export default Skills;
