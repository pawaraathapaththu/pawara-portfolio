
import { supabase } from "./supabase";

export const ABOUT_ICONS = [
  { key: "react", label: "React.js", color: "#38bdf8" },
  { key: "nodejs", label: "Node.js", color: "#4ade80" },
  { key: "php", label: "PHP", color: "#a78bfa" },
  { key: "mysql", label: "MySQL", color: "#22d3ee" },
  { key: "javascript", label: "JavaScript", color: "#f7df1e" },
  { key: "typescript", label: "TypeScript", color: "#3178c6" },
  { key: "html", label: "HTML5", color: "#e34f26" },
  { key: "css", label: "CSS3", color: "#1572b6" },
  { key: "python", label: "Python", color: "#3776ab" },
  { key: "java", label: "Java", color: "#f89820" },
  { key: "git", label: "Git", color: "#f05032" },
  { key: "github", label: "GitHub", color: "#94a3b8" },
  { key: "mongodb", label: "MongoDB", color: "#47a248" },
  { key: "code", label: "Other Technology", color: "#60a5fa" },
];

export const DEFAULT_ABOUT = {
  section_title: "About Me",
  heading: "Software Developer & Problem Solver",

  paragraphs: [
    "I'm passionate about software development and building meaningful digital solutions. My academic background in Information Technology at the University of Moratuwa has provided me with a strong foundation in software engineering, database management and web technologies.",

    "Through hands-on projects, I have gained practical experience building responsive interfaces, full-stack applications, REST APIs and real-time systems using modern technologies.",

    "I enjoy solving problems, writing clean and maintainable code, and continuously exploring new technologies.",
  ],

  illustration_url: "/images/about-developer.webp",

  illustration_alt:
    "3D illustration of a software developer working on a laptop",

  technologies: [
    {
      id: "react",
      name: "React.js",
      iconKey: "react",
      color: "#38bdf8",
    },
    {
      id: "nodejs",
      name: "Node.js",
      iconKey: "nodejs",
      color: "#4ade80",
    },
    {
      id: "php",
      name: "PHP",
      iconKey: "php",
      color: "#a78bfa",
    },
    {
      id: "mysql",
      name: "MySQL",
      iconKey: "mysql",
      color: "#22d3ee",
    },
  ],
};

function cleanText(value, fallback, maxLength) {
  if (typeof value !== "string") return fallback;

  return value.trim().slice(0, maxLength) || fallback;
}

function safeImageUrl(value) {
  if (typeof value !== "string") {
    return DEFAULT_ABOUT.illustration_url;
  }

  if (value.startsWith("/") && !value.startsWith("//") &&
      !value.includes("\\")) {
    return value;
  }

  try {
    const url = new URL(value);

    if (url.protocol === "https:") {
      return url.href;
    }
  } catch {
    // Use default illustration.
  }

  return DEFAULT_ABOUT.illustration_url;
}

export function normalizeAbout(settings) {
  const source = settings || DEFAULT_ABOUT;

  const paragraphs = Array.isArray(source.paragraphs)
    ? source.paragraphs
        .filter((item) => typeof item === "string")
        .map((item) => item.trim().slice(0, 1500))
        .filter(Boolean)
        .slice(0, 10)
    : DEFAULT_ABOUT.paragraphs;

  const technologies = Array.isArray(source.technologies)
    ? source.technologies
        .filter(
          (item) =>
            item &&
            typeof item.name === "string" &&
            item.name.trim()
        )
        .slice(0, 24)
        .map((item, index) => ({
          id: cleanText(item.id, String(index), 80),

          name: cleanText(
            item.name,
            "Technology",
            50
          ),

          iconKey: ABOUT_ICONS.some(
            (icon) => icon.key === item.iconKey
          )
            ? item.iconKey
            : "code",

          color: /^#[0-9a-f]{6}$/i.test(item.color)
            ? item.color
            : "#60a5fa",
        }))
    : DEFAULT_ABOUT.technologies;

  return {
    section_title: cleanText(
      source.section_title,
      DEFAULT_ABOUT.section_title,
      80
    ),

    heading: cleanText(
      source.heading,
      DEFAULT_ABOUT.heading,
      150
    ),

    paragraphs,

    illustration_url: safeImageUrl(
      source.illustration_url
    ),

    illustration_alt: cleanText(
      source.illustration_alt,
      DEFAULT_ABOUT.illustration_alt,
      200
    ),

    technologies,
  };
}

export async function getAboutSettings() {
  const { data, error } = await supabase
    .from("about_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (error) throw error;

  return {
    ...normalizeAbout(data),
    previous_settings: data.previous_settings || null,
    updated_at: data.updated_at,
  };
}

export async function saveAboutSettings(settings) {
  const current = await getAboutSettings();

  const { data, error } = await supabase
    .from("about_settings")
    .update({
      ...normalizeAbout(settings),
      previous_settings: normalizeAbout(current),
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .eq("updated_at", current.updated_at)
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function restorePreviousAbout() {
  const current = await getAboutSettings();

  if (!current.previous_settings) {
    throw new Error("No previous version available.");
  }

  return saveAboutSettings(
    current.previous_settings
  );
}

export async function uploadAboutImage(file) {
  if (!file) {
    throw new Error("Please select an image.");
  }

  const allowedTypes = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  const extension = allowedTypes[file.type];

  if (!extension) {
    throw new Error("Only JPG, PNG and WebP images are allowed.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be smaller than 5 MB.");
  }

  const path = `about/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from("portfolio-assets")
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from("portfolio-assets")
    .getPublicUrl(path);

  return data.publicUrl;
}
