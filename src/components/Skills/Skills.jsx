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
import { useEffect, useState } from "react";
import { Icon as IconifyIcon } from "@iconify/react";
import { Code2 } from "lucide-react";

import {
  getPublishedSkills,
} from "../../lib/skillsService";

import {
  normalizeSkillIcon,
} from "../../lib/skillIconService";

import {
  normalizeCategoryIcon,
  getRecommendedCategoryIcon,
} from "../../lib/categoryIcons";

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

function DynamicSkillIcon({
  skill,
  size = 17,
  professional = false,
}) {
  const [failed, setFailed] = useState(false);

  const icon = normalizeSkillIcon(skill);

  if (!failed && icon.iconSource === "iconify") {
    return (
      <IconifyIcon
        icon={icon.iconifyName}
        width={size}
        height={size}
        aria-hidden="true"
      />
    );
  }

  if (!failed && icon.iconSource === "custom") {
    return (
      <img
        src={icon.iconUrl}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        style={{
          width: size,
          height: size,
          objectFit: "contain",
          flexShrink: 0,
        }}
      />
    );
  }

  if (professional) {
    const ProfIcon =
      professionalIconMap[skill.iconKey] || Users;

    return <ProfIcon size={size} />;
  }

  const entry = skillIconMap[skill.iconKey];

  const FallbackIcon = entry?.Icon || Code2;

  return (
    <FallbackIcon
      size={size}
      style={{
        color: entry?.color || "var(--primary)",
      }}
      aria-hidden="true"
    />
  );
}

function Skills() {
  const prefersReducedMotion = useReducedMotion();

  const [skillsData, setSkillsData] = useState({
    categories: skillCategories,
    professional_skills: professionalSkills,
    currently_learning: currentlyLearning,
  });

  useEffect(() => {
    let active = true;

    getPublishedSkills()
      .then((data) => {
        if (active) setSkillsData(data);
      })
      .catch((error) => {
        console.warn(
          "Unable to load dynamic skills:",
          error.message
        );
      });

    return () => {
      active = false;
    };
  }, []);

  const categories = skillsData.categories.filter(
    (category) => category.skills.length > 0
  );

  const professional =
    skillsData.professional_skills;

  const learning =
    skillsData.currently_learning;

  const marqueeItems = [
    ...new Map(
      categories
        .flatMap((category) => category.skills)
        .map((skill) => [
          skill.name.toLowerCase(),
          skill,
        ])
    ).values(),
  ];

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
          {categories.map((category) => {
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
                    {normalizeCategoryIcon(category.categoryIcon) ||
                      !categoryIconMap[category.id] ? (
                      <IconifyIcon
                        icon={
                          normalizeCategoryIcon(category.categoryIcon) ||
                          getRecommendedCategoryIcon(category.title)
                        }
                        width={20}
                        height={20}
                        style={{ color: "inherit" }}
                      />
                    ) : (
                      <CategoryIcon size={20} />
                    )}
                  </div>
                  <div className="skill-category-meta">
                    <h3 className="skill-category-title">{category.title}</h3>
                    <p className="skill-category-desc">{category.description}</p>
                  </div>
                </div>

                <div className="skill-tiles-grid">
                  {category.skills.map((skill) => {


                    return (
                      <div key={skill.name} className="skill-tile">
                        <span
                          className="skill-tile-icon"
                          aria-hidden="true"
                        >
                          <DynamicSkillIcon
                            skill={skill}
                            size={17}
                          />
                        </span>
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
        {professional.length > 0 && (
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
              {professional.map((skill) => {

                return (
                  <motion.div
                    key={skill.name}
                    className="glass-card prof-skill-card"
                    variants={cardVariants}
                  >
                    <span className="prof-skill-icon-box" aria-hidden="true">
                      <DynamicSkillIcon
                        skill={skill}
                        size={20}
                        professional
                      />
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

              return (
                <div key={`${item.name}-${idx}`} className="marquee-chip">
                  <DynamicSkillIcon
                    skill={item}
                    size={16}
                  />
                  <span>{item.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Currently Learning Strip */}
        {learning.length > 0 && (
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
              {learning.map((item) => (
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
