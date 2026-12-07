import { FaGithub as Github } from "react-icons/fa";
import { useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  Upload,
  Save,
  Star,

  Download,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import { importGitHubProject } from "../../lib/githubImport";
import "./ProjectManager.css";

const emptyForm = {
  title: "",
  description: "",
  category: "Full-Stack",
  technologies: "",
  highlights: "",
  cover_image: "",
  github_url: "",
  live_url: "",
  gallery: [],
  featured: false,
  published: false,
  sort_order: 0,
};

function normalizeGitHubUrl(value) {
  return (value || "")
    .trim()
    .toLowerCase()
    .replace(/\/+$/, "")
    .replace(/\.git$/, "");
}

export default function ProjectManager({
  projects,
  onRefresh,
}) {
  const [search, setSearch] = useState("");
  const [repositoryUrl, setRepositoryUrl] = useState("");
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const filteredProjects = projects.filter((project) =>
    `${project.title} ${project.category || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const updateField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const openAdd = () => {
    setRepositoryUrl("");
    setImportMessage("");
    setEditing(null);

    setForm({
      ...emptyForm,
      sort_order:
        Math.max(0, ...projects.map((p) => p.sort_order)) + 1,
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  const openEdit = (project) => {
    setRepositoryUrl("");
    setImportMessage("");
    setEditing(project.id);

    setForm({
      title: project.title || "",
      description: project.description || "",
      category: project.category || "Full-Stack",
      technologies: (project.technologies || []).join(", "),
      highlights: (project.highlights || []).join("\n"),
      cover_image: project.cover_image || "",
      github_url: project.github_url || "",
      live_url: project.live_url || "",
      gallery: project.gallery || [],
      featured: Boolean(project.featured),
      published: Boolean(project.published),
      sort_order: project.sort_order || 0,
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  const handleGitHubImport = async () => {
    if (busy || importing) return;

    if (!repositoryUrl.trim()) {
      setError("Please enter a GitHub repository URL.");
      return;
    }

    setImporting(true);
    setBusy(true);
    setError("");
    setImportMessage("");

    try {
      const imported = await importGitHubProject(
        repositoryUrl
      );

      const duplicate = projects.some(
        (project) =>
          normalizeGitHubUrl(project.github_url) ===
          normalizeGitHubUrl(imported.github_url)
      );

      if (duplicate) {
        throw new Error(
          "This repository is already in your portfolio."
        );
      }

      setForm((prev) => ({
        ...prev,
        ...imported,
        published: false,
      }));

      setImportMessage(
        "Import successful! Review the details before saving."
      );
    } catch (err) {
      setError(err.message || "GitHub import failed.");
    } finally {
      setImporting(false);
      setBusy(false);
    }
  };

  const uploadImage = async (file) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      throw new Error(
        "Only JPG, PNG and WebP are allowed."
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      throw new Error("Maximum file size is 10 MB.");
    }

    const extension = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    }[file.type];

    const path =
      `projects/${crypto.randomUUID()}.${extension}`;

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
  };

  const handleCoverUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setBusy(true);
    setError("");

    try {
      const url = await uploadImage(file);
      updateField("cover_image", url);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleGalleryUpload = async (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    setBusy(true);
    setError("");

    try {
      for (const file of files) {
        const url = await uploadImage(file);

        setForm((prev) => ({
          ...prev,
          gallery: [
            ...prev.gallery,
            {
              src: url,
              label: file.name.replace(/\.[^.]+$/, ""),
            },
          ],
        }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const removeGalleryImage = (index) => {
    setForm((prev) => ({
      ...prev,
      gallery: prev.gallery.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (busy) return;

    if (!form.title.trim()) {
      setError("Project title is required.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,

        technologies: form.technologies
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),

        highlights: form.highlights
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),

        cover_image: form.cover_image.trim() || null,
        github_url: form.github_url.trim() || null,
        live_url: form.live_url.trim() || null,
        gallery: form.gallery,
        featured: form.featured,
        published: form.published,
        sort_order: Number(form.sort_order),
      };

      let result;

      if (editing) {
        result = await supabase
          .from("projects")
          .update(payload)
          .eq("id", editing)
          .select("id")
          .single();
      } else {
        const baseSlug =
          form.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "") || "project";

        const slug =
          `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;

        result = await supabase
          .from("projects")
          .insert({
            ...payload,
            slug,
          })
          .select("id")
          .single();
      }

      if (result.error) throw result.error;

      setMessage(
        editing
          ? "Project updated successfully."
          : "Project added successfully."
      );

      setShowForm(false);
      setEditing(null);
      onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const updateProject = async (project, changes) => {
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const { error } = await supabase
        .from("projects")
        .update(changes)
        .eq("id", project.id)
        .select("id")
        .single();

      if (error) throw error;

      setMessage("Project updated successfully.");
      onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (project) => {
    const confirmed = window.confirm(
      `Delete "${project.title}" permanently?`
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const { error } = await supabase
        .from("projects")
        .delete()
        .eq("id", project.id)
        .select("id")
        .single();

      if (error) throw error;

      setMessage("Project deleted successfully.");
      onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pm-page">
      <div className="pm-heading">
        <div>
          <h1>Manage Projects</h1>
          <p>
            Add, edit and organize your portfolio projects.
          </p>
        </div>

        <button
          className="pm-primary"
          onClick={openAdd}
          disabled={busy}
        >
          <Plus size={18} />
          Add Project
        </button>
      </div>

      {message && (
        <div className="pm-success" role="status">
          {message}
        </div>
      )}

      {error && !showForm && (
        <div className="pm-error" role="alert">
          {error}
        </div>
      )}

      <div className="pm-search">
        <Search size={19} />

        <input
          type="search"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="pm-list">
        {filteredProjects.length === 0 && (
          <div className="pm-empty">
            No projects found.
          </div>
        )}

        {filteredProjects.map((project) => (
          <article
            className="pm-card"
            key={project.id}
          >
            <div className="pm-cover">
              {project.cover_image ? (
                <img
                  src={project.cover_image}
                  alt={project.title}
                />
              ) : (
                <span>No image</span>
              )}
            </div>

            <div className="pm-card-body">
              <h3>{project.title}</h3>
              <p>{project.category}</p>

              <div className="pm-status">
                <span
                  className={
                    project.published
                      ? "pm-published"
                      : "pm-draft"
                  }
                >
                  {project.published
                    ? "Published"
                    : "Draft"}
                </span>

                {project.featured && (
                  <span className="pm-featured">
                    Featured
                  </span>
                )}
              </div>

              <div className="pm-actions">
                <button
                  onClick={() => openEdit(project)}
                  disabled={busy}
                >
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  disabled={busy}
                  onClick={() =>
                    updateProject(project, {
                      published: !project.published,
                    })
                  }
                >
                  {project.published ? (
                    <EyeOff size={15} />
                  ) : (
                    <Eye size={15} />
                  )}

                  {project.published
                    ? "Unpublish"
                    : "Publish"}
                </button>

                <button
                  disabled={busy}
                  onClick={() =>
                    updateProject(project, {
                      featured: !project.featured,
                    })
                  }
                >
                  <Star size={15} />

                  {project.featured
                    ? "Unfeature"
                    : "Feature"}
                </button>

                <button
                  className="pm-delete"
                  disabled={busy}
                  onClick={() => handleDelete(project)}
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {showForm && (
        <div className="pm-overlay">
          <div
            className="pm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pm-modal-title"
          >
            <div className="pm-modal-header">
              <h2 id="pm-modal-title">
                {editing
                  ? "Edit Project"
                  : "Add Project"}
              </h2>

              <button
                type="button"
                disabled={busy}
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

              {!editing && (
                <section className="pm-github-import">
                  <div className="pm-github-heading">
                    <Github size={25} />

                    <div>
                      <h3>Import from GitHub</h3>
                      <p>
                        Automatically fill project details
                        using a public repository.
                      </p>
                    </div>
                  </div>

                  <label>
                    GitHub Repository URL

                    <input
                      type="text"
                      placeholder="https://github.com/username/repository"
                      value={repositoryUrl}
                      disabled={busy}
                      onChange={(e) =>
                        setRepositoryUrl(e.target.value)
                      }
                    />
                  </label>

                  <button
                    type="button"
                    className="pm-github-button"
                    disabled={busy}
                    onClick={handleGitHubImport}
                  >
                    <Download size={17} />

                    {importing
                      ? "Importing project..."
                      : "Import from GitHub"}
                  </button>

                  {importMessage && (
                    <div
                      className="pm-github-success"
                      role="status"
                    >
                      {importMessage}
                    </div>
                  )}

                  <small>
                    Public repositories only. Imported
                    details can be edited before saving.
                  </small>
                </section>
              )}

              <label>
                Project Title *

                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    updateField("title", e.target.value)
                  }
                />
              </label>

              <label>
                Description

                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    updateField(
                      "description",
                      e.target.value
                    )
                  }
                />
              </label>

              <div className="pm-form-grid">
                <label>
                  Category

                  <select
                    value={form.category}
                    onChange={(e) =>
                      updateField(
                        "category",
                        e.target.value
                      )
                    }
                  >
                    <option>Full-Stack</option>
                    <option>Frontend</option>
                    <option>Backend</option>
                    <option>Mobile</option>
                    <option>Desktop</option>
                  </select>
                </label>

                <label>
                  Display Order

                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={form.sort_order}
                    onChange={(e) =>
                      updateField(
                        "sort_order",
                        e.target.value
                      )
                    }
                  />
                </label>
              </div>

              <label>
                Technologies (comma separated)

                <input
                  placeholder="React, PHP, MySQL"
                  value={form.technologies}
                  onChange={(e) =>
                    updateField(
                      "technologies",
                      e.target.value
                    )
                  }
                />
              </label>

              <label>
                Highlights (one per line)

                <textarea
                  rows={4}
                  value={form.highlights}
                  onChange={(e) =>
                    updateField(
                      "highlights",
                      e.target.value
                    )
                  }
                />
              </label>

              <label>
                GitHub URL

                <input
                  type="url"
                  value={form.github_url}
                  onChange={(e) =>
                    updateField(
                      "github_url",
                      e.target.value
                    )
                  }
                />
              </label>

              <label>
                Live Demo URL

                <input
                  type="url"
                  value={form.live_url}
                  onChange={(e) =>
                    updateField(
                      "live_url",
                      e.target.value
                    )
                  }
                />
              </label>

              <label>
                Cover Image URL

                <input
                  value={form.cover_image}
                  onChange={(e) =>
                    updateField(
                      "cover_image",
                      e.target.value
                    )
                  }
                />
              </label>

              {form.cover_image && (
                <img
                  className="pm-preview"
                  src={form.cover_image}
                  alt="Cover preview"
                />
              )}

              <label className="pm-upload">
                <Upload size={19} />
                Upload Cover Image

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={busy}
                  onChange={handleCoverUpload}
                />
              </label>

              <h3>Project Gallery</h3>

              <div className="pm-gallery">
                {form.gallery.map((item, index) => (
                  <div
                    className="pm-gallery-item"
                    key={`${item.src}-${index}`}
                  >
                    {item.type === "video" ? (
                      <video
                        src={item.src}
                        poster={item.poster}
                        controls
                        preload="metadata"
                      />
                    ) : (
                      <img
                        src={item.src}
                        alt={item.label || "Gallery"}
                      />
                    )}

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        removeGalleryImage(index)
                      }
                      aria-label="Remove gallery item"
                    >
                      <X size={15} />
                    </button>

                    <input
                      aria-label="Gallery caption"
                      value={item.label || ""}
                      onChange={(e) => {
                        const value = e.target.value;

                        setForm((prev) => ({
                          ...prev,
                          gallery: prev.gallery.map(
                            (entry, i) =>
                              i === index
                                ? {
                                    ...entry,
                                    label: value,
                                  }
                                : entry
                          ),
                        }));
                      }}
                    />
                  </div>
                ))}
              </div>

              <label className="pm-upload">
                <Upload size={19} />
                Upload Gallery Images

                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  disabled={busy}
                  onChange={handleGalleryUpload}
                />
              </label>

              <div className="pm-checkboxes">
                <label>
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      updateField(
                        "featured",
                        e.target.checked
                      )
                    }
                  />

                  Featured Project
                </label>

                <label>
                  <input
                    type="checkbox"
                    checked={form.published}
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

              <div className="pm-form-footer">
                <button
                  type="button"
                  className="pm-cancel"
                  disabled={busy}
                  onClick={() => setShowForm(false)}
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
                    ? "Please wait..."
                    : "Save Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}