const API = "https://api.github.com";

async function request(path, optional = false) {
  const response = await fetch(`${API}${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
    },
  });

  if (
    response.status === 403 ||
    response.status === 429
  ) {
    throw new Error(
      "GitHub API limit reached or access denied. Try again later."
    );
  }

  if (optional && response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? "Repository not found. Make sure it is public."
        : `GitHub request failed (${response.status}).`
    );
  }

  return response.json();
}

function parseRepository(value) {
  let url;

  try {
    url = new URL(value.trim());
  } catch {
    throw new Error("Enter a valid GitHub repository URL.");
  }

  if (
    url.hostname !== "github.com" ||
    url.protocol !== "https:"
  ) {
    throw new Error("Only HTTPS GitHub URLs are supported.");
  }

  const parts = url.pathname.split("/").filter(Boolean);

  if (parts.length !== 2) {
    throw new Error(
      "Enter the main repository URL."
    );
  }

  const owner = parts[0];
  const repo = parts[1].replace(/\.git$/i, "");

  if (
    !/^[a-zA-Z0-9-]+$/.test(owner) ||
    !/^[a-zA-Z0-9_.-]+$/.test(repo)
  ) {
    throw new Error("Invalid repository URL.");
  }

  return { owner, repo };
}

function formatTitle(name) {
  return name
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function decodeReadme(data) {
  if (!data?.content) return "";

  const binary = atob(data.content.replace(/\s/g, ""));

  return new TextDecoder().decode(
    Uint8Array.from(binary, (char) => char.charCodeAt(0))
  );
}

function getHighlights(readme) {
  const lines = readme.split(/\r?\n/);
  const highlights = [];

  let inFeatures = false;

  for (const line of lines) {
    if (/^#{1,6}\s/.test(line)) {
      inFeatures = /features|highlights|functionalities/i.test(line);
      continue;
    }

    if (!inFeatures) continue;

    const match = line.match(
      /^\s*(?:[-*+]|\d+\.)\s+(.+)/
    );

    if (match) {
      const text = match[1]
        .replace(/[*`]/g, "")
        .trim();

      if (text) highlights.push(text);
    }

    if (highlights.length >= 8) break;
  }

  return highlights;
}

function getGallery(readme, repository, branch, readmePath) {
  const directory = readmePath.includes("/")
    ? readmePath.slice(0, readmePath.lastIndexOf("/") + 1)
    : "";

  const base =
    `https://raw.githubusercontent.com/${repository}/` +
    `${encodeURIComponent(branch)}/${directory}`;

  const matches = [
    ...readme.matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g),
    ...readme.matchAll(/<img\b[^>]*src=["']([^"']+)["'][^>]*>/gi),
  ];

  const gallery = [];
  const seen = new Set();

  for (const match of matches) {
    const source = match[2] || match[1];

    if (
      /shields\.io|badge|github-readme-stats|visitor|logo/i.test(source)
    ) {
      continue;
    }

    try {
      const url = new URL(source, base);

      if (url.protocol !== "https:") continue;

      if (!/\.(png|jpe?g|webp|gif)$/i.test(url.pathname)) {
        continue;
      }

      if (seen.has(url.href)) continue;

      seen.add(url.href);

      gallery.push({
        src: url.href,
        label:
          (match[2] ? match[1] : "") ||
          `Screenshot ${gallery.length + 1}`,
      });
    } catch {
      continue;
    }

    if (gallery.length >= 12) break;
  }

  return gallery;
}

function getTechnologies(languages, readme, topics) {
  const technologies = new Set(
    Object.keys(languages || {})
  );

  const content = `${readme}\n${topics.join(" ")}`;

  const known = [
    ["React.js", /\breact(?:\.js|js)?\b/i],
    ["Node.js", /\bnode(?:\.js|js)\b/i],
    ["Express.js", /\bexpress(?:\.js|js)?\b/i],
    ["Next.js", /\bnext(?:\.js|js)\b/i],
    ["Vue.js", /\bvue(?:\.js|js)?\b/i],
    ["Angular", /\bangular\b/i],
    ["PHP", /\bphp\b/i],
    ["MySQL", /\bmysql\b/i],
    ["MongoDB", /\bmongodb\b/i],
    ["PostgreSQL", /\bpostgres(?:ql)?\b/i],
    ["Supabase", /\bsupabase\b/i],
    ["Firebase", /\bfirebase\b/i],
    ["Socket.IO", /\bsocket\.io\b/i],
    ["Tailwind CSS", /\btailwind\b/i],
    ["Android SDK", /\bandroid\b/i],
    ["Windows Forms", /\bwinforms\b|windows forms/i],
    ["REST API", /\brest(?:ful)?\s+apis?\b/i],
    ["Docker", /\bdocker\b/i],
    ["Vite", /\bvite\b/i],
  ];

  for (const [name, pattern] of known) {
    if (pattern.test(content)) {
      technologies.add(name);
    }
  }

  return [...technologies];
}

function getCategory(technologies, readme) {
  const content =
    `${technologies.join(" ")} ${readme}`.toLowerCase();

  if (/android|flutter|react native/.test(content)) {
    return "Mobile";
  }

  if (/windows forms|winforms|wpf/.test(content)) {
    return "Desktop";
  }

  const frontend =
    /react|vue|angular|html|css/.test(content);

  const backend =
    /php|node\.js|express|mysql|mongodb|django|spring boot/.test(content);

  if (frontend && backend) return "Full-Stack";
  if (frontend) return "Frontend";
  if (backend) return "Backend";

  return "Full-Stack";
}

export async function importGitHubProject(value) {
  const { owner, repo } = parseRepository(value);

  const path = `/repos/${owner}/${repo}`;

  const repository = await request(path);

  const [languages, readmeData] = await Promise.all([
    request(`${path}/languages`, true),
    request(`${path}/readme`, true),
  ]);

  const readme = decodeReadme(readmeData);

  const technologies = getTechnologies(
    languages,
    readme,
    repository.topics || []
  );

  const gallery = getGallery(
    readme,
    repository.full_name,
    repository.default_branch,
    readmeData?.path || "README.md"
  );

  let liveUrl = "";

  try {
    const homepage = new URL(repository.homepage);

    if (homepage.protocol === "https:") {
      liveUrl = homepage.href;
    }
  } catch {
    // No valid live demo URL.
  }

  return {
    title: formatTitle(repository.name),
    description: repository.description || "",
    category: getCategory(technologies, readme),
    technologies: technologies.join(", "),
    highlights: getHighlights(readme).join("\n"),
    github_url: repository.html_url,
    live_url: liveUrl,
    cover_image: gallery[0]?.src || "",
    gallery,
  };
}