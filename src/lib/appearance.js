import { supabase } from "./supabase";

export const THEME_PRESETS = [
  {
    theme_name: "Electric Ocean",
    background: "#070b14",
    primary_color: "#3b82f6",
    secondary_color: "#22d3ee",
    accent_color: "#8b5cf6",
  },
  {
    theme_name: "Cyber Violet",
    background: "#0c0918",
    primary_color: "#8b5cf6",
    secondary_color: "#c084fc",
    accent_color: "#6366f1",
  },
  {
    theme_name: "Midnight Emerald",
    background: "#071410",
    primary_color: "#10b981",
    secondary_color: "#34d399",
    accent_color: "#14b8a6",
  },
  {
    theme_name: "Arctic Blue",
    background: "#0b1120",
    primary_color: "#60a5fa",
    secondary_color: "#bae6fd",
    accent_color: "#64748b",
  },
  {
    theme_name: "Obsidian Gold",
    background: "#101012",
    primary_color: "#d4af37",
    secondary_color: "#f5d78e",
    accent_color: "#a78b5a",
  },
  {
    theme_name: "Sunset Rose",
    background: "#150d18",
    primary_color: "#f472b6",
    secondary_color: "#fb923c",
    accent_color: "#a78bfa",
  },
];

export const DEFAULT_THEME = THEME_PRESETS[0];

export function isValidColor(value) {
  return (
    typeof value === "string" &&
    /^#[0-9a-f]{6}$/i.test(value)
  );
}

export function normalizeAppearance(settings) {
  const result = { ...DEFAULT_THEME };

  if (!settings) return result;

  if (typeof settings.theme_name === "string") {
    result.theme_name =
      settings.theme_name.trim().slice(0, 80) ||
      DEFAULT_THEME.theme_name;
  }

  const keys = [
    "background",
    "primary_color",
    "secondary_color",
    "accent_color",
  ];

  for (const key of keys) {
    if (isValidColor(settings[key])) {
      result[key] = settings[key];
    }
  }

  return result;
}

export async function getAppearance() {
  const { data, error } = await supabase
    .from("appearance_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (error) throw error;

  return normalizeAppearance(data);
}

export async function saveAppearance(settings) {
  const appearance = normalizeAppearance(settings);

  const { data, error } = await supabase
    .from("appearance_settings")
    .update({
      ...appearance,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .select()
    .single();

  if (error) throw error;

  return normalizeAppearance(data);
}