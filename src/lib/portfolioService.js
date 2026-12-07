import { supabase } from "./supabase";

function safeUrl(value, allowLocal = false) {
  if (typeof value !== "string") return null;

  const url = value.trim();

  if (
    allowLocal &&
    url.startsWith("/") &&
    !url.startsWith("//") &&
    !url.includes("\\")
  ) {
    return url;
  }

  try {
    const parsed = new URL(url);

    if (["https:", "http:"].includes(parsed.protocol)) {
      return parsed.href;
    }
  } catch {
    return null;
  }

  return null;
}

function stringArray(value) {
  if (!Array.isArray(value)) return [];

  return value.filter(
    (item) => typeof item === "string" && item.trim()
  );
}

function formatDate(value) {
  if (!value) return null;

  const date = new Date(`${value}T00:00:00Z`);

  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function mapGallery(gallery) {
  if (!Array.isArray(gallery)) return [];

  return gallery
    .filter((item) => item && typeof item === "object")
    .map((item) => ({
      src: safeUrl(item.src, true),
      label: item.label || "Project Preview",
      type: item.type === "video" ? "video" : "image",
      poster: safeUrl(item.poster, true),
      isMobile: Boolean(item.isMobile),
    }))
    .filter((item) => item.src);
}

function mapProject(row) {
  return {
    id: row.slug || row.id,
    title: row.title || "Untitled Project",
    category: row.category || "Other",
    featured: Boolean(row.featured),
    summary: row.description || "",
    highlights: stringArray(row.highlights),
    technologies: stringArray(row.technologies),
    githubUrl: safeUrl(row.github_url),
    liveUrl: safeUrl(row.live_url),
    image: safeUrl(row.cover_image, true),
    screenshots: mapGallery(row.gallery),
  };
}

function mapCertificate(row) {
  return {
    id: row.slug || row.id,
    title: row.title || "Untitled Certificate",
    issuer: row.issuer || "",
    category: row.category || "Other",
    featured: Boolean(row.featured),
    description: row.description || "",
    issueDate: formatDate(row.issue_date),
    credentialId: row.credential_id || null,
    verifyUrl: safeUrl(row.verification_url),
    image: safeUrl(row.image_url, true),
    pdfUrl: safeUrl(row.pdf_url, true),
    pdfFileName:
      row.pdf_file_name ||
      `${row.slug || row.id}.pdf`,
  };
}

export async function getPublishedProjects() {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw error;

  return (data || []).map(mapProject);
}

export async function getPublishedCertificates() {
  const { data, error } = await supabase
    .from("certificates")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw error;

  return (data || []).map(mapCertificate);
}