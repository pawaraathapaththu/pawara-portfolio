import { supabase } from "./supabase";

const COLLECTIONS = [
  "logos",
  "devicon",
  "simple-icons",
  "skill-icons",
  "mdi",
];

export function isValidIconifyName(value) {
  return (
    typeof value === "string" &&
    /^[a-z0-9-]+:[a-z0-9-]+$/.test(value) &&
    value.length <= 150
  );
}

export function normalizeIconUrl(value) {
  try {
    const url = new URL(value);

    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password
    ) {
      return "";
    }

    return url.href.length <= 2048
      ? url.href
      : "";
  } catch {
    return "";
  }
}

export async function searchTechnologyIcons(
  query,
  signal
) {
  const search = query.trim();

  if (search.length < 2) return [];

  const params = new URLSearchParams({
    query: search,
    limit: "64",
    prefixes: COLLECTIONS.join(","),
  });

  const response = await fetch(
    `https://api.iconify.design/search?${params}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error(
      "Unable to search icons. Please try again."
    );
  }

  const data = await response.json();

  return [
    ...new Set(
      (data.icons || []).filter(
        isValidIconifyName
      )
    ),
  ];
}

export async function uploadSkillIcon(file) {
  if (!file) {
    throw new Error("Please select an icon.");
  }

  const allowedTypes = {
    "image/png": "png",
    "image/webp": "webp",
    "image/jpeg": "jpg",
  };

  const extension = allowedTypes[file.type];

  if (!extension) {
    throw new Error(
      "Only PNG, WebP and JPG icons are allowed."
    );
  }

  if (file.size > 2 * 1024 * 1024) {
    throw new Error(
      "Maximum icon size is 2 MB."
    );
  }

  const path =
    `skills/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from("portfolio-assets")
    .upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from("portfolio-assets")
    .getPublicUrl(path);

  return data.publicUrl;
}

export function normalizeSkillIcon(item) {
  const iconifyName = isValidIconifyName(
    item?.iconifyName
  )
    ? item.iconifyName
    : "";

  const iconUrl = normalizeIconUrl(
    item?.iconUrl || ""
  );

  const iconSource =
    item?.iconSource === "iconify" && iconifyName
      ? "iconify"
      : item?.iconSource === "custom" && iconUrl
        ? "custom"
        : "builtin";

  return {
    iconSource,
    iconifyName,
    iconUrl,
  };
}