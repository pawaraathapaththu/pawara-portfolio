import { useEffect, useState } from "react";

import {
  Plus,
  FolderPlus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  Save,
  Code2,
  Database,
  Users,
  Lightbulb,
  MessageCircle,
  Briefcase,
} from "lucide-react";

import {
  FaReact,
  FaJs,
  FaHtml5,
  FaCss3Alt,
  FaNodeJs,
  FaPhp,
  FaPython,
  FaJava,
  FaGitAlt,
  FaGithub,
} from "react-icons/fa";

import {
  SiMysql,
  SiTypescript,
  SiMongodb,
  SiPostman,
  SiSocketdotio,
  SiTailwindcss,
  SiExpress,
  SiKotlin,
  SiAngular,
  SiSupabase,
  SiVercel,
  SiCplusplus,
} from "react-icons/si";

import {
  getSkillsSettings,
  saveSkillsSettings,
  SKILL_ICONS,
} from "../../lib/skillsService";

import { Icon as IconifyIcon } from "@iconify/react";
import SkillIconPicker from "./SkillIconPicker";

import {
  getCategoryIconSuggestions,
  getRecommendedCategoryIcon,
  normalizeCategoryIcon,
} from "../../lib/categoryIcons";

import {
  normalizeSkillIcon,
  normalizeIconUrl,
  isValidIconifyName,
} from "../../lib/skillIconService";

import "./ProjectManager.css";
import "./SkillsManager.css";

const ICONS = {
  react: [FaReact, "#61dafb"],
  javascript: [FaJs, "#f7df1e"],
  html: [FaHtml5, "#e34f26"],
  css: [FaCss3Alt, "#1572b6"],
  nodejs: [FaNodeJs, "#68a063"],
  php: [FaPhp, "#a78bfa"],
  mysql: [SiMysql, "#22d3ee"],
  sql: [Database, "#60a5fa"],
  api: [Code2, "#38bdf8"],
  socketio: [SiSocketdotio, "#f1f5f9"],
  git: [FaGitAlt, "#f05032"],
  github: [FaGithub, "#f1f5f9"],
  vscode: [Code2, "#007acc"],
  postman: [SiPostman, "#ff6c37"],
  python: [FaPython, "#3776ab"],
  java: [FaJava, "#f89820"],
  typescript: [SiTypescript, "#3178c6"],
  mongodb: [SiMongodb, "#47a248"],
  tailwind: [SiTailwindcss, "#38bdf8"],
  express: [SiExpress, "#f1f5f9"],
  kotlin: [SiKotlin, "#a78bfa"],
  angular: [SiAngular, "#dd0031"],
  supabase: [SiSupabase, "#3ecf8e"],
  vercel: [SiVercel, "#f1f5f9"],
  cpp: [SiCplusplus, "#659ad2"],
  csharp: [Code2, "#a78bfa"],
  teamwork: [Users, "#60a5fa"],
  creativity: [Lightbulb, "#fbbf24"],
  management: [Briefcase, "#a78bfa"],
  communication: [MessageCircle, "#22d3ee"],
  code: [Code2, "#60a5fa"],
};

function SkillIcon({
  iconKey,
  iconSource,
  iconifyName,
  iconUrl,
  size = 34,
}) {
  if (
    iconSource === "iconify" &&
    isValidIconifyName(iconifyName)
  ) {
    return (
      <IconifyIcon
        icon={iconifyName}
        width={size}
        height={size}
        aria-hidden="true"
      />
    );
  }

  if (
    iconSource === "custom" &&
    normalizeIconUrl(iconUrl)
  ) {
    return (
      <img
        src={normalizeIconUrl(iconUrl)}
        alt=""
        referrerPolicy="no-referrer"
        style={{
          width: size,
          height: size,
          objectFit: "contain",
        }}
      />
    );
  }

  const [Icon, color] = ICONS[iconKey] || ICONS.code;

  return (
    <Icon
      size={size}
      style={{ color }}
      aria-hidden="true"
    />
  );
}

