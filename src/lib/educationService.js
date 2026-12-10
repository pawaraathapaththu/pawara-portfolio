import { supabase } from "./supabase";

export const EDUCATION_STATUSES = [
  "Undergraduate",
  "Ongoing",
  "Completed",
  "Awaiting Results",
  "On Hold",
];

export const EDUCATION_ICONS = [
  { name: "University", value: "lucide:graduation-cap" },
  { name: "Programming", value: "lucide:code-xml" },
  { name: "School", value: "lucide:book-open" },
  { name: "Certificate", value: "lucide:award" },
  { name: "Diploma", value: "lucide:scroll-text" },
  { name: "Technology", value: "lucide:monitor" },
  { name: "Institute", value: "lucide:school" },
  { name: "Training", value: "lucide:briefcase" },
  { name: "Research", value: "lucide:flask-conical" },
  { name: "Online Learning", value: "lucide:laptop" },
];

export function getRecommendedEducationIcon(value) {
  const text = String(value || "").toLowerCase();

  if (/software|programming|full.stack|coding/.test(text))
    return "lucide:code-xml";

  if (/degree|bachelor|university|master|bit/.test(text))
    return "lucide:graduation-cap";

  if (/school|advanced level|ordinary level|g.c.e/.test(text))
    return "lucide:book-open";

  if (/certificate|certification/.test(text))
    return "lucide:award";

  if (/diploma/.test(text))
    return "lucide:scroll-text";

  if (/online|course/.test(text))
    return "lucide:laptop";

  if (/training|professional/.test(text))
    return "lucide:briefcase";

  return "lucide:graduation-cap";
}

function cleanText(value, max = 200) {
  return String(value || "").trim().slice(0, max);
}

function safeLogoUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function normalizeEducation(item) {
  const focusAreas = Array.isArray(item.focus_areas)
    ? item.focus_areas
    : String(item.focus_areas || "").split(",");

  return {
    institution: cleanText(item.institution),
    category: cleanText(item.category),
    degree: cleanText(item.degree),
    period: cleanText(item.period, 100),

    status: EDUCATION_STATUSES.includes(item.status)
      ? item.status
      : "Ongoing",

    location: cleanText(item.location, 100),
    description: cleanText(item.description, 2000),

    focus_areas: [
      ...new Set(
        focusAreas
          .map((area) => cleanText(area, 100))
          .filter(Boolean)
      ),
    ].slice(0, 20),

    icon_key: /^[a-z0-9-]+:[a-z0-9-]+$/.test(
      item.icon_key || ""
    )
      ? item.icon_key
      : getRecommendedEducationIcon(item.degree),

    logo_url: safeLogoUrl(item.logo_url),
    published: item.published === true,

    sort_order: Math.max(
      0,
      Math.min(
        9999,
        Math.trunc(Number(item.sort_order) || 0)
      )
    ),

    updated_at: new Date().toISOString(),
  };
}

export async function getEducation() {
  const { data, error } = await supabase
    .from("education")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw error;

  return data || [];
}

export async function getPublishedEducation() {
  const { data, error } = await supabase
    .from("education")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw error;

  return (data || []).map((item) => ({
    id: item.id,
    institution: item.institution,
    category: item.category,
    degree: item.degree,
    period: item.period,
    status: item.status,
    location: item.location,
    description: item.description,
    focusAreas: item.focus_areas || [],
    iconKey: item.icon_key,
    logoUrl: safeLogoUrl(item.logo_url),
  }));
}

export async function saveEducation(item) {
  const payload = normalizeEducation(item);

  if (!payload.institution || !payload.degree) {
    throw new Error(
      "Institution and qualification are required."
    );
  }

  const query = item.id
    ? supabase
        .from("education")
        .update(payload)
        .eq("id", item.id)
    : supabase
        .from("education")
        .insert(payload);

  const { data, error } = await query
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function deleteEducation(id) {
  const { error } = await supabase
    .from("education")
    .delete()
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw error;
}

export async function toggleEducationPublished(
  id,
  published
) {
  const { data, error } = await supabase
    .from("education")
    .update({
      published,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function uploadEducationLogo(file) {
  const extensions = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
  };

  if (!file || !extensions[file.type]) {
    throw new Error(
      "Please select a PNG, JPG or WebP image."
    );
  }

  if (file.size > 2 * 1024 * 1024) {
    throw new Error(
      "Logo image must be smaller than 2 MB."
    );
  }

  const path =
    `education/${crypto.randomUUID()}.${extensions[file.type]}`;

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