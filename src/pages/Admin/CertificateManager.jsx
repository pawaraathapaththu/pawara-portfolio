import { useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Star,
  X,
  Upload,
  Save,
  FileText,
  ExternalLink,
  Award,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import { importCertificatePdf } from "../../lib/certificateImport";
import "./ProjectManager.css";
import "./CertificateManager.css";

const emptyForm = {
  title: "",
  issuer: "",
  description: "",
  category: "",
  issue_date: "",
  credential_id: "",
  verification_url: "",
  image_url: "",
  pdf_url: "",
  pdf_file_name: "",
  featured: false,
  published: false,
  sort_order: 0,
};

export default function CertificateManager({
  certificates,
  onRefresh,
}) {
  const [search, setSearch] = useState("");
  const [smartFiles, setSmartFiles] = useState(null);
  const [smartMessage, setSmartMessage] = useState("");
  const [smartPreview, setSmartPreview] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const filteredCertificates = certificates.filter((item) =>
    `${item.title} ${item.issuer} ${item.category || ""}`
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
    setSmartFiles(null);
    setSmartMessage("");
    setSmartPreview("");

    setEditing(null);

    setForm({
      ...emptyForm,
      sort_order:
        Math.max(
          0,
          ...certificates.map((item) => item.sort_order || 0)
        ) + 1,
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  const openEdit = (item) => {
    setSmartFiles(null);
    setSmartMessage("");
    setSmartPreview("");

    setEditing(item.id);

    setForm({
      title: item.title || "",
      issuer: item.issuer || "",
      description: item.description || "",
      category: item.category || "",
      issue_date: item.issue_date || "",
      credential_id: item.credential_id || "",
      verification_url: item.verification_url || "",
      image_url: item.image_url || "",
      pdf_url: item.pdf_url || "",
      pdf_file_name: item.pdf_file_name || "",
      featured: Boolean(item.featured),
      published: Boolean(item.published),
      sort_order: item.sort_order || 0,
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  const handleSmartImport = async (event) => {
    const file = event.target.files?.[0];

    if (!file || busy) return;

    setBusy(true);
    setError("");
    setSmartMessage("");

    try {
      const result = await importCertificatePdf(file);

      const duplicate = findDuplicateCertificate(
        result,
        certificates
      );

      if (duplicate) {
        setSmartFiles(null);
        setSmartPreview("");
        setSmartMessage("");

        setError(
          'Duplicate certificate detected: "' +
          duplicate.title +
          '". Please edit the existing certificate instead.'
        );

        return;
      }

      const preview = await new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);

        reader.onerror = () =>
          reject(new Error("Unable to load preview."));

        reader.readAsDataURL(result.previewFile);
      });

      setSmartFiles({
        pdf: new File(
          [file],
          file.name,
          { type: "application/pdf" }
        ),
        image: result.previewFile,
      });

      setSmartPreview(preview);

      setForm((prev) => ({
        ...prev,
        title: result.title || "",
        issuer: result.issuer || "",
        description: result.description || "",
        category: result.category || "",
        issue_date: result.issue_date || "",
        credential_id: result.credential_id || "",
        verification_url: result.verification_url || "",
        pdf_file_name: file.name,
        image_url: "",
        pdf_url: "",
        published: false,
      }));

      setSmartMessage(
        result.hasExtractedText
          ? "PDF imported. Review the details before saving."
          : "Preview generated. Please enter certificate details manually."
      );
    } catch (err) {
      setError(
        err.message || "Unable to import PDF."
      );
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  };

  const uploadSmartAsset = async (file, extension) => {
    if (file.size > 10 * 1024 * 1024) {
      throw new Error("Maximum file size is 10 MB.");
    }

    const path =
      `certificates/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("portfolio-assets")
      .upload(path, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from("portfolio-assets")
      .getPublicUrl(path);

    return {
      path,
      url: data.publicUrl,
    };
  };

  const uploadFile = async (event, type) => {
    const file = event.target.files?.[0];

    if (!file || busy) return;

    const allowedTypes =
      type === "pdf"
        ? ["application/pdf"]
        : ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError(
        type === "pdf"
          ? "Only PDF files are allowed."
          : "Only JPG, PNG and WebP images are allowed."
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Maximum file size is 10 MB.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const extension = {
        "application/pdf": "pdf",
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
      }[file.type];

      const path =
        `certificates/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("portfolio-assets")
        .upload(path, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("portfolio-assets")
        .getPublicUrl(path);

      if (type === "pdf") {
        setSmartFiles((prev) =>
          prev ? { ...prev, pdf: null } : null
        );
        setForm((prev) => ({
          ...prev,
          pdf_url: data.publicUrl,
          pdf_file_name: file.name,
        }));
      } else {
        setSmartFiles((prev) =>
          prev ? { ...prev, image: null } : null
        );

        setSmartPreview("");

        updateField("image_url", data.publicUrl);
      }
    } catch (err) {
      setError(err.message || "Upload failed.");
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  };

  const validateUrl = (value, allowLocal = false) => {
    if (!value) return true;

    if (
      allowLocal &&
      value.startsWith("/") &&
      !value.startsWith("//") &&
      !value.includes("\\")
    ) {
      return true;
    }

    try {
      const url = new URL(value);
      return ["https:", "http:"].includes(url.protocol);
    } catch {
      return false;
    }
  };

  const normalizeCertificateText = (value) =>
    String(value || "")
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();

  const normalizeVerificationUrl = (value) => {
    if (!value) return "";

    try {
      const url = new URL(value.trim());

      return (
        url.hostname.toLowerCase().replace(/^www\./, "") +
        url.pathname.replace(/\/+$/, "")
      );
    } catch {
      return "";
    }
  };

  const findDuplicateCertificate = (candidate, records) => {
    const title = normalizeCertificateText(candidate.title);
    const issuer = normalizeCertificateText(candidate.issuer);
    const credentialId = normalizeCertificateText(
      candidate.credential_id
    );

    const verificationUrl = normalizeVerificationUrl(
      candidate.verification_url
    );

    return records.find((item) => {
      if (item.id === editing) return false;

      const sameIssuer =
        issuer === normalizeCertificateText(item.issuer);

      const sameTitle =
        title === normalizeCertificateText(item.title);

      const existingId = normalizeCertificateText(
        item.credential_id
      );

      const existingUrl = normalizeVerificationUrl(
        item.verification_url
      );

      if (
        sameIssuer &&
        credentialId &&
        existingId &&
        credentialId === existingId
      ) {
        return true;
      }

      if (
        verificationUrl &&
        existingUrl &&
        verificationUrl === existingUrl &&
        /\/certificates\/[^/]+$/i.test(verificationUrl)
      ) {
        return true;
      }

      if (
        sameIssuer &&
        sameTitle &&
        candidate.issue_date &&
        item.issue_date &&
        candidate.issue_date === item.issue_date
      ) {
        return true;
      }

      return false;
    });
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (busy) return;

    if (!form.title.trim() || !form.issuer.trim()) {
      setError("Certificate title and issuer are required.");
      return;
    }

    if (
      !validateUrl(form.verification_url.trim()) ||
      !validateUrl(form.image_url.trim(), true) ||
      !validateUrl(form.pdf_url.trim(), true)
    ) {
      setError("Please enter valid URLs.");
      return;
    }

    setBusy(true);
    setError("");

    const uploadedPaths = [];
    let recordSaved = false;
    let recordWriteStarted = false;

    try {
      const {
        data: existingCertificates,
        error: duplicateCheckError,
      } = await supabase
        .from("certificates")
        .select(
          "id,title,issuer,credential_id,verification_url,issue_date"
        );

      if (duplicateCheckError) {
        throw duplicateCheckError;
      }

      const duplicate = findDuplicateCertificate(
        form,
        existingCertificates || []
      );

      if (duplicate) {
        throw new Error(
          'Duplicate certificate detected: "' +
          duplicate.title +
          '". Please edit the existing certificate instead.'
        );
      }

      let pdfUrl = form.pdf_url.trim();
      let imageUrl = form.image_url.trim();

      if (smartFiles?.pdf && !pdfUrl) {
        const uploaded = await uploadSmartAsset(
          smartFiles.pdf,
          "pdf"
        );

        uploadedPaths.push(uploaded.path);
        pdfUrl = uploaded.url;
      }

      if (smartFiles?.image && !imageUrl) {
        const uploaded = await uploadSmartAsset(
          smartFiles.image,
          "png"
        );

        uploadedPaths.push(uploaded.path);
        imageUrl = uploaded.url;
      }

      const payload = {
        title: form.title.trim(),
        issuer: form.issuer.trim(),
        description: form.description.trim() || null,
        category: form.category.trim() || null,
        issue_date: form.issue_date || null,
        credential_id: form.credential_id.trim() || null,
        verification_url:
          form.verification_url.trim() || null,
        image_url: imageUrl || null,
        pdf_url: pdfUrl || null,
        pdf_file_name: form.pdf_file_name.trim() || null,
        featured: form.featured,
        published: form.published,
        sort_order: Number(form.sort_order),
      };

      let result;
      recordWriteStarted = true;

      if (editing) {
        result = await supabase
          .from("certificates")
          .update(payload)
          .eq("id", editing)
          .select("id")
          .single();
      } else {
        const baseSlug =
          form.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "") || "certificate";

        result = await supabase
          .from("certificates")
          .insert({
            ...payload,
            slug: `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`,
          })
          .select("id")
          .single();
      }

      if (result.error) throw result.error;

      recordSaved = true;

      setSmartFiles(null);
      setSmartPreview("");
      setSmartMessage("");

      setMessage(
        editing
          ? "Certificate updated successfully."
          : "Certificate added successfully."
      );

      setShowForm(false);
      setEditing(null);
      onRefresh();
    } catch (err) {
      let errorMessage =
        err.message || "Unable to save certificate.";

      if (
        !recordSaved &&
        !recordWriteStarted &&
        uploadedPaths.length
      ) {
        try {
          const { error: cleanupError } =
            await supabase.storage
              .from("portfolio-assets")
              .remove(uploadedPaths);

          if (cleanupError) {
            errorMessage +=
              " Some uploaded files may require manual cleanup.";
          }
        } catch {
          errorMessage +=
            " Some uploaded files may require manual cleanup.";
        }
      } else if (
        !recordSaved &&
        recordWriteStarted &&
        uploadedPaths.length
      ) {
        errorMessage +=
          " Check the certificate list and storage before retrying.";
      }

      setError(errorMessage);
    } finally {
      setBusy(false);
    }
  };

  const updateCertificate = async (item, changes) => {
    if (busy) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const { error: updateError } = await supabase
        .from("certificates")
        .update(changes)
        .eq("id", item.id)
        .select("id")
        .single();

      if (updateError) throw updateError;

      setMessage("Certificate updated successfully.");
      onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (item) => {
    if (busy) return;

    const confirmed = window.confirm(
      `Delete "${item.title}" permanently?`
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const { error: deleteError } = await supabase
        .from("certificates")
        .delete()
        .eq("id", item.id)
        .select("id")
        .single();

      if (deleteError) throw deleteError;

      setMessage("Certificate deleted successfully.");
      onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pm-page cm-page">
      <div className="pm-heading">
        <div>
          <h1>Manage Certificates</h1>
          <p>Add, edit and organize your certifications.</p>
        </div>

        <button
          className="pm-primary"
          onClick={openAdd}
          disabled={busy}
        >
          <Plus size={18} />
          Add Certificate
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
          placeholder="Search certificates..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="cm-list">
        {filteredCertificates.length === 0 && (
          <div className="pm-empty">
            No certificates found.
          </div>
        )}

        {filteredCertificates.map((item) => (
          <article className="cm-card" key={item.id}>
            <div className="cm-cover">
              {item.image_url ? (
                <img
                  src={item.image_url}
                  alt={item.title}
                  loading="lazy"
                />
              ) : (
                <Award size={45} />
              )}
            </div>

            <div className="pm-card-body">
              <h3>{item.title}</h3>
              <p>{item.issuer}</p>

              {item.issue_date && (
                <p className="cm-date">
                  Issued: {item.issue_date}
                </p>
              )}

              <div className="pm-status">
                <span
                  className={
                    item.published
                      ? "pm-published"
                      : "pm-draft"
                  }
                >
                  {item.published ? "Published" : "Draft"}
                </span>

                {item.featured && (
                  <span className="pm-featured">
                    Featured
                  </span>
                )}
              </div>

              <div className="cm-links">
                {item.pdf_url &&
                  validateUrl(item.pdf_url, true) && (
                    <a
                      href={item.pdf_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <FileText size={15} />
                      View PDF
                    </a>
                  )}

                {item.verification_url &&
                  validateUrl(item.verification_url) && (
                    <a
                      href={item.verification_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ExternalLink size={15} />
                      Verify
                    </a>
                  )}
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
                  disabled={busy}
                  onClick={() =>
                    updateCertificate(item, {
                      published: !item.published,
                    })
                  }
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
                  disabled={busy}
                  onClick={() =>
                    updateCertificate(item, {
                      featured: !item.featured,
                    })
                  }
                >
                  <Star size={15} />

                  {item.featured
                    ? "Unfeature"
                    : "Feature"}
                </button>

                <button
                  className="pm-delete"
                  disabled={busy}
                  onClick={() => handleDelete(item)}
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
            className="pm-modal cm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cm-modal-title"
          >
            <div className="pm-modal-header">
              <h2 id="cm-modal-title">
                {editing
                  ? "Edit Certificate"
                  : "Add Certificate"}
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
                <div className="pm-github-import">
                  <div className="pm-github-heading">
                    <FileText size={24} />

                    <div>
                      <h3>Smart Certificate Upload</h3>

                      <p>
                        Automatically extract certificate details
                        and generate a preview from your PDF.
                      </p>
                    </div>
                  </div>

                  <label className="pm-upload">
                    <Upload size={20} />

                    {busy
                      ? "Please wait..."
                      : "Choose PDF Certificate"}

                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      disabled={busy}
                      onChange={handleSmartImport}
                    />
                  </label>

                  {smartMessage && (
                    <div
                      className="pm-github-success"
                      role="status"
                    >
                      {smartMessage}
                    </div>
                  )}

                  {smartFiles?.pdf && (
                    <div className="cm-pdf-preview">
                      <FileText size={23} />

                      <span>
                        {smartFiles.pdf.name}
                        {" - Ready to save"}
                      </span>
                    </div>
                  )}

                  <small>
                    Maximum 10 MB. Review all extracted details.
                    Saved files will be publicly accessible,
                    even when the certificate is a draft.
                  </small>
                </div>
              )}

              <label>
                Certificate Title *
                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    updateField("title", e.target.value)
                  }
                />
              </label>

              <label>
                Issuing Organization *
                <input
                  required
                  placeholder="HackerRank, University of Moratuwa"
                  value={form.issuer}
                  onChange={(e) =>
                    updateField("issuer", e.target.value)
                  }
                />
              </label>

              <label>
                Description
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    updateField("description", e.target.value)
                  }
                />
              </label>

              <div className="pm-form-grid">
                <label>
                  Category
                  <input
                    placeholder="Programming, Database"
                    value={form.category}
                    onChange={(e) =>
                      updateField("category", e.target.value)
                    }
                  />
                </label>

                <label>
                  Issue Date
                  <input
                    type="date"
                    value={form.issue_date}
                    onChange={(e) =>
                      updateField("issue_date", e.target.value)
                    }
                  />
                </label>
              </div>

              <label>
                Credential ID
                <input
                  value={form.credential_id}
                  onChange={(e) =>
                    updateField("credential_id", e.target.value)
                  }
                />
              </label>

              <label>
                Verification URL
                <input
                  type="url"
                  placeholder="https://..."
                  value={form.verification_url}
                  onChange={(e) =>
                    updateField(
                      "verification_url",
                      e.target.value
                    )
                  }
                />
              </label>

              <label>
                Certificate Image URL
                <input
                  value={form.image_url}
                  onChange={(e) =>
                    updateField("image_url", e.target.value)
                  }
                />
              </label>

              {(form.image_url || smartPreview) && (
                <img
                  className="cm-preview"
                  src={form.image_url || smartPreview}
                  alt="Certificate preview"
                />
              )}

              <label className="pm-upload">
                <Upload size={20} />
                Upload Certificate Image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={busy}
                  onChange={(e) => uploadFile(e, "image")}
                />
              </label>

              <label>
                PDF URL
                <input
                  value={form.pdf_url}
                  onChange={(e) =>
                    updateField("pdf_url", e.target.value)
                  }
                />
              </label>

              <label>
                PDF File Name
                <input
                  placeholder="certificate.pdf"
                  value={form.pdf_file_name}
                  onChange={(e) =>
                    updateField("pdf_file_name", e.target.value)
                  }
                />
              </label>

              {form.pdf_url &&
                validateUrl(form.pdf_url, true) && (
                  <a
                    className="cm-pdf-preview"
                    href={form.pdf_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <FileText size={23} />

                    <span>
                      {form.pdf_file_name || "View Certificate PDF"}
                    </span>

                    <ExternalLink size={16} />
                  </a>
                )}

              <label className="pm-upload">
                <Upload size={20} />
                Upload Certificate PDF
                <input
                  type="file"
                  accept="application/pdf"
                  disabled={busy}
                  onChange={(e) => uploadFile(e, "pdf")}
                />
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
                    updateField("sort_order", e.target.value)
                  }
                />
              </label>

              <div className="pm-checkboxes">
                <label>
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      updateField("featured", e.target.checked)
                    }
                  />
                  Featured Certificate
                </label>

                <label>
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) =>
                      updateField("published", e.target.checked)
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
                    : "Save Certificate"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}