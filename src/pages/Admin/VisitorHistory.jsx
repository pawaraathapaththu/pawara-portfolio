import { useEffect, useState } from "react";
import {
  Eye,
  Users,
  Smartphone,
  Monitor,
  Tablet,
  MapPin,
  Clock,
  RefreshCw,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import "./VisitorHistory.css";

const sriLankaRegions = {
  "1": "Western Province",
  "2": "Central Province",
  "3": "Southern Province",
  "4": "Northern Province",
  "5": "Eastern Province",
  "6": "North Western Province",
  "7": "North Central Province",
  "8": "Uva Province",
  "9": "Sabaragamuwa Province",
};

function countryName(code) {
  if (!code) return "Unknown";

  try {
    return new Intl.DisplayNames(["en"], {
      type: "region",
    }).of(code);
  } catch {
    return code;
  }
}

function regionName(country, region) {
  if (!region) return "Region unavailable";

  const code = String(region)
    .trim()
    .toUpperCase()
    .replace(/^LK-/, "");

  if (country === "LK") {
    return sriLankaRegions[code] || region;
  }

  return `Region: ${region}`;
}

function deviceTypeName(type) {
  if (type === "Desktop") return "Computer";

  return type || "Unknown";
}

function deviceName(visitor) {
  const brand = visitor.device_brand || "";
  const model = visitor.device_model || "";

  if (brand && model) {
    return model.toLowerCase().startsWith(
      brand.toLowerCase()
    )
      ? model
      : `${brand} ${model}`;
  }

  const os = visitor.operating_system || "Unknown";
  const type = deviceTypeName(visitor.device_type);

  return model || brand || `${os} ${type}`;
}

function formatDate(value) {
  return new Date(value).toLocaleString("en-GB", {
    timeZone: "Asia/Colombo",
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function VisitorHistory({ refreshKey = 0 }) {
  const [visitors, setVisitors] = useState([]);
  const [total, setTotal] = useState(0);
  const [today, setToday] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadVisitors() {
      setLoading(true);
      setError("");

      try {
        const date = new Date(
          Date.now() + 330 * 60 * 1000
        )
          .toISOString()
          .slice(0, 10);

        const todayStart = new Date(
          `${date}T00:00:00+05:30`
        ).toISOString();

        const [history, totalResult, todayResult] =
          await Promise.all([
            supabase
              .from("visitor_history")
              .select("*")
              .order("visited_at", {
                ascending: false,
              })
              .limit(100),

            supabase
              .from("visitor_history")
              .select("id", {
                count: "exact",
                head: true,
              }),

            supabase
              .from("visitor_history")
              .select("id", {
                count: "exact",
                head: true,
              })
              .gte("visited_at", todayStart),
          ]);

        if (history.error) throw history.error;
        if (totalResult.error) throw totalResult.error;
        if (todayResult.error) throw todayResult.error;

        if (active) {
          setVisitors(history.data || []);
          setTotal(totalResult.count || 0);
          setToday(todayResult.count || 0);
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load visitors."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadVisitors();

    return () => {
      active = false;
    };
  }, [reload, refreshKey]);

  return (
    <section className="vh-page">
      <div className="vh-heading">
        <div>
          <h1>Visitor History</h1>
          <p>Monitor recent visits to your portfolio.</p>
        </div>

        <button
          className="vh-refresh"
          disabled={loading}
          onClick={() => setReload((prev) => prev + 1)}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="vh-stats">
        <div className="ad-stat">
          <div className="ad-stat-icon blue">
            <Eye size={23} />
          </div>

          <strong>
            {loading ? "..." : error ? "-" : total}
          </strong>

          <p>Total Recorded Visits</p>
        </div>

        <div className="ad-stat">
          <div className="ad-stat-icon green">
            <Users size={23} />
          </div>

          <strong>
            {loading ? "..." : error ? "-" : today}
          </strong>

          <p>Today's Visits</p>
        </div>
      </div>

      <div className="ad-section-title">
        <h2>Recent Visitors</h2>
        <span>Latest 100 visits</span>
      </div>

      {error && (
        <div className="ad-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="ad-loading">
          Loading visitor history...
        </div>
      ) : !error && visitors.length === 0 ? (
        <div className="vh-empty">
          <Eye size={35} />
          <h3>No visits recorded yet</h3>
          <p>New portfolio visits will appear here.</p>
        </div>
      ) : !error ? (
        <div className="vh-list">
          {visitors.map((visitor) => (
            <article
              className="vh-visitor"
              key={visitor.id}
            >
              <div className="vh-device-icon">
                {visitor.device_type === "Mobile" ? (
                  <Smartphone size={24} />
                ) : visitor.device_type === "Tablet" ? (
                  <Tablet size={24} />
                ) : (
                  <Monitor size={24} />
                )}
              </div>

              <div className="vh-device">
                <h3>{deviceName(visitor)}</h3>

                <p>
                  {visitor.operating_system || "Unknown OS"}
                  {" \u00B7 "}
                  {visitor.browser || "Unknown browser"}
                </p>

                <span className="vh-type">
                  {deviceTypeName(visitor.device_type)}
                </span>
              </div>

              <div className="vh-location">
                <MapPin size={17} />

                <div>
                  <strong>
                    {[
                      visitor.city,
                      countryName(visitor.country),
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </strong>

                  <small>
                    {regionName(
                      visitor.country,
                      visitor.region
                    )}
                  </small>
                </div>
              </div>

              <div className="vh-time">
                <Clock size={16} />

                <span>
                  {formatDate(visitor.visited_at)}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      <p className="vh-note">
        Locations are approximate. Device details depend
        on browser support. Times are shown in Sri Lanka
        time. Recorded visits are not unique people.
      </p>
    </section>
  );
}