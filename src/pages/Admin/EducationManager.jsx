import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  Save,
  Upload,
  GraduationCap,
  CheckCircle2,
  Clock,
  BookOpen,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import {
  getEducation,
  saveEducation,
  deleteEducation,
  toggleEducationPublished,
  uploadEducationLogo,
  getRecommendedEducationIcon,
  EDUCATION_ICONS,
  EDUCATION_STATUSES,
} from "../../lib/educationService";

import "./ProjectManager.css";
import "./EducationManager.css";

const EMPTY_FORM = {
  institution: "",
  category: "Higher Education",
  degree: "",
  period: "",
  status: "Ongoing",
  location: "Sri Lanka",
  description: "",
  focus_areas: "",
  icon_key: "lucide:graduation-cap",
  logo_url: "",
  published: true,
  sort_order: 1,
};

function EducationIcon({ item, size = 30 }) {
  const [failed, setFailed] = useState(false);

  if (item.logo_url && !failed) {
    return (
      <img
        src={item.logo_url}
        alt=""
        onError={() => setFailed(true)}
        referrerPolicy="no-referrer"
        style={{
          width: size,
          height: size,
          objectFit: "contain",
        }}
      />
    );
  }

  return (
    <Icon
      icon={item.icon_key || "lucide:graduation-cap"}
      width={size}
      height={size}
    />
  );
}

