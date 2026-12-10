
import { supabase } from "./supabase";

export const DEFAULT_HERO = {
  greeting: "Hello, I'm",
  first_name: "Pawara",
  last_name: "Athapaththu",
  description:
    "Passionate about building modern, scalable web applications with clean code, intuitive interfaces, and meaningful user experiences.",
  animated_roles: [
    "Software Engineer",
    "Full-Stack Developer",
    "React Developer",
    "Problem Solver",
  ],
  education_label: "BIT, University of Moratuwa",
  location: "Kurunegala, Sri Lanka",
  profile_image: "/profile-transparent.png",
};

const HERO_FIELDS = Object.keys(DEFAULT_HERO);

const PUBLIC_COLUMNS = [
  "id",
  ...HERO_FIELDS,
  "updated_at",
].join(",");

function normalizeHero(data) {
  const result = { ...DEFAULT_HERO };

  if (!data) return result;

  for (const key of HERO_FIELDS) {
    if (key === "animated_roles") continue;

    if (
      typeof data[key] === "string" &&
      data[key].trim()
    ) {
      result[key] = data[key].trim();
    }
  }

  if (Array.isArray(data.animated_roles)) {
    const roles = data.animated_roles
      .filter((role) => typeof role === "string")
      .map((role) => role.trim().slice(0, 60))
      .filter(Boolean)
      .slice(0, 10);

    if (roles.length) {
      result.animated_roles = roles;
    }
  }

  return result;
}

export async function getHeroSettings() {
  const { data, error } = await supabase
    .from("hero_settings")
    .select(PUBLIC_COLUMNS)
    .eq("id", 1)
    .single();

  if (error) throw error;

  return normalizeHero(data);
}

export async function getAdminHeroSettings() {
  const { data, error } = await supabase
    .from("hero_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (error) throw error;

  return {
    ...normalizeHero(data),
    previous_version: data.previous_version,
    updated_at: data.updated_at,
  };
}

export async function saveHeroSettings(settings) {
  const current = await getAdminHeroSettings();

  const { data, error } = await supabase
    .from("hero_settings")
    .update({
      ...normalizeHero(settings),
      previous_version: normalizeHero(current),
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .eq("updated_at", current.updated_at)
    .select("*")
    .single();

  if (error) throw error;

  return data;
}

export async function restoreHeroSettings() {
  const current = await getAdminHeroSettings();

  if (!current.previous_version) {
    throw new Error("No previous version available.");
  }

  return saveHeroSettings(current.previous_version);
}

export async function uploadHeroImage(file) {
  const allowedTypes = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  const extension = allowedTypes[file?.type];

  if (!extension) {
    throw new Error("Please select a JPG, PNG or WebP image.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image size must be less than 5 MB.");
  }

  const path = `hero/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from("portfolio-assets")
    .upload(path, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from("portfolio-assets")
    .getPublicUrl(path);

  return data.publicUrl;
}
