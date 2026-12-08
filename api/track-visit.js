import { createClient } from "@supabase/supabase-js";
import process from "node:process";

function cleanText(value, maxLength = 100) {
  if (typeof value !== "string") return null;
  return value.trim().slice(0, maxLength) || null;
}

function decodeLocation(value) {
  if (typeof value !== "string") return null;

  try {
    return cleanText(decodeURIComponent(value));
  } catch {
    return cleanText(value);
  }
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");

    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  try {
    const origin = req.headers.origin;
    const host = req.headers.host;

    if (!origin || origin !== `https://${host}`) {
      return res.status(403).json({
        error: "Forbidden",
      });
    }

    const userAgent = req.headers["user-agent"] || "";

    if (
      !userAgent ||
      /bot|crawler|spider|headless|preview/i.test(userAgent)
    ) {
      return res.status(200).json({
        success: true,
        skipped: true,
      });
    }

    if (
      req.headers.dnt === "1" ||
      req.headers["sec-gpc"] === "1"
    ) {
      return res.status(200).json({
        success: true,
        skipped: true,
      });
    }

    const body = req.body;

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return res.status(400).json({
        error: "Invalid request",
      });
    }

    if (JSON.stringify(body).length > 2048) {
      return res.status(413).json({
        error: "Request too large",
      });
    }

    const allowedTypes = [
      "Mobile",
      "Desktop",
      "Tablet",
      "Unknown",
    ];

    const deviceType = allowedTypes.includes(body.device_type)
      ? body.device_type
      : "Unknown";

    const countryHeader =
      req.headers["x-vercel-ip-country"];

    const country =
      typeof countryHeader === "string" &&
      /^[A-Z]{2}$/.test(countryHeader)
        ? countryHeader
        : null;

    const city = decodeLocation(
      req.headers["x-vercel-ip-city"]
    );

    const region = decodeLocation(
      req.headers["x-vercel-ip-country-region"]
    );

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return res.status(503).json({
        error: "Tracking unavailable",
      });
    }

    const supabase = createClient(
      supabaseUrl,
      supabaseKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    const { data, error } = await supabase.rpc(
      "record_visitor",
      {
        p_device_type: deviceType,
        p_device_brand: null,
        p_device_model: null,
        p_operating_system: cleanText(body.operating_system),
        p_browser: cleanText(body.browser),
        p_country: country,
        p_city: city,
        p_region: region,
      }
    );

    if (error) {
      return res.status(500).json({
        error: "Unable to record visit",
      });
    }

    if (data === false) {
      res.setHeader("Retry-After", "60");

      return res.status(429).json({
        success: false,
        error: "Visit limit reached",
      });
    }

    if (data !== true) {
      return res.status(500).json({
        error: "Unexpected tracking response",
      });
    }

    return res.status(200).json({
      success: true,
    });
  } catch {
    return res.status(500).json({
      error: "Tracking failed",
    });
  }
}