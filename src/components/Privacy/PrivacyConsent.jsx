import { useState, useEffect } from "react";
import { ShieldCheck } from "lucide-react";
import { trackVisitor } from "../../lib/visitorTracker";
import "./PrivacyConsent.css";

const STORAGE_KEY = "portfolio_analytics_consent";

function getConsent() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export default function PrivacyConsent() {
  const [consent, setConsent] = useState(getConsent);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (consent === "allowed") {
      trackVisitor();
    }
  }, [consent]);

  function saveChoice(choice) {
    try {
      localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // Keep the preference for this page.
    }

    setConsent(choice);
    setVisible(false);
  }

  return (
    <>
      <button
        type="button"
        className="privacy-settings-link"
        onClick={() => setVisible((prev) => !prev)}
        aria-expanded={visible}
      >
        <ShieldCheck size={14} />
        Privacy Settings
      </button>

      {visible && (
        <aside
          className="privacy-banner"
          aria-labelledby="privacy-title"
        >
          <div className="privacy-heading">
            <div className="privacy-icon">
              <ShieldCheck size={22} />
            </div>

            <h3 id="privacy-title">
              Privacy Settings
            </h3>
          </div>

          <p>
            This portfolio uses optional analytics to
            record visit times, device details, browser,
            operating system and approximate location.
          </p>

          <p>
            Location is estimated from your network
            connection. No names, GPS coordinates or raw
            IP addresses are stored in our visitor history.
            Records are accessible to the administrator.
          </p>

          <p>
            You can change your preference at any time.
            Declining stops future analytics but does not
            delete previously recorded visits.
          </p>

          <p>
            Current preference:{" "}
            <strong>
              {consent === "allowed"
                ? "Allowed"
                : consent === "declined"
                ? "Declined"
                : "Not selected"}
            </strong>
          </p>

          <div className="privacy-actions">
            <button
              type="button"
              onClick={() => saveChoice("declined")}
            >
              Decline
            </button>

            <button
              type="button"
              onClick={() => saveChoice("allowed")}
            >
              Allow Analytics
            </button>
          </div>
        </aside>
      )}
    </>
  );
}