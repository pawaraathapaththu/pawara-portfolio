
const API = "https://api.github.com";

async function request(path, optional = false) {
  const response = await fetch(`${API}${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
    },
  });

  if (response.status === 403 || response.status === 429) {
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
    throw new Error("Enter the main repository URL.");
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

function decodeContent(data) {
  if (!data?.content) return "";

  const binary = atob(data.content.replace(/\s/g, ""));

  return new TextDecoder().decode(
    Uint8Array.from(binary, (char) => char.charCodeAt(0))
  );
}

function cleanMarkdown(value) {
  return value
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[*`_]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getHighlights(readme) {
  const lines = readme.split(/\r?\n/);
  const highlights = [];

  let inFeatures = false;
  let inCode = false;

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inCode = !inCode;
      continue;
    }

    if (inCode) continue;

    if (/^#{1,6}\s/.test(line)) {
      inFeatures =
        /features|highlights|functionalities|capabilities/i.test(
          line
        );
      continue;
    }

    if (!inFeatures) continue;

    const match = line.match(
      /^\s*(?:[-*+]|\d+\.)\s+(.+)/
    );

    if (match) {
      const text = cleanMarkdown(match[1]);

      if (text && !highlights.includes(text)) {
        highlights.push(text);
      }
    }

    if (highlights.length >= 8) break;
  }

  return highlights;
}

