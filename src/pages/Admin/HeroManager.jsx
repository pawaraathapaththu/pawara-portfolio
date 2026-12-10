
import { useEffect, useState } from "react";
import {
  Save,
  Upload,
  Plus,
  Trash2,
  RotateCcw,
  Eye,
  UserRound,
  MapPin,
  GraduationCap,
  X,
  House,
} from "lucide-react";

import {
  DEFAULT_HERO,
  getAdminHeroSettings,
  saveHeroSettings,
  restoreHeroSettings,
  uploadHeroImage,
} from "../../lib/heroService";

import "./HeroManager.css";

export default function HeroManager() {
  const [form, setForm] = useState(DEFAULT_HERO);
  const [saved, setSaved] = useState(DEFAULT_HERO);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    getAdminHeroSettings()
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
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSuccess("");
  };

  const updateRole = (index, value) => {
    update(
      "animated_roles",
      form.animated_roles.map((role, i) =>
        i === index ? value : role
      )
    );
  };

  const addRole = () => {
    if (form.animated_roles.length >= 10) return;

    update("animated_roles", [
      ...form.animated_roles,
      "",
    ]);
  };

  const removeRole = (index) => {
    if (form.animated_roles.length <= 1) return;

    update(
      "animated_roles",
      form.animated_roles.filter((_, i) => i !== index)
    );
  };

  const selectPhoto = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (
      !["image/jpeg", "image/png", "image/webp"].includes(
        file.type
      )
    ) {
      setError("Select a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      return;
    }

    setError("");
    setSuccess("");
    setPhotoPreview(URL.createObjectURL(file));
    setPhoto(file);
  };

  const cancelChanges = () => {
    setForm(saved);
    setPhoto(null);
    setPhotoPreview("");
    setError("");
    setSuccess("");
  };

  const publish = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const roles = form.animated_roles
      .map((role) => role.trim())
      .filter(Boolean);

    if (!roles.length) {
      setError("Add at least one job title.");
      return;
    }

    const requiredFields = [
      "greeting",
      "first_name",
      "last_name",
      "description",
      "education_label",
      "location",
    ];

    if (requiredFields.some((key) => !form[key]?.trim())) {
      setError("Please complete all required fields.");
      return;
    }

    setBusy(true);

    try {
      let image = form.profile_image;

      if (photo) {
        image = await uploadHeroImage(photo);
      }

      const data = await saveHeroSettings({
        ...form,
        animated_roles: roles,
        profile_image: image,
      });

      setForm(data);
      setSaved(data);
      setPhoto(null);
      setPhotoPreview("");
      setSuccess("Home content published successfully.");
    } catch (err) {
      setError(err.message || "Unable to publish changes.");
    } finally {
      setBusy(false);
    }
  };

  const restore = async () => {
    if (
      !window.confirm(
        "Restore the previously published Home content?"
      )
    ) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const data = await restoreHeroSettings();

      setForm(data);
      setSaved(data);
      setPhoto(null);
      setPhotoPreview("");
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

  const imageUrl =
    photo && photoPreview
      ? photoPreview
      : form.profile_image;

  const fields = [
    ["greeting", "Greeting", 50],
    ["first_name", "First Name", 40],
    ["last_name", "Last Name", 40],
    ["education_label", "Education Label", 100],
    ["location", "Location", 100],
  ];

  if (loading) {
    return (
      <div className="hm-loading">
        Loading Home settings...
      </div>
    );
  }

  if (!saved.updated_at) {
    return (
      <div className="hm-error" role="alert">
        {error || "Unable to load Home settings."}
        <button onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="hm-page">
      <div className="hm-heading">
        <div className="hm-heading-icon">
          <House size={25} />
        </div>

        <div>
          <h1>Home Manager</h1>
          <p>
            Customize your portfolio's first impression.
          </p>
        </div>

        <span className={`hm-status ${dirty ? "pending" : ""}`}>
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

      <div className="hm-grid">
        <form className="hm-editor" onSubmit={publish}>
          <fieldset disabled={busy}>
            <section className="hm-card">
              <h2>
                <UserRound size={19} />
                Profile Photo
              </h2>

              <div className="hm-photo-row">
                <img
                  src={imageUrl}
                  alt="Profile preview"
                  className="hm-avatar"
                />

                <div className="hm-photo-info">
                  <strong>Profile Image</strong>
                  <p>JPG, PNG or WebP · Max 5 MB</p>
                  <p>Transparent PNG recommended.</p>

                  <label className="hm-upload">
                    <Upload size={16} />
                    Change Photo

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={selectPhoto}
                    />
                  </label>

                  {photo && (
                    <button
                      type="button"
                      className="hm-text-btn"
                      onClick={() => {
                        setPhoto(null);
                        setPhotoPreview("");
                      }}
                    >
                      <X size={14} />
                      Remove selection
                    </button>
                  )}
                </div>
              </div>
            </section>

            <section className="hm-card">
              <h2>Personal Information</h2>

              <div className="hm-fields">
                {fields.map(([key, label, limit]) => (
                  <label className="hm-field" key={key}>
                    <span>{label}</span>

                    <input
                      value={form[key]}
                      maxLength={limit}
                      required
                      onChange={(e) =>
                        update(key, e.target.value)
                      }
                    />
                  </label>
                ))}

                <label className="hm-field hm-full">
                  <span>Home Description</span>

                  <textarea
                    rows={5}
                    maxLength={500}
                    required
                    value={form.description}
                    onChange={(e) =>
                      update("description", e.target.value)
                    }
                  />

                  <small>
                    {form.description.length}/500
                  </small>
                </label>
              </div>
            </section>

            <section className="hm-card">
              <div className="hm-section-header">
                <h2>Animated Job Titles</h2>

                <button
                  type="button"
                  className="hm-add"
                  onClick={addRole}
                  disabled={form.animated_roles.length >= 10}
                >
                  <Plus size={16} />
                  Add Title
                </button>
              </div>

              <p className="hm-help">
                These titles rotate on your Home section.
              </p>

              <div className="hm-roles">
                {form.animated_roles.map((role, index) => (
                  <div className="hm-role" key={index}>
                    <span>{index + 1}</span>

                    <input
                      value={role}
                      maxLength={60}
                      aria-label={`Job title ${index + 1}`}
                      placeholder="Enter job title"
                      onChange={(e) =>
                        updateRole(index, e.target.value)
                      }
                    />

                    <button
                      type="button"
                      aria-label={`Remove title ${index + 1}`}
                      disabled={form.animated_roles.length <= 1}
                      onClick={() => removeRole(index)}
                    >
                      <Trash2 size={17} />
                    </button>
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
                {busy ? "Please wait..." : "Save & Publish"}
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
                disabled={!saved.previous_version || busy}
                onClick={restore}
              >
                <RotateCcw size={17} />
                Restore Previous
              </button>
            </div>
          </fieldset>
        </form>

        <aside className="hm-preview-panel">
          <div className="hm-card hm-preview-card">
            <div className="hm-section-header">
              <h2>
                <Eye size={19} />
                Live Preview
              </h2>

              <span className="hm-preview-badge">
                PREVIEW
              </span>
            </div>

            <div className="hm-preview">
              <div className="hm-preview-avatar">
                <img src={imageUrl} alt="Hero preview" />
              </div>

              <span className="hm-greeting">
                {form.greeting}
              </span>

              <h3>
                {form.first_name}{" "}
                <span>{form.last_name}</span>
              </h3>

              <strong className="hm-preview-role">
                {form.animated_roles.find(
                  (role) => role.trim()
                ) || "Your job title"}
              </strong>

              <p>{form.description}</p>

              <div className="hm-preview-meta">
                <span>
                  <GraduationCap size={15} />
                  {form.education_label}
                </span>

                <span>
                  <MapPin size={15} />
                  {form.location}
                </span>
              </div>

              <div className="hm-preview-buttons">
                <span>View Projects</span>
                <span>Download CV</span>
              </div>
            </div>

            <p className="hm-help">
              Preview your content before publishing.
            </p>
          </div>

          <div className="hm-card hm-publish-info">
            <h2>Publishing Information</h2>

            <p>
              Saved content will appear on the portfolio
              after visitors reload the website.
            </p>

            <p>
              No GitHub push or Vercel redeployment is
              required after initial integration.
            </p>

            {saved.updated_at && (
              <small>
                Last published:{" "}
                {new Date(saved.updated_at).toLocaleString()}
              </small>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
