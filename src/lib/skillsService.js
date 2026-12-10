import { supabase } from "./supabase";
import { normalizeSkillIcon } from "./skillIconService";
import { normalizeCategoryIcon } from "./categoryIcons";

import {
  skillCategories,
  professionalSkills,
  currentlyLearning,
} from "../data/portfolioData";

export const DEFAULT_SKILLS = {
  categories: skillCategories,
  professional_skills: professionalSkills,
  currently_learning: currentlyLearning,
};

export const SKILL_ICONS = [
  { key: "react", label: "React.js" },
  { key: "javascript", label: "JavaScript" },
  { key: "html", label: "HTML5" },
  { key: "css", label: "CSS3" },
  { key: "nodejs", label: "Node.js" },
  { key: "php", label: "PHP" },
  { key: "api", label: "REST APIs" },
  { key: "socketio", label: "Socket.IO" },
  { key: "mysql", label: "MySQL" },
  { key: "sql", label: "SQL" },
  { key: "git", label: "Git" },
  { key: "github", label: "GitHub" },
  { key: "vscode", label: "VS Code" },
  { key: "postman", label: "Postman" },
  { key: "python", label: "Python" },
  { key: "java", label: "Java" },
  { key: "typescript", label: "TypeScript" },
  { key: "tailwind", label: "Tailwind CSS" },
  { key: "express", label: "Express.js" },
  { key: "mongodb", label: "MongoDB" },
  { key: "csharp", label: "C#" },
  { key: "cpp", label: "C++" },
  { key: "kotlin", label: "Kotlin" },
  { key: "angular", label: "Angular" },
  { key: "supabase", label: "Supabase" },
  { key: "vercel", label: "Vercel" },
  { key: "code", label: "Other Technology" },
];

export const PROFESSIONAL_ICONS = [
  { key: "teamwork", label: "Teamwork" },
  { key: "creativity", label: "Creativity" },
  { key: "management", label: "Management" },
  { key: "communication", label: "Communication" },
];

function cleanText(value, maxLength = 80) {
  return typeof value === "string"
    ? value.trim().slice(0, maxLength)
    : "";
}

function normalizeItems(items, icons, fallbackIcon) {
  if (!Array.isArray(items)) return [];

  const seen = new Set();

  return items
    .filter((item) => item && cleanText(item.name))
    .map((item) => ({
      name: cleanText(item.name),

      published: item.published !== false,

      iconKey: icons.some(
        (icon) => icon.key === item.iconKey
      )
        ? item.iconKey
        : fallbackIcon,

      // Dynamic icon support
      ...normalizeSkillIcon(item),
    }))
    .filter((item) => {
      const key = item.name.toLowerCase();

      if (seen.has(key)) return false;

      seen.add(key);
      return true;
    })
    .slice(0, 40);
}

export function normalizeSkills(settings) {
  const source = settings || DEFAULT_SKILLS;

  const categories = Array.isArray(source.categories)
    ? source.categories
        .filter(
          (category) =>
            category && cleanText(category.title)
        )
        .slice(0, 12)
        .map((category, index) => ({
          id:
            cleanText(category.id) ||
            `category-${index}`,

          title: cleanText(category.title),

          categoryIcon: normalizeCategoryIcon(
            category.categoryIcon
          ),

          description: cleanText(
            category.description,
            300
          ),

          skills: normalizeItems(
            category.skills,
            SKILL_ICONS,
            "code"
          ),
        }))
    : DEFAULT_SKILLS.categories;

  const professional = Array.isArray(
    source.professional_skills
  )
    ? normalizeItems(
        source.professional_skills,
        PROFESSIONAL_ICONS,
        "teamwork"
      )
    : DEFAULT_SKILLS.professional_skills;

  const learning = Array.isArray(
    source.currently_learning
  )
    ? [
        ...new Set(
          source.currently_learning
            .map((item) => cleanText(item))
            .filter(Boolean)
        ),
      ].slice(0, 30)
    : DEFAULT_SKILLS.currently_learning;

  return {
    categories,
    professional_skills: professional,
    currently_learning: learning,
  };
}

export async function getSkillsSettings() {
  const { data, error } = await supabase
    .from("skills_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (error) throw error;

  return {
    ...normalizeSkills(data),

    previous_settings:
      data.previous_settings || null,

    updated_at: data.updated_at,
  };
}

export async function getPublishedSkills() {
  const settings = await getSkillsSettings();

  return {
    categories: settings.categories.map(
      (category) => ({
        ...category,

        skills: category.skills.filter(
          (skill) => skill.published !== false
        ),
      })
    ),

    professional_skills:
      settings.professional_skills.filter(
        (skill) => skill.published !== false
      ),

    currently_learning:
      settings.currently_learning,
  };
}

export async function saveSkillsSettings(settings) {
  const current = await getSkillsSettings();

  const expectedVersion =
    settings.updated_at || current.updated_at;

  if (expectedVersion !== current.updated_at) {
    throw new Error(
      "Skills were updated elsewhere. Please reload and try again."
    );
  }

  const { data, error } = await supabase
    .from("skills_settings")
    .update({
      ...normalizeSkills(settings),

      previous_settings:
        normalizeSkills(current),

      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .eq("updated_at", expectedVersion)
    .select()
    .single();

  if (error) throw error;

  return {
    ...normalizeSkills(data),

    previous_settings:
      data.previous_settings || null,

    updated_at: data.updated_at,
  };
}

export async function restorePreviousSkills() {
  const current = await getSkillsSettings();

  if (!current.previous_settings) {
    throw new Error(
      "No previous version available."
    );
  }

  return saveSkillsSettings({
    ...current.previous_settings,
    updated_at: current.updated_at,
  });
}