function getReadmeOverview(readme) {
  const lines = readme.split(/\r?\n/);
  const paragraphs = [];

  let inCode = false;
  let allowedSection = true;

  for (const line of lines) {
    const trimmed = line.trim();

    if (/^```/.test(trimmed)) {
      inCode = !inCode;
      continue;
    }

    if (inCode) continue;

    if (/^#{1,6}\s/.test(trimmed)) {
      const level = trimmed.match(/^#+/)[0].length;

      allowedSection =
        level === 1 ||
        /overview|about|introduction|description/i.test(
          trimmed
        );

      continue;
    }

    if (!allowedSection) continue;

    if (
      !trimmed ||
      /^[-*+>|!]/.test(trimmed) ||
      /^\d+\.\s/.test(trimmed) ||
      /^https?:\/\//i.test(trimmed)
    ) {
      continue;
    }

    const text = cleanMarkdown(trimmed);

    if (
      text.length >= 45 &&
      !/npm install|git clone|copyright|license|localhost/i.test(
        text
      )
    ) {
      paragraphs.push(text);
    }

    if (paragraphs.join(" ").length >= 500) break;
  }

  return paragraphs.join(" ");
}

function shortenText(value, limit = 700) {
  if (value.length <= limit) return value;

  const shortened = value.slice(0, limit);
  const lastSpace = shortened.lastIndexOf(" ");

  return shortened.slice(0, lastSpace > 0 ? lastSpace : limit) + "...";
}

function generateDescription(
  repository,
  readme,
  technologies,
  highlights
) {
  const original = cleanMarkdown(
    repository.description || ""
  );

  const overview = getReadmeOverview(readme);

  const parts = [];

  if (original) {
    parts.push(
      /[.!?]$/.test(original)
        ? original
        : `${original}.`
    );
  }

  if (
    overview &&
    !original.toLowerCase().includes(
      overview.toLowerCase()
    ) &&
    !overview.toLowerCase().includes(
      original.toLowerCase()
    )
  ) {
    parts.push(overview);
  } else if (
    overview &&
    overview.length > original.length + 30
  ) {
    parts.length = 0;
    parts.push(overview);
  }

  if (!parts.length) {
    parts.push(
      `${formatTitle(repository.name)} is a software project.`
    );
  }

  const currentText = parts.join(" ").toLowerCase();

  const additionalTech = technologies
    .filter(
      (technology) =>
        !currentText.includes(technology.toLowerCase())
    )
    .slice(0, 5);

  if (additionalTech.length) {
    parts.push(
      `The project uses ${additionalTech.join(", ")}.`
    );
  }

  if (highlights.length) {
    const features = highlights
      .slice(0, 4)
      .map((feature) =>
        feature.replace(/[.!?]+$/, "")
      );

    parts.push(
      `Key features include ${features.join("; ")}.`
    );
  }

  return shortenText(parts.join(" "));
}

function parsePackage(data) {
  try {
    return JSON.parse(decodeContent(data));
  } catch {
    return {};
  }
}

function getTechnologies(
  languages,
  packages,
  readme,
  files
) {
  const technologies = new Set(
    Object.keys(languages || {})
  );

  const dependencies = new Set();

  for (const pkg of packages) {
    for (const name of Object.keys({
      ...pkg.dependencies,
      ...pkg.devDependencies,
    })) {
      dependencies.add(name);
    }
  }

  const dependencyMap = {
    react: "React.js",
    "react-dom": "React.js",
    vite: "Vite",
    "framer-motion": "Framer Motion",
    motion: "Motion",
    next: "Next.js",
    vue: "Vue.js",
    "@angular/core": "Angular",
    svelte: "Svelte",
    express: "Express.js",
    fastify: "Fastify",
    "@nestjs/core": "NestJS",
    typescript: "TypeScript",
    tailwindcss: "Tailwind CSS",
    bootstrap: "Bootstrap",
    mysql: "MySQL",
    mysql2: "MySQL",
    mongodb: "MongoDB",
    mongoose: "MongoDB",
    pg: "PostgreSQL",
    "@supabase/supabase-js": "Supabase",
    firebase: "Firebase",
    "socket.io": "Socket.IO",
    "socket.io-client": "Socket.IO",
    "react-native": "React Native",
    expo: "Expo",
    axios: "Axios",
    "@prisma/client": "Prisma",
    lenis: "Lenis",
    "react-router-dom": "React Router",
    "lucide-react": "Lucide React",
  };

  for (const [dependency, label] of Object.entries(
    dependencyMap
  )) {
    if (dependencies.has(dependency)) {
      technologies.add(label);
    }
  }

  if (
    ["express", "fastify", "@nestjs/core", "socket.io"]
      .some((name) => dependencies.has(name))
  ) {
    technologies.add("Node.js");
  }

  if (
    files.some((file) =>
      /(^|\/)AndroidManifest\.xml$/i.test(file.path)
    )
  ) {
    technologies.add("Android SDK");
  }

  if (
    files.some((file) =>
      /(^|\/)Dockerfile$/i.test(file.path)
    )
  ) {
    technologies.add("Docker");
  }

  if (
    files.some((file) =>
      /\.Designer\.cs$/i.test(file.path)
    )
  ) {
    technologies.add("Windows Forms");
  }

  if (
    files.some((file) =>
      /(^|\/)pubspec\.yaml$/i.test(file.path)
    )
  ) {
    technologies.add("Flutter");
  }

  // Only read explicitly labelled technology sections.
  let inTechSection = false;
  const techLines = [];

  for (const line of readme.split(/\r?\n/)) {
    if (/^#{1,6}\s/.test(line)) {
      inTechSection =
        /tech stack|technologies|built with|technology stack/i.test(
          line
        );
      continue;
    }

    if (inTechSection) {
      techLines.push(line);
    }
  }

  const techText = techLines.join("\n");

  const known = [
    ["React.js", /\breact(?:\.js|js)?\b/i],
    ["PHP", /\bphp\b/i],
    ["MySQL", /\bmysql\b/i],
    ["Node.js", /\bnode(?:\.js|js)\b/i],
    ["Express.js", /\bexpress(?:\.js|js)?\b/i],
    ["MongoDB", /\bmongodb\b/i],
    ["PostgreSQL", /\bpostgres(?:ql)?\b/i],
    ["Socket.IO", /\bsocket\.io\b/i],
    ["Android SDK", /\bandroid sdk\b/i],
    ["Windows Forms", /\bwinforms\b|windows forms/i],
    [".NET Framework", /\.net framework/i],
    ["REST API", /\brest(?:ful)?\s+apis?\b/i],
    ["Vite", /\bvite\b/i],
    ["Framer Motion", /\bframer motion\b/i],
  ];

  for (const [name, pattern] of known) {
    if (pattern.test(techText)) {
      technologies.add(name);
    }
  }

  return [...technologies];
}

function getCategory(technologies, files) {
  const content = technologies.join(" ").toLowerCase();

  if (
    /android sdk|flutter|react native|expo/.test(content)
  ) {
    return "Mobile";
  }

  if (
    /windows forms|winforms|wpf/.test(content)
  ) {
    return "Desktop";
  }

  const frontend =
    /react|vue|angular|svelte|html|css|vite|next\.js/.test(
      content
    );

  const backend =
    /php|express\.js|fastify|nestjs|node\.js|django|spring boot/.test(
      content
    ) ||
    files.some((file) =>
      /(^|\/)(server|backend|api)\/.*\.(js|ts|php|py)$/i.test(
        file.path
      )
    );

  if (frontend && backend) return "Full-Stack";
  if (frontend) return "Frontend";
  if (backend) return "Backend";

  return "Full-Stack";
}

function encodePath(path) {
  return path
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
}

function getGallery(
  readme,
  repository,
  branch,
  readmePath,
  files
) {
  const directory = readmePath.includes("/")
    ? readmePath.slice(
        0,
        readmePath.lastIndexOf("/") + 1
      )
    : "";

  const root =
    `https://raw.githubusercontent.com/${repository}/` +
    `${encodeURIComponent(branch)}/`;

  const base = root + encodePath(directory);

  const gallery = [];
  const seen = new Set();

  function addImage(source, label, imageBase = base) {
    if (gallery.length >= 12) return;

    if (
      /shields\.io|badge|github-readme-stats|visitor|logo|favicon/i.test(
        source
      )
    ) {
      return;
    }

    try {
      let url = new URL(source, imageBase);

      if (url.protocol !== "https:") return;

      if (
        url.hostname === "github.com" &&
        url.pathname.includes("/blob/")
      ) {
        url = new URL(
          "https://raw.githubusercontent.com" +
          url.pathname.replace("/blob/", "/")
        );
      }

      if (
        !/\.(png|jpe?g|webp|gif)$/i.test(url.pathname)
      ) {
        return;
      }

      if (seen.has(url.href)) return;

      seen.add(url.href);

      gallery.push({
        src: url.href,
        label:
          cleanMarkdown(label || "") ||
          `Screenshot ${gallery.length + 1}`,
      });
    } catch {
      return;
    }
  }

  const markdownImages = readme.matchAll(
    /!\[([^\]]*)\]\(([^)\s]+)\)/g
  );

  for (const match of markdownImages) {
    addImage(match[2], match[1]);
  }

  const htmlImages = readme.matchAll(
    /<img\b[^>]*src=["']([^"']+)["'][^>]*>/gi
  );

  for (const match of htmlImages) {
    addImage(match[1], "");
  }

  // Find additional screenshots in repository folders.
  const screenshotFiles = files.filter(
    (file) =>
      file.type === "blob" &&
      /(^|\/)(screenshots?|previews?)(\/|$)/i.test(
        file.path
      ) &&
      /\.(png|jpe?g|webp|gif)$/i.test(file.path) &&
      !/certificate|avatar|profile|logo|favicon|icon/i.test(
        file.path
      ) &&
      (!file.size || file.size <= 10 * 1024 * 1024)
  );

  for (const file of screenshotFiles) {
    const name = file.path
      .split("/")
      .pop()
      .replace(/\.[^.]+$/, "");

    addImage(
      encodePath(file.path),
      formatTitle(name),
      root
    );

    if (gallery.length >= 12) break;
  }

  return gallery;
}

