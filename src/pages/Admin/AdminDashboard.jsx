import { UserRound as AboutIcon } from "lucide-react";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  FolderKanban,
  Award,
  Globe,
  Star,
  LogOut,
  ExternalLink,
  RefreshCw,
  Database,
  Users,
  Palette,
  House,
  Menu,
  X,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import ProjectManager from "./ProjectManager";
import CertificateManager from "./CertificateManager";
import VisitorHistory from "./VisitorHistory";
import AppearanceManager from "./AppearanceManager";
import HeroManager from "./HeroManager";
import AboutManager from "./AboutManager";
import SkillsManager from "./SkillsManager";
import EducationManager from "./EducationManager";
import ContactManager from "./ContactManager";
import { ContactRound as ContactManagerIcon } from "lucide-react";
import { GraduationCap as EducationIcon } from "lucide-react";
import { Code2 as SkillsIcon } from "lucide-react";
import "./AdminDashboard.css";

export default function AdminDashboard({
  session,
  onLogout,
}) {
  const [activeTab, setTab] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const setActiveTab = (tab) => { setTab(tab); setMenuOpen(false); };
  useEffect(() => {
    if (!menuOpen) return;
    const close = (event) => { if (event.key === "Escape") setMenuOpen(false); };
    const media = window.matchMedia("(max-width: 900px)");
    const resize = () => { if (!media.matches) setMenuOpen(false); };
    window.addEventListener("keydown", close);
    media.addEventListener("change", resize);
    return () => { window.removeEventListener("keydown", close); media.removeEventListener("change", resize); };
  }, [menuOpen]);
  const [projects, setProjects] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadData() {
      setRefreshing(true);
      setError("");

      try {
        const [projectResult, certificateResult] =
          await Promise.all([
            supabase
              .from("projects")
              .select("*")
              .order("sort_order", { ascending: true }),

            supabase
              .from("certificates")
              .select("*")
              .order("sort_order", { ascending: true }),
          ]);

        if (projectResult.error) throw projectResult.error;
        if (certificateResult.error) throw certificateResult.error;

        if (!active) return;

        setProjects(projectResult.data || []);
        setCertificates(certificateResult.data || []);
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load portfolio data."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const refreshData = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const allItems = [...projects, ...certificates];

  const publishedCount = allItems.filter(
    (item) => item.published
  ).length;

  const featuredCount = allItems.filter(
    (item) => item.featured
  ).length;

  const pageTitles = {
    dashboard: "Dashboard",
    projects: "Projects",
    certificates: "Certificates",
    visitors: "Visitors",
    appearance: "Appearance",
    hero: "Home Manager",
    about: "About Manager",
    skills: "Skills Manager",
    education: "Education Manager",
    contact: "Contact & Profile Manager",
  };

  const renderItems = (items, type) => (
    <div className="ad-items">
      {items.length === 0 && (
        <p className="ad-empty">No items found.</p>
      )}

      {items.map((item) => {
        const image =
          type === "projects"
            ? item.cover_image
            : item.image_url;

        return (
          <article className="ad-item" key={item.id}>
            {image ? (
              <img
                src={image}
                alt={item.title}
                loading="lazy"
              />
            ) : (
              <div className="ad-placeholder">
                {type === "projects" ? (
                  <FolderKanban size={32} />
                ) : (
                  <Award size={32} />
                )}
              </div>
            )}

            <div className="ad-item-content">
              <h3>{item.title}</h3>

              <p>
                {type === "projects"
                  ? item.category
                  : item.issuer}
              </p>

              <div className="ad-badges">
                <span
                  className={
                    item.published
                      ? "ad-published"
                      : "ad-draft"
                  }
                >
                  {item.published ? "Published" : "Draft"}
                </span>

                {item.featured && (
                  <span className="ad-featured">
                    Featured
                  </span>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );

  return (
    <div className="ad-shell">
      {menuOpen && <button type="button" className="ad-mobile-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <aside id="ad-navigation" className={`ad-sidebar${menuOpen ? " ad-sidebar-open" : ""}`}>
        <button type="button" className="ad-mobile-close" aria-label="Close navigation" onClick={() => setMenuOpen(false)}><X size={22} /></button>
        <div className="ad-brand">
          <div className="ad-logo">PA</div>

          <div>
            <strong>Portfolio Admin</strong>
            <small>Management System</small>
          </div>
        </div>

        <div className="ad-nav-label">WORKSPACE</div>

        <nav className="ad-nav">
          <button
            className={
              activeTab === "dashboard" ? "active" : ""
            }
            onClick={() => setActiveTab("dashboard")}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button
            className={
              activeTab === "projects" ? "active" : ""
            }
            onClick={() => setActiveTab("projects")}
          >
            <FolderKanban size={19} />
            Projects
            <span>{projects.length}</span>
          </button>

          <button
            className={
              activeTab === "certificates" ? "active" : ""
            }
            onClick={() => setActiveTab("certificates")}
          >
            <Award size={19} />
            Certificates
            <span>{certificates.length}</span>
          </button>

          <button
            className={
              activeTab === "visitors" ? "active" : ""
            }
            onClick={() => setActiveTab("visitors")}
          >
            <Users size={19} />
            Visitors
          </button>

          <button
            className={
              activeTab === "appearance" ? "active" : ""
            }
            onClick={() => setActiveTab("appearance")}
          >
            <Palette size={19} />
            Appearance
          </button>
          <button className={activeTab === "hero" ? "active" : ""} onClick={() => setActiveTab("hero")}>
            <House size={19} />
            Home Manager
          </button>
          <button className={activeTab === "about" ? "active" : ""} onClick={() => setActiveTab("about")}>
            <AboutIcon size={19} />
            About Manager
          </button>
          <button
            className={activeTab === "skills" ? "active" : ""}
            onClick={() => setActiveTab("skills")}
          >
            <SkillsIcon size={19} />
            Skills Manager
          </button>
          <button
            className={activeTab === "education" ? "active" : ""}
            onClick={() => setActiveTab("education")}
          >
            <EducationIcon size={19} />
            Education Manager
          </button>
          <button
            className={activeTab === "contact" ? "active" : ""}
            onClick={() => setActiveTab("contact")}
          >
            <ContactManagerIcon size={19} />
            Contact Manager
          </button>
        </nav>

        <div className="ad-sidebar-bottom">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={18} />
            View Portfolio
          </a>

          <button
            className="ad-logout"
            onClick={onLogout}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="ad-main">
        <header className="ad-header">
          <button type="button" className="ad-mobile-toggle" aria-label="Open navigation" aria-expanded={menuOpen} aria-controls="ad-navigation" onClick={() => setMenuOpen(true)}><Menu size={22} /></button>
          <div>
            <h2>{pageTitles[activeTab]}</h2>
            <small>Portfolio Management</small>
          </div>

          <div className="ad-header-right">
            <button
              className="ad-refresh"
              disabled={
                loading ||
                refreshing ||
                activeTab === "appearance"
              }
              onClick={refreshData}
              aria-label="Refresh data"
              title="Refresh data"
            >
              <RefreshCw size={18} />
            </button>

            <div className="ad-profile">
              <img src="/profile.jpg" alt="Admin" />

              <div>
                <strong>Pawara</strong>
                <small>Administrator</small>
              </div>
            </div>
          </div>
        </header>

        <div className="ad-content">
          {error &&
            activeTab !== "visitors" &&
            activeTab !== "appearance" && (
              <div className="ad-error" role="alert">
                {error}
              </div>
            )}

          {activeTab === "contact" ? (
            <ContactManager />
          ) : activeTab === "education" ? (
            <EducationManager />
          ) : activeTab === "skills" ? (
            <SkillsManager />
          ) : activeTab === "about" ? (
            <AboutManager />
          ) : activeTab === "hero" ? (
            <HeroManager />
          ) : activeTab === "appearance" ? (
            <AppearanceManager />
          ) : activeTab === "visitors" ? (
            <VisitorHistory refreshKey={refreshKey} />
          ) : loading ? (
            <div className="ad-loading">
              Loading portfolio data...
            </div>
          ) : (
            <>
              {activeTab === "dashboard" && (
                <>
                  <section className="ad-welcome">
                    <div>
                      <h1>Welcome back, Pawara!</h1>

                      <p>
                        Manage your portfolio content from
                        one place.
                      </p>
                    </div>

                    {!error && (
                      <div className="ad-connected">
                        <Database size={16} />

                        {refreshing
                          ? "Refreshing Data..."
                          : "Database Connected"}
                      </div>
                    )}
                  </section>

                  <div className="ad-stats">
                    <div className="ad-stat">
                      <div className="ad-stat-icon blue">
                        <FolderKanban size={23} />
                      </div>

                      <strong>{projects.length}</strong>
                      <p>Total Projects</p>
                    </div>

                    <div className="ad-stat">
                      <div className="ad-stat-icon purple">
                        <Award size={23} />
                      </div>

                      <strong>{certificates.length}</strong>
                      <p>Certificates</p>
                    </div>

                    <div className="ad-stat">
                      <div className="ad-stat-icon green">
                        <Globe size={23} />
                      </div>

                      <strong>{publishedCount}</strong>
                      <p>Published Items</p>
                    </div>

                    <div className="ad-stat">
                      <div className="ad-stat-icon yellow">
                        <Star size={23} />
                      </div>

                      <strong>{featuredCount}</strong>
                      <p>Featured Items</p>
                    </div>
                  </div>

                  <div className="ad-section-title">
                    <h2>Quick Actions</h2>
                  </div>

                  <div className="ad-actions">
                    <button
                      onClick={() => setActiveTab("projects")}
                    >
                      <FolderKanban size={22} />
                      Manage Projects
                    </button>

                    <button
                      onClick={() =>
                        setActiveTab("certificates")
                      }
                    >
                      <Award size={22} />
                      Manage Certificates
                    </button>
                  </div>

                  <div className="ad-section-title">
                    <h2>Portfolio Projects</h2>

                    <button
                      onClick={() => setActiveTab("projects")}
                    >
                      View All
                    </button>
                  </div>

                  {renderItems(projects, "projects")}

                  <div className="ad-account">
                    Signed in as {session?.user?.email}
                  </div>
                </>
              )}

              {activeTab === "projects" && (
                <ProjectManager
                  projects={projects}
                  onRefresh={refreshData}
                />
              )}

              {activeTab === "certificates" && (
                <CertificateManager
                  certificates={certificates}
                  onRefresh={refreshData}
                />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}