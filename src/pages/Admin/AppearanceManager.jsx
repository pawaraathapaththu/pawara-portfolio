import { useEffect, useState } from "react";
import {
  Palette,
  Check,
  Save,
  RotateCcw,
  Eye,
  ExternalLink,
} from "lucide-react";

import {
  THEME_PRESETS,
  DEFAULT_THEME,
  getAppearance,
  saveAppearance,
} from "../../lib/appearance";

import "./AppearanceManager.css";

const COLOR_FIELDS = [
  { key: "background", label: "Background" },
  { key: "primary_color", label: "Primary Colour" },
  { key: "secondary_color", label: "Secondary Colour" },
  { key: "accent_color", label: "Accent Colour" },
];

function luminance(hex) {
  const rgb = hex
    .slice(1)
    .match(/.{2}/g)
    .map((value) => parseInt(value, 16) / 255)
    .map((value) =>
      value <= 0.04045
        ? value / 12.92
        : ((value + 0.055) / 1.055) ** 2.4
    );

  return (
    rgb[0] * 0.2126 +
    rgb[1] * 0.7152 +
    rgb[2] * 0.0722
  );
}

function contrast(first, second) {
  const a = luminance(first);
  const b = luminance(second);

  return (
    (Math.max(a, b) + 0.05) /
    (Math.min(a, b) + 0.05)
  );
}