export default function SkillsManager() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [iconUploading, setIconUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showCategoryManager, setShowCategoryManager] =
    useState(false);

  const [editingCategory, setEditingCategory] =
    useState(null);

  const [categoryIconSearch, setCategoryIconSearch] =
    useState("");

  const [showCategoryForm, setShowCategoryForm] =
    useState(false);

  const [categoryForm, setCategoryForm] =
    useState({
      title: "",
      description: "",
      categoryIcon: "lucide:folder",
      autoIcon: true,
    });

  const [form, setForm] = useState({
    name: "",
    category: "frontend",
    iconKey: "code",
    iconSource: "builtin",
    iconifyName: "",
    iconUrl: "",
    published: true,
  });

  useEffect(() => {
    let active = true;

    getSkillsSettings()
      .then((data) => {
        if (active) setSettings(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="pm-empty">
        Loading skills...
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="pm-error">
        {error || "Unable to load skills."}
      </div>
    );
  }

  const categories = [
    ...settings.categories.map((category) => ({
      id: category.id,
      title: category.title,
    })),
    {
      id: "professional",
      title: "Professional Skills",
    },
    {
      id: "learning",
      title: "Currently Learning",
    },
  ];

  const skills = [
    ...settings.categories.flatMap((category) =>
      category.skills.map((skill, index) => ({
        ...skill,
        category: category.id,
        categoryTitle: category.title,
        index,
      }))
    ),

    ...settings.professional_skills.map(
      (skill, index) => ({
        ...skill,
        category: "professional",
        categoryTitle: "Professional Skills",
        index,
      })
    ),

    ...settings.currently_learning.map(
      (name, index) => ({
        name,
        iconKey:
          SKILL_ICONS.find(
            (icon) =>
              icon.label.toLowerCase() ===
              name.toLowerCase()
          )?.key || "code",
        published: true,
        category: "learning",
        categoryTitle: "Currently Learning",
        index,
      })
    ),
  ];

  const filteredSkills = skills.filter((skill) => {
    const matchesSearch =
      `${skill.name} ${skill.categoryTitle}`
        .toLowerCase()
        .includes(search.trim().toLowerCase());

    const matchesCategory =
      filter === "all" || skill.category === filter;

    return matchesSearch && matchesCategory;
  });

  const openCategoryForm = () => {
    setCategoryIconSearch("");
    setEditingCategory(null);
    setShowCategoryManager(false);
    setCategoryForm({
      title: "",
      description: "",
      categoryIcon: "lucide:folder",
      autoIcon: true,
    });

    setError("");
    setMessage("");
    setShowCategoryForm(true);
  };

  const openCategoryManager = () => {
    setError("");
    setMessage("");
    setShowCategoryManager(true);
  };

  const openEditCategory = (category) => {
    setCategoryIconSearch("");
    setEditingCategory(category.id);

    setCategoryForm({
      title: category.title,
      description: category.description || "",
      categoryIcon:
        normalizeCategoryIcon(category.categoryIcon) ||
        getRecommendedCategoryIcon(category.title),
      autoIcon: false,
    });

    setError("");
    setMessage("");
    setShowCategoryManager(false);
    setShowCategoryForm(true);
  };

  const closeCategoryForm = () => {
    if (busy) return;

    setShowCategoryForm(false);
    setEditingCategory(null);
    setError("");
    setShowCategoryManager(true);
  };

  const handleDeleteCategory = async (category) => {
    if (busy) return;

    if (category.skills.length > 0) {
      setError(
        "Move or remove the skills in this category before deleting it."
      );
      return;
    }

    if (!window.confirm(
      'Delete category "' + category.title + '"?'
    )) {
      return;
    }

    const data = structuredClone(settings);

    data.categories = data.categories.filter(
      (item) => item.id !== category.id
    );

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const updated = await saveSkillsSettings(data);

      setSettings(updated);

      if (filter === category.id) {
        setFilter("all");
      }

      setMessage("Category deleted successfully.");
    } catch (err) {
      setError(
        err.message || "Unable to delete category."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAddCategory = async (event) => {
    event.preventDefault();

    if (busy) return;

    const title = categoryForm.title.trim();

    const description =
      categoryForm.description.trim();

    if (!title) {
      setError("Category name is required.");
      return;
    }

    if (!editingCategory && settings.categories.length >= 12) {
      setError("Maximum 12 categories allowed.");
      return;
    }

    const duplicate = categories.some(
      (category) =>
        category.id !== editingCategory &&
        category.title.toLowerCase() ===
        title.toLowerCase()
    );

    if (duplicate) {
      setError("This category already exists.");
      return;
    }

    const data = structuredClone(settings);

    const id =
      editingCategory ||
      "category-" + crypto.randomUUID();

    if (editingCategory) {
      const category = data.categories.find(
        (item) => item.id === editingCategory
      );

      if (!category) {
        setError("Category not found.");
        return;
      }

      category.title = title;
      category.description = description;
      category.categoryIcon =
        normalizeCategoryIcon(categoryForm.categoryIcon) ||
        getRecommendedCategoryIcon(title);
    } else {
      data.categories.push({
        id,
        title,
        description,
        categoryIcon:
          normalizeCategoryIcon(categoryForm.categoryIcon) ||
          getRecommendedCategoryIcon(title),
        skills: [],
      });
    }

    setBusy(true);
    setError("");

    try {
      const updated =
        await saveSkillsSettings(data);

      setSettings(updated);
      setShowCategoryForm(false);
      setFilter(id);

      setMessage(
        editingCategory
          ? "Category updated successfully."
          : "Category created successfully."
      );

      setEditingCategory(null);
      setShowCategoryManager(true);
    } catch (err) {
      setError(
        err.message ||
        "Unable to create category."
      );
    } finally {
      setBusy(false);
    }
  };

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: "",
      category:
        filter !== "all"
          ? filter
          : settings.categories[0]?.id || "professional",
      iconKey:
        filter === "professional" ? "teamwork" : "code",
      iconSource: "builtin",
      iconifyName: "",
      iconUrl: "",
      published: true,
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  const openEdit = (skill) => {
    setEditing(skill);

    setForm({
      name: skill.name,
      category: skill.category,
      iconKey: skill.iconKey,
      ...normalizeSkillIcon(skill),
      published: skill.published !== false,
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  const updateField = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const removeSkill = (data, skill) => {
    if (skill.category === "professional") {
      data.professional_skills.splice(skill.index, 1);
    } else if (skill.category === "learning") {
      data.currently_learning.splice(skill.index, 1);
    } else {
      const category = data.categories.find(
        (item) => item.id === skill.category
      );

      category?.skills.splice(skill.index, 1);
    }
  };

  const persist = async (data, successMessage) => {
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const updated = await saveSkillsSettings(data);

      setSettings(updated);
      setShowForm(false);
      setEditing(null);
      setMessage(successMessage);
    } catch (err) {
      setError(
        err.message || "Unable to save skill."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (busy || iconUploading) return;

    const name = form.name.trim();

    if (
      form.category !== "learning" &&
      form.iconSource === "custom" &&
      !normalizeIconUrl(form.iconUrl)
    ) {
      setError("Please enter a valid HTTPS icon URL.");
      return;
    }

    if (
      form.category !== "learning" &&
      form.iconSource === "iconify" &&
      !isValidIconifyName(form.iconifyName)
    ) {
      setError("Please select a valid icon.");
      return;
    }

    if (!name) {
      setError("Skill name is required.");
      return;
    }

    const duplicate = skills.some(
      (skill) =>
        skill.category === form.category &&
        skill.name.toLowerCase() ===
          name.toLowerCase() &&
        !(
          editing &&
          skill.category === editing.category &&
          skill.index === editing.index
        )
    );

    if (duplicate) {
      setError("This skill already exists.");
      return;
    }

    const data = structuredClone(settings);

    if (editing) {
      removeSkill(data, editing);
    }

    const item = {
      name,
      iconKey: form.iconKey,
      ...normalizeSkillIcon(form),
      published: form.published,
    };

    if (form.category === "professional") {
      if (data.professional_skills.length >= 40) {
        setError("Professional skills limit reached.");
        return;
      }

      data.professional_skills.push(item);
    } else if (form.category === "learning") {
      if (data.currently_learning.length >= 30) {
        setError("Learning items limit reached.");
        return;
      }

      data.currently_learning.push(name);
    } else {
      const category = data.categories.find(
        (entry) => entry.id === form.category
      );

      if (!category) {
        setError("Invalid category.");
        return;
      }

      if (category.skills.length >= 40) {
        setError("Category skills limit reached.");
        return;
      }

      category.skills.push(item);
    }

    await persist(
      data,
      editing
        ? "Skill updated successfully."
        : "Skill added successfully."
    );
  };

  const togglePublish = async (skill) => {
    if (busy || skill.category === "learning") return;

    const data = structuredClone(settings);

    const list =
      skill.category === "professional"
        ? data.professional_skills
        : data.categories.find(
            (category) =>
              category.id === skill.category
          )?.skills;

    if (!list?.[skill.index]) return;

    list[skill.index].published =
      skill.published === false;

    await persist(
      data,
      skill.published === false
        ? "Skill published successfully."
        : "Skill unpublished successfully."
    );
  };

  const handleDelete = async (skill) => {
    if (
      busy ||
      !window.confirm(`Delete "${skill.name}"?`)
    ) {
      return;
    }

    const data = structuredClone(settings);

    removeSkill(data, skill);

    await persist(
      data,
      "Skill deleted successfully."
    );
  };

  return (
    <div className="pm-page skm-page">
      <div className="pm-heading">
        <div>
          <h1>Manage Skills</h1>
          <p>
            Add and organize your portfolio skills.
          </p>
        </div>

        <div className="skm-heading-actions">
          <button
            type="button"
            className="skm-category-button"
            disabled={busy}
            onClick={openCategoryManager}
          >
            <FolderPlus size={18} />
            Manage Categories
          </button>

          <button
            className="pm-primary"
            disabled={busy}
            onClick={openAdd}
          >
            <Plus size={18} />
            Add Skill
          </button>
        </div>
      </div>

      {message && (
        <div className="pm-success" role="status">
          {message}
        </div>
      )}

      {error && !showForm && !showCategoryForm && !showCategoryManager && (
        <div className="pm-error" role="alert">
          {error}
        </div>
      )}

      <div className="skm-summary">
        <div>
          <strong>{skills.length}</strong>
          <span>Total Skills</span>
        </div>

        <div>
          <strong>
            {
              skills.filter(
                (skill) => skill.published !== false
              ).length
            }
          </strong>
          <span>Published</span>
        </div>

        <div>
          <strong>
            {
              skills.filter(
                (skill) => skill.published === false
              ).length
            }
          </strong>
          <span>Drafts</span>
        </div>
      </div>

      <div className="pm-search">
        <Search size={19} />

        <input
          type="search"
          placeholder="Search skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="skm-filters">
        <button
          className={filter === "all" ? "active" : ""}
          onClick={() => setFilter("all")}
        >
          All Skills
        </button>

        {categories.map((category) => (
          <button
            key={category.id}
            className={
              filter === category.id ? "active" : ""
            }
            onClick={() => setFilter(category.id)}
          >
            {category.title}
          </button>
        ))}
      </div>

      <div className="pm-list skm-card-list">
        {filteredSkills.length === 0 && (
          <div className="pm-empty">
            No skills found.
          </div>
        )}

        {filteredSkills.map((skill) => (
          <article
            className="pm-card"
            key={`${skill.category}-${skill.index}`}
          >
            <div className="pm-card-body">
              <div className="skm-card-top">
                <div className="skm-icon">
                  <SkillIcon {...skill} />
                </div>

                <div className="skm-card-info">
                  <h3>{skill.name}</h3>
                  <p>{skill.categoryTitle}</p>

                  <div className="pm-status">
                    <span
                      className={
                        skill.published !== false
                          ? "pm-published"
                          : "pm-draft"
                      }
                    >
                      {skill.published !== false
                        ? "Published"
                        : "Draft"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pm-actions">
                <button
                  disabled={busy}
                  onClick={() => openEdit(skill)}
                >
                  <Pencil size={15} />
                  Edit
                </button>

                {skill.category !== "learning" && (
                  <button
                    disabled={busy}
                    onClick={() => togglePublish(skill)}
                  >
                    {skill.published !== false ? (
                      <EyeOff size={15} />
                    ) : (
                      <Eye size={15} />
                    )}

                    {skill.published !== false
                      ? "Unpublish"
                      : "Publish"}
                  </button>
                )}

                <button
                  className="pm-delete"
                  disabled={busy}
                  onClick={() => handleDelete(skill)}
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {showCategoryManager && (
        <div className="pm-overlay">
          <div
            className="pm-modal skm-category-manager"
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-manager-title"
          >
            <div className="pm-modal-header">
              <h2 id="category-manager-title">
                Manage Categories
              </h2>

              <button
                type="button"
                disabled={busy}
                aria-label="Close"
                onClick={() => {
                  setShowCategoryManager(false);
                  setError("");
                }}
              >
                <X size={23} />
              </button>
            </div>

            {error && (
              <div className="pm-error" role="alert">
                {error}
              </div>
            )}

            {message && (
              <div className="pm-success" role="status">
                {message}
              </div>
            )}

            <p className="skm-category-help">
              Manage your technical skill categories.
              Move skills before deleting a category.
            </p>

            <div className="skm-category-list">
              {settings.categories.map((category) => (
                <div
                  className="skm-category-row"
                  key={category.id}
                >
                  <div className="skm-category-row-icon">
                    <IconifyIcon
                      icon={
                        normalizeCategoryIcon(category.categoryIcon) ||
                        getRecommendedCategoryIcon(category.title)
                      }
                      width={23}
                      height={23}
                      aria-hidden="true"
                    />
                  </div>

                  <div className="skm-category-row-info">
                    <strong>{category.title}</strong>

                    <p>{category.description}</p>

                    <small>
                      {category.skills.length} Skills
                    </small>
                  </div>

                  <div className="skm-category-row-actions">
                    <button
                      type="button"
                      disabled={busy}
                      title="Edit category"
                      aria-label={"Edit " + category.title}
                      onClick={() =>
                        openEditCategory(category)
                      }
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      className="skm-category-delete"
                      disabled={busy}
                      title="Delete category"
                      aria-label={"Delete " + category.title}
                      onClick={() =>
                        handleDeleteCategory(category)
                      }
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}

              {settings.categories.length === 0 && (
                <div className="pm-empty">
                  No categories found.
                </div>
              )}
            </div>

            <div className="pm-form-footer">
              <button
                type="button"
                className="pm-primary skm-add-category"
                disabled={
                  busy || settings.categories.length >= 12
                }
                onClick={openCategoryForm}
              >
                <Plus size={18} />
                Add New Category
              </button>
            </div>
          </div>
        </div>
      )}

      {showCategoryForm && (
        <div className="pm-overlay">
          <div
            className="pm-modal skm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-modal-title"
          >
            <div className="pm-modal-header">
              <h2 id="category-modal-title">
                {editingCategory
                  ? "Edit Category"
                  : "Add New Category"}
              </h2>

              <button
                type="button"
                disabled={busy}
                aria-label="Close"
                onClick={closeCategoryForm}
              >
                <X size={23} />
              </button>
            </div>

            <form onSubmit={handleAddCategory}>
              {error && (
                <div className="pm-error" role="alert">
                  {error}
                </div>
              )}

              <label>
                Category Name *

                <input
                  required
                  autoFocus
                  maxLength={80}
                  placeholder="e.g. Cloud & DevOps"
                  value={categoryForm.title}
                  disabled={busy}
                  onChange={(e) =>
                    setCategoryForm((prev) => ({
                      ...prev,
                      title: e.target.value,
                      categoryIcon: prev.autoIcon
                        ? getRecommendedCategoryIcon(e.target.value)
                        : prev.categoryIcon,
                    }))
                  }
                />
              </label>

              <label>
                Description

                <textarea
                  rows={3}
                  maxLength={300}
                  placeholder="Describe this skill category..."
                  value={categoryForm.description}
                  disabled={busy}
                  onChange={(e) =>
                    setCategoryForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                />
              </label>

              <div className="skm-category-icon-picker">
                <strong>Category Icon</strong>

                <input
                  type="search"
                  placeholder="Search icons..."
                  value={categoryIconSearch}
                  disabled={busy}
                  onChange={(e) =>
                    setCategoryIconSearch(e.target.value)
                  }
                />

                <small>Recommended Icons</small>

                <div className="skm-category-icon-grid">
                  {getCategoryIconSuggestions(categoryForm.title)
                    .filter((icon) =>
                      !categoryIconSearch ||
                      (icon.label + " " + icon.keywords)
                        .toLowerCase()
                        .includes(categoryIconSearch.toLowerCase())
                    )
                    .slice(0, categoryIconSearch ? 20 : 10)
                    .map((icon) => (
                      <button
                        key={icon.id}
                        type="button"
                        disabled={busy}
                        title={icon.label}
                        aria-pressed={
                          categoryForm.categoryIcon === icon.id
                        }
                        className={
                          categoryForm.categoryIcon === icon.id
                            ? "active"
                            : ""
                        }
                        onClick={() =>
                          setCategoryForm((prev) => ({
                            ...prev,
                            categoryIcon: icon.id,
                            autoIcon: false,
                          }))
                        }
                      >
                        <IconifyIcon
                          icon={icon.id}
                          width={25}
                          height={25}
                        />
                        <span>{icon.label}</span>
                      </button>
                    ))}
                </div>

                <button
                  type="button"
                  className="skm-auto-icon"
                  disabled={busy}
                  onClick={() =>
                    setCategoryForm((prev) => ({
                      ...prev,
                      autoIcon: true,
                      categoryIcon:
                        getRecommendedCategoryIcon(prev.title),
                    }))
                  }
                >
                  Use Recommended Icon
                </button>
              </div>

              <div className="skm-category-preview">
                <IconifyIcon
                  icon={categoryForm.categoryIcon || "lucide:folder"}
                  width={30}
                  height={30}
                  style={{ color: "#60a5fa" }}
                />

                <div>
                  <strong>
                    {categoryForm.title ||
                      "Category Preview"}
                  </strong>

                  <p>
                    {categoryForm.description ||
                      "Category description"}
                  </p>

                  <small>
                    {settings.categories.find(
                      (item) => item.id === editingCategory
                    )?.skills.length || 0} Skills
                  </small>
                </div>
              </div>

              <div className="pm-form-footer">
                <button
                  type="button"
                  className="pm-cancel"
                  disabled={busy}
                  onClick={closeCategoryForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="pm-primary"
                  disabled={busy}
                >
                  <Save size={17} />

                  {busy
                    ? "Saving..."
                    : editingCategory
                      ? "Save Changes"
                      : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showForm && (
        <div className="pm-overlay">
          <div
            className="pm-modal skm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="skm-modal-title"
          >
            <div className="pm-modal-header">
              <h2 id="skm-modal-title">
                {editing ? "Edit Skill" : "Add New Skill"}
              </h2>

              <button
                type="button"
                disabled={busy || iconUploading}
                onClick={() => setShowForm(false)}
                aria-label="Close"
              >
                <X size={23} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              {error && (
                <div className="pm-error" role="alert">
                  {error}
                </div>
              )}

              <label>
                Skill Name *

                <input
                  required
                  autoFocus
                  maxLength={80}
                  placeholder="e.g. Python"
                  value={form.name}
                  disabled={busy || iconUploading}
                  onChange={(e) =>
                    updateField("name", e.target.value)
                  }
                />
              </label>

              <label>
                Category

                <select
                  value={form.category}
                  disabled={busy || iconUploading}
                  onChange={(e) =>
                    updateField("category", e.target.value)
                  }
                >
                  {categories.map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.title}
                    </option>
                  ))}
                </select>
              </label>

              {form.category !== "learning" && (
                <>
                  <SkillIconPicker
                    name={form.name}
                    value={form}
                    disabled={busy}
                    onUploadingChange={setIconUploading}
                    onChange={(icon) =>
                      setForm((prev) => ({
                        ...prev,
                        ...icon,
                      }))
                    }
                  />

                  <div className="pm-checkboxes">
                    <label>
                      <input
                        type="checkbox"
                        checked={form.published}
                        disabled={busy || iconUploading}
                        onChange={(e) =>
                          updateField(
                            "published",
                            e.target.checked
                          )
                        }
                      />

                      Published
                    </label>
                  </div>
                </>
              )}

              <div className="pm-form-footer">
                <button
                  type="button"
                  className="pm-cancel"
                  disabled={busy || iconUploading}
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="pm-primary"
                  disabled={busy || iconUploading}
                >
                  <Save size={17} />

                  {busy
                    ? "Saving..."
                    : editing
                      ? "Save Changes"
                      : "Add Skill"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}