export async function importGitHubProject(value) {
  const { owner, repo } = parseRepository(value);

  const path = `/repos/${owner}/${repo}`;

  const repository = await request(path);

  const branch = repository.default_branch;

  const [
    languages,
    readmeData,
    treeData,
    rootPackageData,
  ] = await Promise.all([
    request(`${path}/languages`, true),
    request(`${path}/readme`, true),
    request(
      `${path}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
      true
    ),
    request(`${path}/contents/package.json`, true),
  ]);

  const readme = decodeContent(readmeData);
  const files = treeData?.tree || [];

  const packages = [
    parsePackage(rootPackageData),
  ];

  const nestedPackages = files
    .filter(
      (file) =>
        file.type === "blob" &&
        /\/package\.json$/i.test(file.path) &&
        !/node_modules|vendor|dist|build|examples/i.test(
          file.path
        )
    )
    .slice(0, 3);

  const nestedData = await Promise.all(
    nestedPackages.map((file) =>
      request(
        `${path}/contents/${encodePath(file.path)}`,
        true
      )
    )
  );

  for (const data of nestedData) {
    packages.push(parsePackage(data));
  }

  const technologies = getTechnologies(
    languages,
    packages,
    readme,
    files
  );

  const highlights = getHighlights(readme);

  const gallery = getGallery(
    readme,
    repository.full_name,
    branch,
    readmeData?.path || "README.md",
    files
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

    description: generateDescription(
      repository,
      readme,
      technologies,
      highlights
    ),

    category: getCategory(technologies, files),

    technologies: technologies.join(", "),

    highlights: highlights.join("\n"),

    github_url: repository.html_url,

    live_url: liveUrl,

    cover_image: gallery[0]?.src || "",

    gallery,
  };
}
