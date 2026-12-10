import { useEffect, useState } from "react";
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Link2,
  FileText,
  UploadCloud,
  Save,
  Eye,
  Download,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import {
  FaGithub,
  FaLinkedin,
  FaFacebookF,
  FaInstagram,
  FaHackerrank,
} from "react-icons/fa";

import {
  DEFAULT_CONTACT,
  CONTACT_FIELDS,
  SOCIAL_FIELDS,
  getContactSettings,
  saveContactSettings,
  uploadCV,
} from "../../lib/contactService";

import "./ProjectManager.css";
import "./ContactManager.css";

const FIELD_ICONS = {
  email: Mail,
  phone: Phone,
  whatsapp: MessageCircle,
  location: MapPin,
  github_url: FaGithub,
  linkedin_url: FaLinkedin,
  facebook_url: FaFacebookF,
  instagram_url: FaInstagram,
  hackerrank_url: FaHackerrank,
};

function SettingField({ field, form, updateField, disabled }) {
  const Icon = FIELD_ICONS[field.key] || Link2;

  return (
    <div className="ctm-field">
      <div className="ctm-field-icon">
        <Icon size={20} />
      </div>

      <div className="ctm-field-content">
        <label htmlFor={`ctm-${field.key}`}>
          {field.label}
        </label>

        <input
          id={`ctm-${field.key}`}
          type={field.type || "url"}
          value={form[field.key] || ""}
          placeholder={
            field.type === "tel"
              ? "+94..."
              : field.type === "email"
                ? "example@email.com"
                : field.type === "text"
                  ? "City, Country"
                  : "https://..."
          }
          disabled={disabled}
          onChange={(event) =>
            updateField(field.key, event.target.value)
          }
        />
      </div>

      <label className="ctm-toggle-control">
        <input
          type="checkbox"
          checked={Boolean(form[field.visibility])}
          disabled={disabled}
          aria-label={`Show ${field.label}`}
          onChange={(event) =>
            updateField(
              field.visibility,
              event.target.checked
            )
          }
        />

        <span className="ctm-switch" />

        <small>
          {form[field.visibility] ? "Visible" : "Hidden"}
        </small>
      </label>
    </div>
  );
}

