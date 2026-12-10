
import { useEffect, useState } from "react";
import {
  UserRound,
  Image,
  Upload,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  X,
  RotateCcw,
  Eye,
  Code2,
} from "lucide-react";

import {
  ABOUT_ICONS,
  DEFAULT_ABOUT,
  getAboutSettings,
  saveAboutSettings,
  restorePreviousAbout,
  uploadAboutImage,
} from "../../lib/aboutService";

import "./HeroManager.css";
import "./AboutManager.css";

export default function AboutManager() {
  const [form, setForm] = useState(DEFAULT_ABOUT);
  const [saved, setSaved] = useState(DEFAULT_ABOUT);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    getAboutSettings()
      .then((data) => {
        if (!active) return;
        setForm(data);
        setSaved(data);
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

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const update = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));

    setSuccess("");
  };

  const updateParagraph = (index, value) => {
    update(
      "paragraphs",
      form.paragraphs.map((item, i) =>
        i === index ? value : item
      )
    );
  };

  const moveItem = (key, index, direction) => {
    const items = [...form[key]];
    const next = index + direction;

    if (next < 0 || next >= items.length) return;

    [items[index], items[next]] = [
      items[next],
      items[index],
    ];

    update(key, items);
  };

  const removeItem = (key, index) => {
    update(
      key,
      form[key].filter((_, i) => i !== index)
    );
  };

  const addTechnology = () => {
    if (form.technologies.length >= 24) return;

    update("technologies", [
      ...form.technologies,
      {
        id: crypto.randomUUID(),
        name: "",
        iconKey: "code",
        color: "#60a5fa",
      },
    ]);
  };

  const updateTechnology = (index, changes) => {
    update(
      "technologies",
      form.technologies.map((item, i) =>
        i === index
          ? { ...item, ...changes }
          : item
      )
    );
  };

  const selectImage = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (
      ![
        "image/jpeg",
        "image/png",
        "image/webp",
      ].includes(file.type)
    ) {
      setError("Select a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      return;
    }

    setPhoto(file);
    setPreview(URL.createObjectURL(file));
    setError("");
    setSuccess("");
  };

  const applySaved = (data) => {
    setForm(data);
    setSaved(data);
    setPhoto(null);
    setPreview("");
  };

  const cancelChanges = () => {
    applySaved(saved);
    setError("");
    setSuccess("");
  };

  const publish = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.section_title.trim() ||
      !form.heading.trim() ||
      !form.illustration_alt.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    const paragraphs = form.paragraphs
      .map((item) => item.trim())
      .filter(Boolean);

    if (!paragraphs.length) {
      setError("Add at least one description paragraph.");
      return;
    }

    if (
      form.technologies.some(
        (item) => !item.name.trim()
      )
    ) {
      setError("Enter a name for every technology.");
      return;
    }

    setBusy(true);

    try {
      let imageUrl = form.illustration_url;

      if (photo) {
        imageUrl = await uploadAboutImage(photo);
      }

      const data = await saveAboutSettings({
        ...form,
        paragraphs,
        illustration_url: imageUrl,
      });

      applySaved(data);
      setSuccess("About content published successfully.");
    } catch (err) {
      setError(err.message || "Unable to publish.");
    } finally {
      setBusy(false);
    }
  };

  const restore = async () => {
    if (
      !window.confirm(
        "Restore the previously published About content?"
      )
    ) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const data = await restorePreviousAbout();

      applySaved(data);
      setSuccess("Previous version restored.");
    } catch (err) {
      setError(err.message || "Unable to restore.");
    } finally {
      setBusy(false);
    }
  };

  const dirty =
    JSON.stringify(form) !== JSON.stringify(saved) ||
    Boolean(photo);

  const imageUrl = preview || form.illustration_url;

  const itemActions = (key, index) => (
    <div className="abm-item-actions">
      <button
        type="button"
        aria-label="Move up"
        title="Move up"
        disabled={index === 0}
        onClick={() => moveItem(key, index, -1)}
      >
        <ArrowUp size={17} />
      </button>

      <button
        type="button"
        aria-label="Move down"
        title="Move down"
        disabled={index === form[key].length - 1}
        onClick={() => moveItem(key, index, 1)}
      >
        <ArrowDown size={17} />
      </button>

      <button
        type="button"
        className="abm-delete"
        aria-label="Delete item"
        title="Delete item"
        onClick={() => removeItem(key, index)}
      >
        <Trash2 size={17} />
      </button>
    </div>
  );

  if (loading) {
    return (
      <div className="hm-loading">
        Loading About settings...
      </div>
    );
  }

  if (!saved.updated_at) {
    return (
      <div className="hm-error" role="alert">
        {error || "Unable to load About settings."}

        <button
          type="button"
          className="hm-secondary"
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="hm-page abm-page">
      <div className="hm-heading">
        <div className="hm-heading-icon">
          <UserRound size={25} />
        </div>

        <div>
          <h1>About Manager</h1>
          <p>Manage your personal introduction.</p>
        </div>

        <span
          className={`hm-status ${dirty ? "pending" : ""}`}
        >
          {dirty ? "Unsaved changes" : "Published"}
        </span>
      </div>

      {error && (
        <div className="hm-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="hm-success" role="status">
          {success}
        </div>
      )}

      <div className="hm-grid abm-grid">
        <form
          className="hm-editor"
          onSubmit={publish}
        >
          <fieldset disabled={busy}>
            <section className="hm-card">
              <h2>
                <Image size={19} />
                About Illustration
              </h2>

              <div className="abm-image-row">
                <img
                  src={imageUrl}
                  alt={form.illustration_alt}
                  className="abm-image"
                />

                <div className="hm-photo-info">
                  <strong>About Section Image</strong>
                  <p>JPG, PNG or WebP · Max 5 MB</p>

                  <label className="hm-upload">
                    <Upload size={16} />
                    Change Image

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={selectImage}
                    />
                  </label>

                  {photo && (
                    <button
                      type="button"
                      className="hm-text-btn"
                      onClick={() => {
                        setPhoto(null);
                        setPreview("");
                      }}
                    >
                      <X size={15} />
                      Remove selection
                    </button>
                  )}
                </div>
              </div>

              <label className="hm-field abm-alt">
                <span>Image Description (Alt Text)</span>

                <input
                  required
                  maxLength={200}
                  value={form.illustration_alt}
                  onChange={(e) =>
                    update(
                      "illustration_alt",
                      e.target.value
                    )
                  }
                />
              </label>
            </section>

            <section className="hm-card">
              <h2>About Content</h2>

              <div className="abm-fields">
                <label className="hm-field">
                  <span>Section Title</span>

                  <input
                    required
                    maxLength={80}
                    value={form.section_title}
                    onChange={(e) =>
                      update(
                        "section_title",
                        e.target.value
                      )
                    }
                  />
                </label>

                <label className="hm-field">
                  <span>Main Heading</span>

                  <input
                    required
                    maxLength={150}
                    value={form.heading}
                    onChange={(e) =>
                      update("heading", e.target.value)
                    }
                  />
                </label>
              </div>
            </section>

            <section className="hm-card">
              <div className="hm-section-header">
                <h2>Description Paragraphs</h2>

                <button
                  type="button"
                  className="hm-add"
                  disabled={form.paragraphs.length >= 10}
                  onClick={() =>
                    update("paragraphs", [
                      ...form.paragraphs,
                      "",
                    ])
                  }
                >
                  <Plus size={16} />
                  Add Paragraph
                </button>
              </div>

              <p className="hm-help">
                Add, edit or reorder your introduction.
              </p>

              <div className="abm-items">
                {form.paragraphs.map((item, index) => (
                  <div
                    className="abm-item"
                    key={index}
                  >
                    <div className="abm-item-header">
                      <strong>
                        Paragraph {index + 1}
                      </strong>

                      {itemActions("paragraphs", index)}
                    </div>

                    <textarea
                      rows={5}
                      maxLength={1500}
                      aria-label={`Paragraph ${index + 1}`}
                      value={item}
                      onChange={(e) =>
                        updateParagraph(
                          index,
                          e.target.value
                        )
                      }
                    />

                    <small className="abm-counter">
                      {item.length}/1500
                    </small>
                  </div>
                ))}
              </div>
            </section>

            <section className="hm-card">
              <div className="hm-section-header">
                <h2>Core Technologies</h2>

                <button
                  type="button"
                  className="hm-add"
                  disabled={
                    form.technologies.length >= 24
                  }
                  onClick={addTechnology}
                >
                  <Plus size={16} />
                  Add Technology
                </button>
              </div>

              <p className="hm-help">
                Customize technology names, icons,
                colours and display order.
              </p>

              <div className="abm-items">
                {form.technologies.map((item, index) => (
                  <div
                    className="abm-item"
                    key={item.id}
                  >
                    <div className="abm-item-header">
                      <strong>
                        <Code2
                          size={18}
                          style={{ color: item.color }}
                        />
                        {item.name || "New Technology"}
                      </strong>

                      {itemActions("technologies", index)}
                    </div>

                    <div className="abm-tech-fields">
                      <label className="hm-field">
                        <span>Technology Name</span>

                        <input
                          required
                          maxLength={50}
                          value={item.name}
                          onChange={(e) =>
                            updateTechnology(index, {
                              name: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label className="hm-field">
                        <span>Technology Icon</span>

                        <select
                          value={item.iconKey}
                          onChange={(e) => {
                            const icon = ABOUT_ICONS.find(
                              (entry) =>
                                entry.key === e.target.value
                            );

                            updateTechnology(index, {
                              iconKey: e.target.value,
                              color:
                                icon?.color || "#60a5fa",
                            });
                          }}
                        >
                          {ABOUT_ICONS.map((icon) => (
                            <option
                              key={icon.key}
                              value={icon.key}
                            >
                              {icon.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="hm-field">
                        <span>Icon Colour</span>

                        <div className="abm-color-row">
                          <input
                            type="color"
                            value={item.color}
                            onChange={(e) =>
                              updateTechnology(index, {
                                color: e.target.value,
                              })
                            }
                          />

                          <span>{item.color}</span>
                        </div>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div className="hm-actions">
              <button
                type="submit"
                className="hm-primary"
                disabled={!dirty || busy}
              >
                <Save size={17} />
                {busy
                  ? "Please wait..."
                  : "Save & Publish"}
              </button>

              <button
                type="button"
                className="hm-secondary"
                disabled={!dirty || busy}
                onClick={cancelChanges}
              >
                <X size={17} />
                Cancel Changes
              </button>

              <button
                type="button"
                className="hm-secondary"
                disabled={
                  !saved.previous_settings || busy
                }
                onClick={restore}
              >
                <RotateCcw size={17} />
                Restore Previous
              </button>
            </div>
          </fieldset>
        </form>

        <aside className="hm-preview-panel">
          <section className="hm-card">
            <div className="hm-section-header">
              <h2>
                <Eye size={19} />
                Live Preview
              </h2>

              <span className="hm-preview-badge">
                PREVIEW
              </span>
            </div>

            <div className="abm-preview">
              <span className="abm-preview-label">
                {form.section_title}
              </span>

              <img
                src={imageUrl}
                alt={form.illustration_alt}
                className="abm-preview-image"
              />

              <h3>{form.heading}</h3>

              {form.paragraphs.map((item, index) => (
                <p key={index}>{item}</p>
              ))}

              <div className="abm-preview-tech">
                {form.technologies.map((item) => (
                  <div key={item.id}>
                    <Code2
                      size={20}
                      style={{ color: item.color }}
                    />

                    <span>
                      {item.name || "Technology"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="hm-help">
              Simplified content preview before publishing.
            </p>
          </section>

          <section className="hm-card hm-publish-info">
            <h2>Publishing Information</h2>

            <p>
              Published content will appear after visitors
              reload the portfolio, once public integration
              is complete.
            </p>

            <p>
              No redeployment will be required for future
              content updates.
            </p>

            {saved.updated_at && (
              <small>
                Last published:{" "}
                {new Date(
                  saved.updated_at
                ).toLocaleString()}
              </small>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
