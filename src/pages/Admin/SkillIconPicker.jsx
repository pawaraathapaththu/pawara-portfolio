import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import {
  Search,
  Upload,
  Link,
  Code2,
  Check,
} from "lucide-react";

import {
  searchTechnologyIcons,
  uploadSkillIcon,
  normalizeIconUrl,
} from "../../lib/skillIconService";

export default function SkillIconPicker({
  name,
  value,
  onChange,
  disabled = false,
  onUploadingChange,
}) {
  const [mode, setMode] = useState(
    value.iconSource === "custom"
      ? "url"
      : "search"
  );

  const [query, setQuery] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const searchQuery = query ?? name ?? "";

  useEffect(() => {
    if (
      mode !== "search" ||
      searchQuery.trim().length < 2
    ) {
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      setResults([]);

      try {
        const icons = await searchTechnologyIcons(
          searchQuery,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setResults(icons);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, mode]);

  const selectIcon = (iconifyName) => {
    onChange({
      iconSource: "iconify",
      iconifyName,
      iconUrl: "",
    });
  };

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setUploading(true);
    onUploadingChange?.(true);
    setError("");

    try {
      const url = await uploadSkillIcon(file);

      onChange({
        iconSource: "custom",
        iconUrl: url,
        iconifyName: "",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  };

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setLoading(false);
    setError("");
  };

  const locked = disabled || uploading;

  return (
    <div className="sip-picker">
      <div className="sip-heading">
        Technology Icon
      </div>

      <div className="sip-tabs">
        <button
          type="button"
          className={mode === "search" ? "active" : ""}
          disabled={locked}
          onClick={() => changeMode("search")}
        >
          <Search size={15} />
          Search Icons
        </button>

        <button
          type="button"
          className={mode === "upload" ? "active" : ""}
          disabled={locked}
          onClick={() => changeMode("upload")}
        >
          <Upload size={15} />
          Upload
        </button>

        <button
          type="button"
          className={mode === "url" ? "active" : ""}
          disabled={locked}
          onClick={() => changeMode("url")}
        >
          <Link size={15} />
          Icon URL
        </button>
      </div>

      {error && (
        <div className="pm-error" role="alert">
          {error}
        </div>
      )}

      {mode === "search" && (
        <>
          <input
            type="search"
            placeholder="Search Docker, AWS, Flutter..."
            value={searchQuery}
            disabled={locked}
            onChange={(event) =>
              setQuery(event.target.value)
            }
          />

          {searchQuery.trim().length < 2 ? (
            <div className="sip-hint">
              Enter a technology name to find icons.
            </div>
          ) : loading ? (
            <div className="sip-hint">
              Searching icons...
            </div>
          ) : results.length === 0 ? (
            <div className="sip-hint">
              No icons found. Try another name.
            </div>
          ) : (
            <div className="sip-results">
              {results.map((iconName) => (
                <button
                  type="button"
                  key={iconName}
                  title={iconName}
                  aria-label={iconName}
                  aria-pressed={
                    value.iconSource === "iconify" &&
                    value.iconifyName === iconName
                  }
                  disabled={locked}
                  className={
                    value.iconSource === "iconify" &&
                    value.iconifyName === iconName
                      ? "sip-option selected"
                      : "sip-option"
                  }
                  onClick={() =>
                    selectIcon(iconName)
                  }
                >
                  <Icon
                    icon={iconName}
                    width={32}
                    height={32}
                  />

                  <span>
                    {iconName.split(":")[1]}
                  </span>

                  {value.iconSource === "iconify" &&
                    value.iconifyName === iconName && (
                      <Check
                        size={13}
                        className="sip-selected-check"
                      />
                    )}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {mode === "upload" && (
        <label className="sip-upload">
          <Upload size={28} />

          <strong>
            {uploading
              ? "Uploading icon..."
              : "Upload Custom Icon"}
          </strong>

          <small>
            PNG, WebP or JPG — Max 2 MB
          </small>

          <input
            type="file"
            accept="image/png,image/webp,image/jpeg"
            disabled={locked}
            onChange={handleUpload}
          />
        </label>
      )}

      {mode === "url" && (
        <label>
          Image URL

          <input
            type="url"
            placeholder="https://example.com/icon.png"
            value={value.iconUrl || ""}
            disabled={locked}
            onChange={(event) =>
              onChange({
                iconSource: "custom",
                iconUrl: event.target.value,
                iconifyName: "",
              })
            }
          />

          <small className="sip-hint">
            Use a direct HTTPS image link.
          </small>
        </label>
      )}

      <div className="sip-preview">
        {value.iconSource === "iconify" &&
        value.iconifyName ? (
          <Icon
            icon={value.iconifyName}
            width={48}
            height={48}
          />
        ) : value.iconSource === "custom" &&
          normalizeIconUrl(value.iconUrl) ? (
          <img
            src={normalizeIconUrl(value.iconUrl)}
            alt=""
            referrerPolicy="no-referrer"
          />
        ) : (
          <Code2 size={48} color="#60a5fa" />
        )}

        <strong>{name || "Skill Preview"}</strong>

        <small>Live Icon Preview</small>
      </div>
    </div>
  );
}