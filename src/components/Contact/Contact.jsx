
import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Mail,
  MapPin,
  Phone,
  Send,
  AlertCircle,
  Copy,
  Check,
} from "lucide-react";
import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa";
import emailjs from "@emailjs/browser";
import { usePublicContact } from "../../lib/usePublicContact";
import { formatPhone, getWhatsAppUrl } from "../../lib/contactService";
import "./Contact.css";

const initialForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

function validateForm(values) {
  const errors = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = "Please enter your full name (at least 2 characters).";
  }

  if (!values.email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.subject.trim() || values.subject.trim().length < 3) {
    errors.subject = "Please enter a subject (at least 3 characters).";
  }

  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = "Please enter a message (at least 10 characters).";
  }

  return errors;
}

function AnimatedCheckIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <motion.circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="2"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      />
      <motion.path
        d="M8 12.5L10.8 15.2L16.2 9.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.32, delay: 0.18, ease: "easeOut" }}
      />
    </svg>
  );
}

function Contact() {
  const contact = usePublicContact();
  const prefersReducedMotion = useReducedMotion();

  const [formValues, setFormValues] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitState, setSubmitState] = useState({
    status: "idle",
    message: "",
  });
  const [copiedToast, setCopiedToast] = useState(false);

  const contactEmail = contact.email;
  const hasEmail = Boolean(contactEmail);

  useEffect(() => {
    if (!copiedToast) return undefined;

    const timer = setTimeout(() => setCopiedToast(false), 2400);
    return () => clearTimeout(timer);
  }, [copiedToast]);

  const handleCopyEmail = async () => {
    if (!hasEmail) return;

    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopiedToast(true);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }

    if (submitState.status !== "idle") {
      setSubmitState({
        status: "idle",
        message: "",
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm(formValues);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitState({
        status: "error",
        message: "Please fix the highlighted fields before submitting.",
      });
      return;
    }

    try {
      setSubmitState({
        status: "submitting",
        message: "",
      });

      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          name: formValues.name.trim(),
          email: formValues.email.trim(),
          title: formValues.subject.trim(),
          message: formValues.message.trim(),
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );

      setFormValues(initialForm);
      setErrors({});

      setSubmitState({
        status: "success",
        message: "Thank you for reaching out! Your message has been sent.",
      });
    } catch (error) {
      console.error("EmailJS error:", error);

      setSubmitState({
        status: "error",
        message: "Unable to send message right now. Please try again later.",
      });
    }
  };

  return (
    <section className="section contact-section" id="contact">
      <div className="contact-bg-glow" aria-hidden="true" />

      <div className="container">
        <motion.div
          className="section-header"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
        >
          <span className="section-eyebrow">Contact</span>

          <h2 className="section-title section-title-decorated">
            <span>Let&apos;s build something together.</span>
            <motion.span
              className="section-title-underline"
              initial={prefersReducedMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{
                duration: 0.6,
                delay: 0.15,
                ease: [0.22, 1, 0.36, 1],
              }}
              aria-hidden="true"
            />
          </h2>

          <p className="section-subtitle">
            Have a project in mind, a question, or an opportunity to
            collaborate? I&apos;d love to hear from you. Let&apos;s connect and
            build something meaningful together.
          </p>
        </motion.div>

        <div className="contact-grid">
          <motion.div
            className="contact-info-column"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
          >
            <div className="contact-intro">
              <h3>Get in touch</h3>
              <p>
                Feel free to reach out for collaborations and career
                opportunities.
              </p>
            </div>

            {hasEmail && (
              <div className="glass-card contact-card">
                <div className="contact-card-icon" aria-hidden="true">
                  <Mail size={20} />
                </div>

                <div className="contact-card-content">
                  <h3 className="contact-card-title">Email</h3>

                  <div className="contact-email-row">
                    <a
                      href={`mailto:${contactEmail}`}
                      className="contact-card-link"
                    >
                      {contactEmail}
                    </a>

                    <button
                      type="button"
                      className="copy-email-btn"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      title="Click to copy email"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {copiedToast ? (
                          <motion.span
                            key="copied"
                            className="copy-btn-inner"
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            transition={{ duration: 0.15 }}
                          >
                            <Check size={14} aria-hidden="true" />
                            <span>Copied</span>
                          </motion.span>
                        ) : (
                          <motion.span
                            key="copy"
                            className="copy-btn-inner"
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            transition={{ duration: 0.15 }}
                          >
                            <Copy size={14} aria-hidden="true" />
                            <span>Copy</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {contact.location && (
              <div className="glass-card contact-card">
                <div className="contact-card-icon" aria-hidden="true">
                  <MapPin size={20} />
                </div>

                <div className="contact-card-content">
                  <h3 className="contact-card-title">Location</h3>
                  <p className="contact-card-text">{contact.location}</p>
                </div>
              </div>
            )}

            {contact.phone && (
              <div className="glass-card contact-card">
                <div className="contact-card-icon">
                  <Phone size={20} />
                </div>

                <div className="contact-card-content">
                  <h3 className="contact-card-title">Phone Number</h3>
                  <a
                    className="contact-card-link"
                    href={`tel:${contact.phone}`}
                  >
                    {formatPhone(contact.phone)}
                  </a>
                </div>
              </div>
            )}

            {contact.whatsapp && (
              <div className="glass-card contact-card">
                <div className="contact-card-icon contact-whatsapp">
                  <FaWhatsapp size={22} />
                </div>

                <div className="contact-card-content">
                  <h3 className="contact-card-title">WhatsApp</h3>
                  <a
                    className="contact-card-link"
                    href={getWhatsAppUrl(contact.whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {formatPhone(contact.whatsapp)}
                  </a>
                </div>
              </div>
            )}

            {(contact.social.facebook || contact.social.instagram) && (
              <div className="glass-card contact-socials-card">
                <span className="contact-socials-label">Find me online</span>

                <div className="contact-socials-row">
                  {contact.social.facebook?.trim() && (
                    <a
                      href={contact.social.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-social-icon-btn contact-facebook"
                    >
                      <FaFacebookF size={20} aria-hidden="true" />
                      <span className="contact-social-name">Facebook</span>
                      <span
                        className="contact-social-arrow"
                        aria-hidden="true"
                      >
                        &#8599;
                      </span>
                    </a>
                  )}

                  {contact.social.instagram?.trim() && (
                    <a
                      href={contact.social.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-social-icon-btn contact-instagram"
                    >
                      <FaInstagram size={20} aria-hidden="true" />
                      <span className="contact-social-name">Instagram</span>
                      <span
                        className="contact-social-arrow"
                        aria-hidden="true"
                      >
                        &#8599;
                      </span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </motion.div>

          <motion.form
            className="glass-card contact-form"
            onSubmit={handleSubmit}
            noValidate
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.08 }}
          >
            <div>
              <h3 className="contact-form-heading">Send me a message</h3>
              <p className="contact-form-intro">
                Let&apos;s start a conversation.
              </p>
            </div>

            <div className="form-row">
              <div className="form-group">
                <div className="floating-field">
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    placeholder=" "
                    value={formValues.name}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={
                      errors.name ? "error-name" : undefined
                    }
                  />
                  <label htmlFor="contact-name">Full Name</label>
                </div>

                {errors.name && (
                  <span
                    id="error-name"
                    className="field-error"
                    role="alert"
                  >
                    {errors.name}
                  </span>
                )}
              </div>

              <div className="form-group">
                <div className="floating-field">
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    placeholder=" "
                    value={formValues.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? "error-email" : undefined
                    }
                  />
                  <label htmlFor="contact-email">Email Address</label>
                </div>

                {errors.email && (
                  <span
                    id="error-email"
                    className="field-error"
                    role="alert"
                  >
                    {errors.email}
                  </span>
                )}
              </div>
            </div>

            <div className="form-group">
              <div className="floating-field">
                <input
                  id="contact-subject"
                  type="text"
                  name="subject"
                  placeholder=" "
                  value={formValues.subject}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={
                    errors.subject ? "error-subject" : undefined
                  }
                />
                <label htmlFor="contact-subject">Subject</label>
              </div>

              {errors.subject && (
                <span
                  id="error-subject"
                  className="field-error"
                  role="alert"
                >
                  {errors.subject}
                </span>
              )}
            </div>

            <div className="form-group">
              <div className="floating-field">
                <textarea
                  id="contact-message"
                  name="message"
                  rows="5"
                  placeholder=" "
                  value={formValues.message}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message ? "error-message" : undefined
                  }
                />
                <label htmlFor="contact-message">Message</label>
              </div>

              {errors.message && (
                <span
                  id="error-message"
                  className="field-error"
                  role="alert"
                >
                  {errors.message}
                </span>
              )}
            </div>

            {submitState.status !== "idle" && submitState.message && (
              <div
                className={`form-status form-status-${submitState.status}`}
                role="status"
                aria-live="polite"
              >
                {submitState.status === "error" && (
                  <AlertCircle size={18} aria-hidden="true" />
                )}

                {submitState.status === "success" && <AnimatedCheckIcon />}

                <span>{submitState.message}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-submit"
              disabled={submitState.status === "submitting"}
            >
              <Send size={17} aria-hidden="true" />
              <span>
                {submitState.status === "submitting"
                  ? "Sending..."
                  : "Send Message"}
              </span>
            </button>
          </motion.form>
        </div>
      </div>

      <AnimatePresence>
        {copiedToast && (
          <motion.div
            className="copy-toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22 }}
          >
            <Check size={16} aria-hidden="true" />
            <span>Email copied</span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default Contact;