export default function EducationManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [autoIcon, setAutoIcon] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    getEducation()
      .then((data) => {
        if (active) setItems(data);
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

  async function refresh() {
    setBusy(true);
    setError("");

    try {
      setItems(await getEducation());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const publishedCount = items.filter(
    (item) => item.published
  ).length;

  const filteredItems = items.filter((item) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      item.degree,
      item.institution,
      item.category,
      item.status,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query);

    const matchesFilter =
      filter === "all" ||
      (filter === "published" && item.published) ||
      (filter === "draft" && !item.published);

    return matchesSearch && matchesFilter;
  });

  function openAdd() {
    setError("");
    setMessage("");
    setAutoIcon(true);

    setForm({
      ...EMPTY_FORM,
      sort_order:
        Math.max(0, ...items.map((item) => item.sort_order)) + 1,
    });

    setShowForm(true);
  }

  function openEdit(item) {
    setError("");
    setMessage("");
    setAutoIcon(false);

    setForm({
      ...item,
      focus_areas: (item.focus_areas || []).join(", "),
    });

    setShowForm(true);
  }

  function updateField(name, value) {
    setForm((previous) => {
      const next = {
        ...previous,
        [name]: value,
      };

      if (name === "degree" && autoIcon) {
        next.icon_key = getRecommendedEducationIcon(value);
      }

      return next;
    });
  }

  function selectIcon(value) {
    setAutoIcon(false);
    updateField("icon_key", value);
  }

  function useRecommendedIcon() {
    setAutoIcon(true);

    updateField(
      "icon_key",
      getRecommendedEducationIcon(form.degree)
    );
  }

  function closeForm() {
    if (busy || uploading) return;

    setShowForm(false);
    setError("");
  }

  async function handleUpload(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const url = await uploadEducationLogo(file);
      updateField("logo_url", url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleSave(event) {
    event.preventDefault();

    if (busy || uploading) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const saved = await saveEducation(form);

      setItems((previous) => {
        const next = previous.some(
          (item) => item.id === saved.id
        )
          ? previous.map((item) =>
              item.id === saved.id ? saved : item
            )
          : [...previous, saved];

        return next.sort(
          (a, b) => a.sort_order - b.sort_order
        );
      });

      setShowForm(false);

      setMessage(
        form.id
          ? "Education updated successfully."
          : "Education added successfully."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handlePublish(item) {
    if (busy) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const updated = await toggleEducationPublished(
        item.id,
        !item.published
      );

      setItems((previous) =>
        previous.map((entry) =>
          entry.id === updated.id ? updated : entry
        )
      );

      setMessage(
        updated.published
          ? "Education published successfully."
          : "Education unpublished successfully."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(item) {
    if (busy) return;

    if (!window.confirm(`Delete "${item.degree}"?`)) {
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await deleteEducation(item.id);

      setItems((previous) =>
        previous.filter((entry) => entry.id !== item.id)
      );

      setMessage("Education deleted successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pm-page edm-page">
      <div className="pm-heading">
        <div>
          <h1>Manage Education</h1>
          <p>
            Manage your academic journey and qualifications.
          </p>
        </div>

        <div className="edm-heading-actions">
          <button
            className="edm-refresh"
            onClick={refresh}
            disabled={busy || loading}
            title="Refresh education"
            aria-label="Refresh education"
          >
            <RefreshCw size={18} />
          </button>

          <button
            className="pm-primary"
            onClick={openAdd}
            disabled={busy || loading}
          >
            <Plus size={18} />
            Add Education
          </button>
        </div>
      </div>

      <div className="edm-stats">
        <div className="edm-stat">
          <div className="edm-stat-icon blue">
            <GraduationCap size={23} />
          </div>
          <strong>{items.length}</strong>
          <span>Total Education</span>
        </div>

        <div className="edm-stat">
          <div className="edm-stat-icon green">
            <CheckCircle2 size={23} />
          </div>
          <strong>{publishedCount}</strong>
          <span>Published</span>
        </div>

        <div className="edm-stat">
          <div className="edm-stat-icon orange">
            <Clock size={23} />
          </div>
          <strong>{items.length - publishedCount}</strong>
          <span>Drafts</span>
        </div>
      </div>

      <div className="edm-toolbar">
        <div className="pm-search">
          <Search size={19} />
          <input
            placeholder="Search qualifications..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        <select
          value={filter}
          onChange={(event) =>
            setFilter(event.target.value)
          }
          aria-label="Filter education"
        >
          <option value="all">All Education</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </select>
      </div>

      {error && !showForm && (
        <div className="pm-error">{error}</div>
      )}

      {message && (
        <div className="pm-success">{message}</div>
      )}

      {loading ? (
        <div className="pm-empty">
          Loading education...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="pm-empty">
          <BookOpen size={32} />
          <p>No education records found.</p>
        </div>
      ) : (
        <div className="edm-list">
          {filteredItems.map((item) => (
            <article className="edm-card" key={item.id}>
              <div className="edm-card-body">
                <div className="edm-card-top">
                  <div className="edm-icon">
                    <EducationIcon
                      key={item.logo_url}
                      item={item}
                    />
                  </div>

                  <div className="edm-identity">
                    <h3>{item.degree}</h3>
                    <p>{item.institution}</p>
                    <small>{item.category}</small>
                  </div>

                  <span
                    className={`edm-badge ${
                      item.published
                        ? "published"
                        : "draft"
                    }`}
                  >
                    {item.published
                      ? "Published"
                      : "Draft"}
                  </span>
                </div>

                <div className="edm-meta">
                  <span>{item.period}</span>
                  <span>{item.status}</span>
                  <span>Order: {item.sort_order}</span>
                </div>

                {item.description && (
                  <p className="edm-description">
                    {item.description}
                  </p>
                )}

                <div className="edm-tags">
                  {(item.focus_areas || []).map((area) => (
                    <span key={area}>{area}</span>
                  ))}
                </div>
              </div>

              <div className="pm-actions">
                <button
                  onClick={() => openEdit(item)}
                  disabled={busy}
                >
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  onClick={() => handlePublish(item)}
                  disabled={busy}
                >
                  {item.published ? (
                    <EyeOff size={15} />
                  ) : (
                    <Eye size={15} />
                  )}

                  {item.published
                    ? "Unpublish"
                    : "Publish"}
                </button>

                <button
                  className="edm-delete"
                  onClick={() => handleDelete(item)}
                  disabled={busy}
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {showForm && (
        <div className="pm-overlay">
          <div
            className="pm-modal edm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="education-form-title"
          >
            <div className="pm-modal-header">
              <h2 id="education-form-title">
                {form.id
                  ? "Edit Education"
                  : "Add Education"}
              </h2>

              <button
                onClick={closeForm}
                disabled={busy || uploading}
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            {error && (
              <div className="pm-error">{error}</div>
            )}

            <form onSubmit={handleSave}>
              <label>
                Qualification *
                <input
                  required
                  maxLength={200}
                  value={form.degree}
                  placeholder="Bachelor of Information Technology"
                  onChange={(event) =>
                    updateField("degree", event.target.value)
                  }
                />
              </label>

              <label>
                Institution *
                <input
                  required
                  maxLength={200}
                  value={form.institution}
                  placeholder="University of Moratuwa"
                  onChange={(event) =>
                    updateField(
                      "institution",
                      event.target.value
                    )
                  }
                />
              </label>

              <div className="edm-form-grid">
                <label>
                  Category
                  <input
                    value={form.category}
                    onChange={(event) =>
                      updateField(
                        "category",
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Period
                  <input
                    value={form.period}
                    placeholder="2023 - Present"
                    onChange={(event) =>
                      updateField(
                        "period",
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Academic Status
                  <select
                    value={form.status}
                    onChange={(event) =>
                      updateField(
                        "status",
                        event.target.value
                      )
                    }
                  >
                    {EDUCATION_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Location
                  <input
                    value={form.location}
                    onChange={(event) =>
                      updateField(
                        "location",
                        event.target.value
                      )
                    }
                  />
                </label>
              </div>

              <label>
                Description
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={form.description}
                  onChange={(event) =>
                    updateField(
                      "description",
                      event.target.value
                    )
                  }
                />
              </label>

              <label>
                Focus Areas
                <textarea
                  rows={2}
                  value={form.focus_areas}
                  placeholder="React, Web Development, SQL"
                  onChange={(event) =>
                    updateField(
                      "focus_areas",
                      event.target.value
                    )
                  }
                />
                <small>
                  Separate each focus area with a comma.
                </small>
              </label>

              <div className="edm-icon-section">
                <div className="edm-icon-heading">
                  <strong>Education Icon</strong>

                  <button
                    type="button"
                    onClick={useRecommendedIcon}
                  >
                    <Sparkles size={15} />
                    Use Recommended
                  </button>
                </div>

                <div className="edm-icon-grid">
                  {EDUCATION_ICONS.map((icon) => (
                    <button
                      type="button"
                      key={icon.value}
                      className={
                        form.icon_key === icon.value
                          ? "selected"
                          : ""
                      }
                      onClick={() =>
                        selectIcon(icon.value)
                      }
                    >
                      <Icon
                        icon={icon.value}
                        width={26}
                        height={26}
                      />
                      <span>{icon.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="edm-logo-section">
                <strong>Institution Logo (Optional)</strong>

                <div className="edm-logo-preview">
                  <div className="edm-icon">
                    <EducationIcon
                      key={form.logo_url}
                      item={form}
                      size={38}
                    />
                  </div>

                  <div>
                    <strong>Logo Preview</strong>
                    <p>PNG, JPG or WebP · Max 2 MB</p>
                  </div>
                </div>

                <label className="edm-upload">
                  <Upload size={18} />

                  {uploading
                    ? "Uploading..."
                    : "Upload Institution Logo"}

                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={busy || uploading}
                    onChange={handleUpload}
                  />
                </label>

                <label>
                  Or enter logo URL
                  <input
                    type="url"
                    value={form.logo_url}
                    placeholder="https://..."
                    onChange={(event) =>
                      updateField(
                        "logo_url",
                        event.target.value
                      )
                    }
                  />
                </label>

                {form.logo_url && (
                  <button
                    type="button"
                    className="edm-remove-logo"
                    disabled={uploading}
                    onClick={() =>
                      updateField("logo_url", "")
                    }
                  >
                    Remove Logo
                  </button>
                )}
              </div>

              <label>
                Display Order
                <input
                  type="number"
                  min="0"
                  max="9999"
                  value={form.sort_order}
                  onChange={(event) =>
                    updateField(
                      "sort_order",
                      Number(event.target.value)
                    )
                  }
                />
              </label>

              <div className="pm-checkboxes">
                <label>
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(event) =>
                      updateField(
                        "published",
                        event.target.checked
                      )
                    }
                  />
                  Publish on portfolio
                </label>
              </div>

              <div className="pm-form-footer">
                <button
                  type="button"
                  className="pm-cancel"
                  onClick={closeForm}
                  disabled={busy || uploading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="pm-primary"
                  disabled={busy || uploading}
                >
                  <Save size={17} />

                  {busy
                    ? "Saving..."
                    : form.published
                      ? "Save & Publish"
                      : "Save Draft"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}