export default function AppearanceManager() {
  const [settings, setSettings] = useState({
    ...DEFAULT_THEME,
  });

  const [published, setPublished] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    getAppearance()
      .then((data) => {
        if (!active) return;

        setSettings({ ...data });
        setPublished({ ...data });
      })
      .catch((err) => {
        if (!active) return;

        setError(
          err.message || "Unable to load appearance settings."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const hasChanges =
    published !== null &&
    JSON.stringify(settings) !== JSON.stringify(published);

  const backgroundTooLight =
    contrast(settings.background, "#94a3b8") < 4.5;

  const lowContrast =
    contrast(settings.background, settings.primary_color) < 3 ||
    contrast(settings.background, settings.secondary_color) < 3 ||
    contrast(settings.background, settings.accent_color) < 3;

  const buttonContrast = Math.min(
    contrast("#070b14", settings.primary_color),
    contrast("#070b14", settings.secondary_color)
  );

  const unsafeColours =
    backgroundTooLight ||
    lowContrast ||
    buttonContrast < 4.5;

  const selectPreset = (preset) => {
    setSettings({ ...preset });
    setError("");
    setSuccess("");
  };

  const changeColour = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
      theme_name: "Custom Theme",
    }));

    setError("");
    setSuccess("");
  };

  const resetDefault = () => {
    selectPreset(DEFAULT_THEME);
  };

  const handlePublish = async () => {
    if (
      saving ||
      loading ||
      !hasChanges ||
      unsafeColours
    ) {
      return;
    }

    const confirmed = window.confirm(
      "Publish these colours to your public portfolio?"
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const saved = await saveAppearance(settings);

      setSettings({ ...saved });
      setPublished({ ...saved });

      setSuccess(
        "Appearance published successfully. Refresh your portfolio to see the new colours."
      );
    } catch (err) {
      setError(
        err.message || "Unable to publish appearance settings."
      );
    } finally {
      setSaving(false);
    }
  };

  const retryLoad = () => {
    setLoading(true);
    setError("");
    setReloadKey((previous) => previous + 1);
  };

  if (loading) {
    return (
      <div className="ad-loading">
        Loading appearance settings...
      </div>
    );
  }

  if (!published) {
    return (
      <div className="am-manager">
        <div className="ad-error" role="alert">
          {error || "Appearance settings are unavailable."}
        </div>

        <button
          type="button"
          className="am-button am-reset"
          onClick={retryLoad}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="am-manager">
      <section className="am-heading">
        <div className="am-heading-icon">
          <Palette size={26} />
        </div>

        <div>
          <h1>Portfolio Appearance</h1>

          <p>
            Customize your portfolio colours without
            changing its layout or functionality.
          </p>
        </div>
      </section>

      <div className="am-status">
        <div>
          <span>Published Theme</span>
          <strong>{published.theme_name}</strong>
        </div>

        <div
          className={
            hasChanges
              ? "am-status-label pending"
              : "am-status-label published"
          }
        >
          {hasChanges ? "Unsaved Changes" : "Published"}
        </div>
      </div>

      {error && (
        <div className="ad-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="am-success" role="status">
          <Check size={18} />
          {success}
        </div>
      )}

      <div className="am-layout">
        <div className="am-settings">
          <section className="am-panel">
            <div className="am-section-heading">
              <h2>Theme Presets</h2>

              <p>
                Choose a professionally matched colour palette.
              </p>
            </div>

            <div className="am-presets">
              {THEME_PRESETS.map((preset) => {
                const selected =
                  settings.theme_name === preset.theme_name &&
                  COLOR_FIELDS.every(
                    ({ key }) => settings[key] === preset[key]
                  );

                return (
                  <button
                    type="button"
                    key={preset.theme_name}
                    disabled={saving}
                    aria-pressed={selected}
                    className={`am-preset ${
                      selected ? "selected" : ""
                    }`}
                    onClick={() => selectPreset(preset)}
                  >
                    <div className="am-preset-title">
                      <strong>{preset.theme_name}</strong>

                      {selected && <Check size={16} />}
                    </div>

                    <div className="am-swatches">
                      {COLOR_FIELDS.map(({ key }) => (
                        <span
                          key={key}
                          style={{
                            backgroundColor: preset[key],
                          }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="am-panel">
            <div className="am-section-heading">
              <h2>Custom Colours</h2>

              <p>
                Create your own colour combination.
              </p>
            </div>

            <div className="am-colours">
              {COLOR_FIELDS.map(({ key, label }) => (
                <label className="am-colour" key={key}>
                  <input
                    type="color"
                    value={settings[key]}
                    disabled={saving}
                    onChange={(event) =>
                      changeColour(key, event.target.value)
                    }
                  />

                  <div>
                    <strong>{label}</strong>
                    <span>{settings[key].toUpperCase()}</span>
                  </div>
                </label>
              ))}
            </div>

            {unsafeColours && (
              <div className="am-warning" role="status">
                Some colours may be difficult to read.
                Choose a darker background or brighter
                theme colours before publishing.
              </div>
            )}
          </section>
        </div>

        <section className="am-panel am-preview-panel">
          <div className="am-section-heading">
            <h2>
              <Eye size={19} />
              Live Preview
            </h2>

            <p>
              Preview your selected dark-mode palette.
            </p>
          </div>

          <div
            className="am-preview"
            style={{
              "--am-bg": settings.background,
              "--am-primary": settings.primary_color,
              "--am-secondary": settings.secondary_color,
              "--am-accent": settings.accent_color,
            }}
          >
            <div className="am-preview-nav">
              <strong>PA.</strong>

              <div>
                <span>Home</span>
                <span>About</span>
                <span>Projects</span>
              </div>
            </div>

            <div className="am-preview-hero">
              <div className="am-preview-copy">
                <small>Hello, I'm</small>

                <h3>
                  Pawara
                  <span>Athapaththu</span>
                </h3>

                <p>Aspiring Software Engineer</p>

                <div className="am-preview-cta">
                  View Projects
                </div>
              </div>

              <div className="am-preview-avatar">
                <img
                  src="/profile-transparent.png"
                  alt="Portfolio profile preview"
                />
              </div>
            </div>

            <div className="am-preview-cards">
              <div>
                <span>01</span>
                <strong>Projects</strong>
              </div>

              <div>
                <span>02</span>
                <strong>Skills</strong>
              </div>

              <div>
                <span>03</span>
                <strong>Certificates</strong>
              </div>
            </div>
          </div>

          <div className="am-preview-info">
            <strong>{settings.theme_name}</strong>

            <p>
              This is a sample preview. Your existing
              portfolio layout will remain unchanged.
            </p>
          </div>

          <a
            className="am-view-link"
            href="/"
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={15} />
            View Published Portfolio
          </a>
        </section>
      </div>

      <div className="am-footer">
        <p>
          Changes become public only after you select
          Save &amp; Publish.
        </p>

        <div className="am-footer-actions">
          <button
            type="button"
            className="am-button am-reset"
            disabled={saving}
            onClick={resetDefault}
          >
            <RotateCcw size={17} />
            Reset to Default
          </button>

          <button
            type="button"
            className="am-button am-save"
            disabled={
              saving ||
              !hasChanges ||
              unsafeColours
            }
            onClick={handlePublish}
          >
            <Save size={17} />

            {saving ? "Publishing..." : "Save & Publish"}
          </button>
        </div>
      </div>
    </div>
  );
}