export default function ContactManager() {
  const [form, setForm] = useState(DEFAULT_CONTACT);
  const [original, setOriginal] = useState(DEFAULT_CONTACT);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    getContactSettings()
      .then((data) => {
        if (!active) return;

        setForm(data);
        setOriginal(data);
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

  const disabled = loading || busy || uploading;

  const hasChanges =
    JSON.stringify(form) !== JSON.stringify(original);

  const visibleContactCount = CONTACT_FIELDS.filter(
    (field) =>
      form[field.visibility] && form[field.key]?.trim()
  ).length;

  const visibleSocialCount = SOCIAL_FIELDS.filter(
    (field) =>
      form[field.visibility] && form[field.key]?.trim()
  ).length;

  function updateField(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setMessage("");
  }

  async function refresh() {
    if (disabled) return;

    if (
      hasChanges &&
      !window.confirm("Discard unsaved changes?")
    ) {
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const data = await getContactSettings();

      setForm(data);
      setOriginal(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function cancelChanges() {
    if (disabled) return;

    setForm({ ...original });
    setError("");
    setMessage("");
  }

  async function handleCVUpload(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const uploaded = await uploadCV(file);

      setForm((previous) => ({
        ...previous,
        cv_url: uploaded.url,
        cv_file_name: uploaded.fileName,
        show_cv: true,
      }));

      setMessage(
        "CV uploaded. Save & Publish to update your website."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  function removeCV() {
    if (disabled) return;

    if (!window.confirm("Remove CV from your portfolio?")) {
      return;
    }

    setForm((previous) => ({
      ...previous,
      cv_url: "",
      cv_file_name: DEFAULT_CONTACT.cv_file_name,
      show_cv: false,
    }));

    setMessage(
      "CV removed from settings. Save to publish this change."
    );
  }

  async function handleSave(event) {
    event.preventDefault();

    if (disabled || !hasChanges) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const saved = await saveContactSettings(form);

      setForm(saved);
      setOriginal(saved);

      setMessage(
        "Contact and profile settings published successfully."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function downloadCV() {
    try {
      setError("");

      const response = await fetch(form.cv_url);

      if (!response.ok) {
        throw new Error("Unable to download CV.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;
      link.download =
        form.cv_file_name || "Resume.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("Unable to download CV. Try Preview instead.");
    }
  }

  return (
    <div className="pm-page ctm-page">
      <div className="pm-heading">
        <div>
          <h1>Contact & Profile Manager</h1>

          <p>
            Manage your contact details, social links and CV.
          </p>
        </div>

        <button
          type="button"
          className="ctm-refresh"
          disabled={disabled}
          onClick={refresh}
          title="Refresh settings"
          aria-label="Refresh settings"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="ctm-stats">
        <div className="ctm-stat">
          <div className="ctm-stat-icon blue">
            <Mail size={23} />
          </div>

          <div>
            <strong>{visibleContactCount}/4</strong>
            <span>Contact Details</span>
          </div>
        </div>

        <div className="ctm-stat">
          <div className="ctm-stat-icon purple">
            <Link2 size={23} />
          </div>

          <div>
            <strong>{visibleSocialCount}/5</strong>
            <span>Social Profiles</span>
          </div>
        </div>

        <div className="ctm-stat">
          <div className="ctm-stat-icon green">
            <FileText size={23} />
          </div>

          <div>
            <strong>
              {form.cv_url
                ? form.show_cv
                  ? "Active"
                  : "Hidden"
                : "No CV"}
            </strong>

            <span>Resume Status</span>
          </div>
        </div>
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

      {loading ? (
        <div className="pm-empty">
          Loading contact settings...
        </div>
      ) : !form.updated_at ? (
        <div className="pm-empty">
          Unable to load settings. Please refresh.
        </div>
      ) : (
        <form onSubmit={handleSave}>
          <div className="ctm-grid">

            <section className="ctm-card">
              <div className="ctm-card-heading">
                <div className="ctm-heading-icon">
                  <Mail size={22} />
                </div>

                <div>
                  <h2>Contact Information</h2>
                  <p>
                    Manage how visitors can contact you.
                  </p>
                </div>
              </div>

              <div className="ctm-fields">
                {CONTACT_FIELDS.map((field) => (
                  <SettingField
                    key={field.key}
                    field={field}
                    form={form}
                    updateField={updateField}
                    disabled={disabled}
                  />
                ))}
              </div>

              <div className="ctm-note">
                Use the visibility switch to show or hide
                information on your public portfolio.
              </div>
            </section>

            <section className="ctm-card">
              <div className="ctm-card-heading">
                <div className="ctm-heading-icon">
                  <Link2 size={22} />
                </div>

                <div>
                  <h2>Social Media Links</h2>
                  <p>
                    Manage your online professional profiles.
                  </p>
                </div>
              </div>

              <div className="ctm-fields">
                {SOCIAL_FIELDS.map((field) => (
                  <SettingField
                    key={field.key}
                    field={field}
                    form={form}
                    updateField={updateField}
                    disabled={disabled}
                  />
                ))}
              </div>
            </section>

            <section className="ctm-card ctm-cv-card">
              <div className="ctm-card-heading">
                <div className="ctm-heading-icon">
                  <FileText size={22} />
                </div>

                <div>
                  <h2>CV / Resume Manager</h2>
                  <p>
                    Upload and manage your latest resume.
                  </p>
                </div>
              </div>

              <div className="ctm-cv-grid">
                <label className="ctm-upload-zone">
                  <UploadCloud size={36} />

                  <strong>
                    {uploading
                      ? "Uploading PDF..."
                      : form.cv_url
                        ? "Replace CV"
                        : "Upload New CV"}
                  </strong>

                  <span>Click to select a PDF document</span>

                  <small>PDF only · Maximum 5 MB</small>

                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    disabled={disabled}
                    onChange={handleCVUpload}
                  />
                </label>

                <div className="ctm-cv-details">
                  {form.cv_url ? (
                    <>
                      <div className="ctm-current-cv">
                        <div className="ctm-pdf-icon">
                          <FileText size={29} />
                        </div>

                        <div>
                          <strong>
                            {form.cv_file_name}
                          </strong>

                          <span>
                            <CheckCircle2 size={13} />
                            PDF available
                          </span>
                        </div>
                      </div>

                      <label className="ctm-filename">
                        Download File Name

                        <input
                          value={form.cv_file_name}
                          disabled={disabled}
                          onChange={(event) =>
                            updateField(
                              "cv_file_name",
                              event.target.value
                            )
                          }
                        />
                      </label>

                      <div className="ctm-cv-actions">
                        <a
                          href={form.cv_url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Eye size={16} />
                          Preview
                        </a>

                        <button
                          type="button"
                          onClick={downloadCV}
                          disabled={disabled}
                        >
                          <Download size={16} />
                          Download
                        </button>

                        <button
                          type="button"
                          className="ctm-remove"
                          onClick={removeCV}
                          disabled={disabled}
                        >
                          <Trash2 size={16} />
                          Remove
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="ctm-no-cv">
                      <FileText size={34} />
                      <strong>No CV uploaded</strong>

                      <p>
                        Upload your resume to enable
                        the download button.
                      </p>
                    </div>
                  )}

                  <label className="ctm-cv-visibility">
                    <div>
                      <strong>Show Download CV</strong>

                      <small>
                        Display the CV button on your homepage.
                      </small>
                    </div>

                    <span className="ctm-toggle-control">
                      <input
                        type="checkbox"
                        checked={form.show_cv}
                        disabled={disabled || !form.cv_url}
                        aria-label="Show Download CV"
                        onChange={(event) =>
                          updateField(
                            "show_cv",
                            event.target.checked
                          )
                        }
                      />

                      <span className="ctm-switch" />
                    </span>
                  </label>
                </div>
              </div>
            </section>

          </div>

          <div className="ctm-save-bar">
            <div className="ctm-save-info">
              <ShieldCheck size={23} />

              <div>
                <strong>
                  {hasChanges
                    ? "Unsaved Changes"
                    : "All Changes Saved"}
                </strong>

                <small>
                  {hasChanges
                    ? "Publish to update your public website."
                    : "Your settings are up to date."}
                </small>
              </div>
            </div>

            <div className="ctm-save-actions">
              <button
                type="button"
                className="pm-cancel"
                disabled={disabled || !hasChanges}
                onClick={cancelChanges}
              >
                Cancel Changes
              </button>

              <button
                type="submit"
                className="pm-primary"
                disabled={disabled || !hasChanges}
              >
                <Save size={18} />

                {busy ? "Saving..." : "Save & Publish"}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}