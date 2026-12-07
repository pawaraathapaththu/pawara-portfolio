import { StrictMode, createElement } from "react";
import { createRoot } from "react-dom/client";
import "./styles/theme.css";
import "./index.css";

const isAdmin =
  window.location.pathname.replace(/\/+$/, "") === "/admin";

const root = createRoot(document.getElementById("root"));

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
});