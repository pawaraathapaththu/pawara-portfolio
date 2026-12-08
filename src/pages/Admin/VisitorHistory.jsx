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
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import "./VisitorHistory.css";

const PAGE_SIZE = 20;
const REFRESH_INTERVAL = 30000;
const NEW_VISIT_DURATION = 10 * 60 * 1000;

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

function relativeTime(value, now) {
  const seconds = Math.max(
    0,
    Math.floor((now - new Date(value).getTime()) / 1000)
  );

  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);

  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function isNewVisit(value, now) {
  const age = now - new Date(value).getTime();

  return age >= 0 && age < NEW_VISIT_DURATION;
}

export default function VisitorHistory({
  refreshKey = 0,
}) {
  const [visitors, setVisitors] = useState([]);
  const [total, setTotal] = useState(0);
  const [today, setToday] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [page, setPage] = useState(1);
  const [now, setNow] = useState(Date.now);
  const [lastUpdated, setLastUpdated] = useState(null);

  const totalPages = Math.max(
    1,
    Math.ceil(total / PAGE_SIZE)
  );

  useEffect(() => {
    let active = true;
    let inFlight = false;

    async function loadVisitors(initial = false) {
      if (!active || inFlight) return;

      inFlight = true;

      if (initial) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      try {
        const date = new Date(
          Date.now() + 330 * 60 * 1000
        )
          .toISOString()
          .slice(0, 10);

        const todayStart = new Date(
          `${date}T00:00:00+05:30`
        ).toISOString();

        const from = (page - 1) * PAGE_SIZE;
        const to = from + PAGE_SIZE - 1;

        const [history, totalResult, todayResult] =
          await Promise.all([
            supabase
              .from("visitor_history")
              .select("*")
              .order("visited_at", {
                ascending: false,
              })
              .order("id", {
                ascending: false,
              })
              .range(from, to),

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
          const count = totalResult.count || 0;
          const maxPage = Math.max(
            1,
            Math.ceil(count / PAGE_SIZE)
          );

          setVisitors(history.data || []);
          setTotal(count);
          setToday(todayResult.count || 0);
          setError("");
          setNow(Date.now());
          setLastUpdated(Date.now());

          if (page > maxPage) {
            setPage(maxPage);
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load visitors."
          );
        }
      } finally {
        inFlight = false;

        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    loadVisitors(true);

    const refreshTimer = window.setInterval(() => {
      if (!document.hidden && page === 1) {
        loadVisitors();
      }
    }, REFRESH_INTERVAL);

    const clockTimer = window.setInterval(() => {
      if (!document.hidden) {
        setNow(Date.now());
      }
    }, 15000);

    function handleVisibility() {
      if (!document.hidden) {
        setNow(Date.now());

        if (page === 1) {
          loadVisitors();
        }
      }
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {
      active = false;

      window.clearInterval(refreshTimer);
      window.clearInterval(clockTimer);

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, [reload, refreshKey, page]);

  return (
    <section className="vh-page">
      <div className="vh-heading">
        <div>
          <div className="vh-title-row">
            <h1>Visitor History</h1>

            <span
              className={`vh-live ${
                error || page !== 1 ? "vh-paused" : ""
              }`}
            >
              <span className="vh-live-dot" />

              {error
                ? "Offline"
                : page !== 1
                ? "Paused"
                : "Live"}
            </span>
          </div>

          <p>Monitor recent visits to your portfolio.</p>
        </div>

        <div className="vh-heading-actions">
          {lastUpdated && (
            <span className="vh-last-updated">
              Updated {relativeTime(lastUpdated, now)}
            </span>
          )}

          <button
            type="button"
            className="vh-refresh"
            disabled={loading || refreshing}
            onClick={() => setReload((prev) => prev + 1)}
          >
            <RefreshCw
              size={17}
              className={
                loading || refreshing ? "vh-spin" : ""
              }
            />

            {refreshing ? "Updating..." : "Refresh"}
          </button>
        </div>
      </div>

      <div className="vh-stats">
        <div className="ad-stat">
          <div className="ad-stat-icon blue">
            <Eye size={23} />
          </div>

          <strong>
            {loading && !lastUpdated
              ? "..."
              : total.toLocaleString()}
          </strong>

          <p>Total Recorded Visits</p>
        </div>

        <div className="ad-stat">
          <div className="ad-stat-icon green">
            <Users size={23} />
          </div>

          <strong>
            {loading && !lastUpdated
              ? "..."
              : today.toLocaleString()}
          </strong>

          <p>Today's Visits</p>
        </div>
      </div>

      <div className="ad-section-title">
        <h2>Recent Visitors</h2>

        <span>
          {total > 0
            ? `${(page - 1) * PAGE_SIZE + 1}-${Math.min(
                page * PAGE_SIZE,
                total
              )} of ${total}`
            : "No visits"}
        </span>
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
      ) : visitors.length === 0 && !error ? (
        <div className="vh-empty">
          <Eye size={35} />

          <h3>No visits recorded yet</h3>

          <p>New portfolio visits will appear here.</p>
        </div>
      ) : (
        <div className="vh-list">
          {visitors.map((visitor) => {
            const recent = isNewVisit(
              visitor.visited_at,
              now
            );

            return (
              <article
                className={`vh-visitor ${
                  recent ? "vh-visitor-new" : ""
                }`}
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
                  <div className="vh-device-title">
                    <h3>{deviceName(visitor)}</h3>

                    {recent && (
                      <span className="vh-new-badge">
                        NEW
                      </span>
                    )}
                  </div>

                  <p>
                    {visitor.operating_system ||
                      "Unknown OS"}

                    {" \u00B7 "}

                    {visitor.browser ||
                      "Unknown browser"}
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

                  <div>
                    <strong>
                      {relativeTime(
                        visitor.visited_at,
                        now
                      )}
                    </strong>

                    <small>
                      {formatDate(visitor.visited_at)}
                    </small>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="vh-pagination">
          <span>
            Page {page} of {totalPages}
          </span>

          <div className="vh-pagination-actions">
            <button
              type="button"
              disabled={page === 1 || loading}
              onClick={() =>
                setPage((prev) => Math.max(1, prev - 1))
              }
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() =>
                setPage((prev) =>
                  Math.min(totalPages, prev + 1)
                )
              }
            >
              Next
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      )}

      <p className="vh-note">
        Auto-refresh runs every 30 seconds on the first
        page while this tab is visible. Locations are
        approximate. Device details depend on browser
        support. Times are shown in Sri Lanka time.
        Recorded visits are not unique people.
      </p>
    </section>
  );
}