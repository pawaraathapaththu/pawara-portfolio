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

const isAdmin =
  window.location.pathname.replace(/\/+$/, "") === "/admin";

const root = createRoot(
  document.getElementById("root")
);

const page = isAdmin
  ? import("./pages/Admin/Admin.jsx")
  : import("./App.jsx");

page.then(({ default: Page }) => {
  root.render(
    createElement(
      StrictMode,
      null,
      createElement(Page)
    )
  );

  if (!isAdmin) {
    trackVisitor();
  }
});