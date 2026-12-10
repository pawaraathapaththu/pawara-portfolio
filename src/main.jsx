import "./pages/Admin/ContactManager.css";
import "./pages/Admin/EducationManager.css";
import "./pages/Admin/SkillsManager.css";
import "./pages/Admin/AboutManager.css";

import { StrictMode, createElement } from "react";
import { createRoot } from "react-dom/client";
import { trackVisitor } from "./lib/visitorTracker";

import "./styles/theme.css";
import "./index.css";
import "./pages/Admin/Admin.css";
import "./pages/Admin/AdminDashboard.css";
import "./pages/Admin/ProjectManager.css";
import "./pages/Admin/CertificateManager.css";
import "./pages/Admin/VisitorHistory.css";
import "./pages/Admin/AppearanceManager.css";
import "./pages/Admin/HeroManager.css";

const isAdmin =
  window.location.pathname.replace(/\/+$/, "") === "/admin";

const root = createRoot(
  document.getElementById("root")
);

async function initializePortfolio() {
  const { getAppearance, DEFAULT_THEME } =
    await import("./lib/appearance");

  let appearance = DEFAULT_THEME;
  let dark = true;
  let timeoutId;

  try {
    dark =
      localStorage.getItem("portfolio-theme") !== "light";
  } catch {
    // Use dark mode when storage is unavailable.
  }

  try {
    appearance = await Promise.race([
      getAppearance(),
      new Promise((resolve) => {
        timeoutId = setTimeout(
          () => resolve(DEFAULT_THEME),
          3000
        );
      }),
    ]);
  } catch {
    appearance = DEFAULT_THEME;
  } finally {
    clearTimeout(timeoutId);
  }

  const html = document.documentElement;

  html.classList.toggle("dark", dark);
  html.classList.toggle("light", !dark);

  html.style.setProperty(
    "--appearance-bg",
    appearance.background
  );

  html.style.setProperty(
    "--appearance-primary",
    appearance.primary_color
  );

  html.style.setProperty(
    "--appearance-secondary",
    appearance.secondary_color
  );

  html.style.setProperty(
    "--appearance-accent",
    appearance.accent_color
  );

  const themeMeta = document.querySelector(
    'meta[name="theme-color"]'
  );

  if (themeMeta) {
    themeMeta.setAttribute(
      "content",
      dark ? appearance.background : "#f6f8fc"
    );
  }

  return appearance;
}

async function initializeHero() {
  const { getHeroSettings, DEFAULT_HERO } =
    await import("./lib/heroService");

  let timeoutId;

  try {
    return await Promise.race([
      getHeroSettings(),
      new Promise((resolve) => {
        timeoutId = setTimeout(
          () => resolve(DEFAULT_HERO),
          3000
        );
      }),
    ]);
  } catch {
    return DEFAULT_HERO;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function startApp() {
  if (isAdmin) {
    const { default: Admin } =
      await import("./pages/Admin/Admin.jsx");

    root.render(
      createElement(
        StrictMode,
        null,
        createElement(Admin)
      )
    );

    return;
  }

  const [
    { default: App },
    initialAppearance,
    initialHero,
  ] = await Promise.all([
    import("./App.jsx"),
    initializePortfolio(),
    initializeHero(),
  ]);

  root.render(
    createElement(
      StrictMode,
      null,
      createElement(App, {
        initialAppearance,
        initialHero,
      })
    )
  );

  trackVisitor();
}

startApp();
