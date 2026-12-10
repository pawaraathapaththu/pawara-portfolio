import { supabase } from "./supabase";
import { personalInfo } from "../data/portfolioData";

export const DEFAULT_CONTACT = {
  email: "pawaramadushanka@gmail.com",
  phone: "+94761235737",
  whatsapp: "+94761235737",
  location: "Kurunegala, Sri Lanka",

  github_url: personalInfo.social.github || "",
  linkedin_url: personalInfo.social.linkedin || "",
  facebook_url: personalInfo.social.facebook || "",
  instagram_url: personalInfo.social.instagram || "",
  hackerrank_url: personalInfo.social.hackerrank || "",

  show_email: true,
  show_phone: true,
  show_whatsapp: true,
  show_location: true,

  show_github: true,
  show_linkedin: false,
  show_facebook: true,
  show_instagram: true,
  show_hackerrank: true,

  cv_url: "",
  cv_file_name: "Pawara_Athapaththu_CV.pdf",
  show_cv: false,
};

export const CONTACT_FIELDS = [
  {
    key: "email",
    label: "Email Address",
    type: "email",
    visibility: "show_email",
  },
  {
    key: "phone",
    label: "Phone Number",
    type: "tel",
    visibility: "show_phone",
  },
  {
    key: "whatsapp",
    label: "WhatsApp Number",
    type: "tel",
    visibility: "show_whatsapp",
  },
  {
    key: "location",
    label: "Location",
    type: "text",
    visibility: "show_location",
  },
];

export const SOCIAL_FIELDS = [
  {
    key: "github_url",
    label: "GitHub",
    visibility: "show_github",
  },
  {
    key: "linkedin_url",
    label: "LinkedIn",
    visibility: "show_linkedin",
  },
  {
    key: "facebook_url",
    label: "Facebook",
    visibility: "show_facebook",
  },
  {
    key: "instagram_url",
    label: "Instagram",
    visibility: "show_instagram",
  },
  {
    key: "hackerrank_url",
    label: "HackerRank",
    visibility: "show_hackerrank",
  },
];

function cleanText(value, max = 250) {
  return String(value ?? "").trim().slice(0, max);
}

function safeUrl(value) {
  const text = cleanText(value, 2000);

  if (!text) return "";

  try {
    const url = new URL(text);

    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password
    ) {
      return "";
    }

    return url.href;
  } catch {
    return "";
  }
}

export function normalizePhone(value) {
  let phone = cleanText(value, 40)
    .replace(/[\s().-]/g, "");

  if (phone.startsWith("00")) {
    phone = "+" + phone.slice(2);
  }

  if (/^0\d{9}$/.test(phone)) {
    phone = "+94" + phone.slice(1);
  }

  if (/^94\d{9}$/.test(phone)) {
    phone = "+" + phone;
  }

  return /^\+[1-9]\d{7,14}$/.test(phone)
    ? phone
    : "";
}

export function formatPhone(value) {
  const phone = normalizePhone(value);

  if (/^\+94\d{9}$/.test(phone)) {
    return phone.replace(
      /^(\+94)(\d{2})(\d{3})(\d{4})$/,
      "$1 $2 $3 $4"
    );
  }

  return phone;
}

export function getWhatsAppUrl(value) {
  const phone = normalizePhone(value);

  return phone
    ? `https://wa.me/${phone.replace(/\D/g, "")}`
    : "";
}

function normalizeSettings(settings = {}) {
  const data = {
    ...DEFAULT_CONTACT,
    ...settings,
  };

  const email = cleanText(data.email, 254);

  const result = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ? email
      : "",

    phone: normalizePhone(data.phone),
    whatsapp: normalizePhone(data.whatsapp),
    location: cleanText(data.location, 150),

    cv_url: safeUrl(data.cv_url),

    cv_file_name:
      cleanText(data.cv_file_name, 150)
        .replace(/[\\/:*?"<>|]/g, "_") ||
      DEFAULT_CONTACT.cv_file_name,

    show_cv: data.show_cv === true,
  };

  for (const field of CONTACT_FIELDS) {
    result[field.visibility] =
      data[field.visibility] === true;
  }

  for (const field of SOCIAL_FIELDS) {
    result[field.key] = safeUrl(data[field.key]);

    result[field.visibility] =
      data[field.visibility] === true;
  }

  return result;
}

function validateSettings(settings) {
  const normalized = normalizeSettings(settings);

  if (settings.email?.trim() && !normalized.email) {
    throw new Error("Please enter a valid email address.");
  }

  if (settings.phone?.trim() && !normalized.phone) {
    throw new Error(
      "Please enter a valid phone number."
    );
  }

  if (
    settings.whatsapp?.trim() &&
    !normalized.whatsapp
  ) {
    throw new Error(
      "Please enter a valid WhatsApp number."
    );
  }

  for (const field of SOCIAL_FIELDS) {
    if (
      settings[field.key]?.trim() &&
      !normalized[field.key]
    ) {
      throw new Error(
        `Please enter a valid HTTPS URL for ${field.label}.`
      );
    }
  }

  if (settings.cv_url?.trim() && !normalized.cv_url) {
    throw new Error("Invalid CV URL.");
  }

  if (normalized.show_cv && !normalized.cv_url) {
    throw new Error(
      "Upload a CV before enabling the download button."
    );
  }

  return normalized;
}

export async function getContactSettings() {
  const { data, error } = await supabase
    .from("contact_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (error) throw error;

  return {
    ...normalizeSettings(data),
    updated_at: data.updated_at,
  };
}

export async function saveContactSettings(settings) {
  const payload = validateSettings(settings);

  if (!settings.updated_at) {
    throw new Error(
      "Refresh the settings before saving."
    );
  }

  const { data, error } = await supabase
    .from("contact_settings")
    .update({
      ...payload,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .eq("updated_at", settings.updated_at)
    .select()
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error(
      "Settings have changed. Refresh and try again."
    );
  }

  return {
    ...normalizeSettings(data),
    updated_at: data.updated_at,
  };
}

export function getVisibleContact(settings) {
  const data = normalizeSettings(settings);

  return {
    email: data.show_email ? data.email : "",

    phone: data.show_phone ? data.phone : "",

    whatsapp: data.show_whatsapp
      ? data.whatsapp
      : "",

    location: data.show_location
      ? data.location
      : "",

    social: {
      github: data.show_github
        ? data.github_url
        : "",

      linkedin: data.show_linkedin
        ? data.linkedin_url
        : "",

      facebook: data.show_facebook
        ? data.facebook_url
        : "",

      instagram: data.show_instagram
        ? data.instagram_url
        : "",

      hackerrank: data.show_hackerrank
        ? data.hackerrank_url
        : "",

      email: data.show_email
        ? data.email
        : "",
    },

    cvUrl: data.show_cv ? data.cv_url : "",
    cvFileName: data.cv_file_name,
  };
}

export async function uploadCV(file) {
  if (!file || file.type !== "application/pdf") {
    throw new Error("Please select a PDF document.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("CV must be smaller than 5 MB.");
  }

  const header = await file.slice(0, 5).text();

  if (header !== "%PDF-") {
    throw new Error("Invalid PDF document.");
  }

  const path = `cv/${crypto.randomUUID()}.pdf`;

  const { error } = await supabase.storage
    .from("portfolio-assets")
    .upload(path, file, {
      contentType: "application/pdf",
      cacheControl: "3600",
      upsert: false,
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from("portfolio-assets")
    .getPublicUrl(path);

  return {
    url: data.publicUrl,
    fileName: cleanText(file.name, 150),
  };
}