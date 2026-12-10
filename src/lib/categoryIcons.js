
export const CATEGORY_ICONS = [
  { id: "lucide:layout", label: "Frontend", keywords: "frontend web ui ux design interface" },
  { id: "lucide:server", label: "Backend", keywords: "backend server api php node" },
  { id: "lucide:database", label: "Database", keywords: "database sql mysql storage data" },
  { id: "lucide:wrench", label: "Tools", keywords: "tools development utilities" },
  { id: "lucide:cloud", label: "Cloud", keywords: "cloud aws azure hosting devops" },
  { id: "lucide:container", label: "Container", keywords: "docker container kubernetes devops" },
  { id: "lucide:network", label: "Network", keywords: "network networking cloud infrastructure" },
  { id: "lucide:terminal", label: "Terminal", keywords: "terminal linux devops command shell" },
  { id: "lucide:smartphone", label: "Mobile", keywords: "mobile android ios app flutter kotlin" },
  { id: "lucide:brain", label: "AI", keywords: "ai artificial intelligence machine learning" },
  { id: "lucide:bot", label: "Automation", keywords: "automation robot ai bot" },
  { id: "lucide:shield-check", label: "Security", keywords: "security cybersecurity protection" },
  { id: "lucide:code-xml", label: "Programming", keywords: "programming coding languages software" },
  { id: "lucide:git-branch", label: "Version Control", keywords: "git github version control devops" },
  { id: "lucide:palette", label: "Design", keywords: "design graphics ui ux creative" },
  { id: "lucide:chart-no-axes-column", label: "Analytics", keywords: "analytics statistics data science" },
  { id: "lucide:globe", label: "Web", keywords: "web internet frontend website" },
  { id: "lucide:gamepad-2", label: "Gaming", keywords: "game gaming unity unreal" },
  { id: "lucide:workflow", label: "Workflow", keywords: "workflow automation integration devops" },
  { id: "lucide:folder", label: "General", keywords: "general other category" },
];

export function getCategoryIconSuggestions(title = "") {
  const words = title.toLowerCase().match(/[a-z0-9]+/g) || [];

  return CATEGORY_ICONS.map((icon) => ({
    ...icon,
    score: words.reduce(
      (score, word) =>
        score + (icon.keywords.split(" ").includes(word) ? 1 : 0),
      0
    ),
  })).sort((a, b) => b.score - a.score);
}

export function getRecommendedCategoryIcon(title) {
  const first = getCategoryIconSuggestions(title)[0];
  return first?.score > 0 ? first.id : "lucide:folder";
}

export function normalizeCategoryIcon(value) {
  return typeof value === "string" &&
    value.length <= 120 &&
    /^[a-z0-9-]+:[a-z0-9-]+$/.test(value)
    ? value
    : "";
}
