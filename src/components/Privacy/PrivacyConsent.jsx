import { useState } from "react";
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

  function saveChoice(choice) {
    try {
      localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // Storage may be unavailable.
    }

    setConsent(choice);
    setVisible(false);

    if (choice === "allowed") {
      trackVisitor();
    }
  }

  return (
    <>
      <button
        type="button"
        className="privacy-settings-link"
        onClick={() => setVisible((prev) => !prev)}
        aria-expanded={visible}
      >
        Privacy Policy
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

            <h3 id="privacy-title">Privacy Policy</h3>
          </div>

          <p>
            This portfolio uses visitor analytics to
            understand website activity, including visit
            times, device type, browser, operating system
            and approximate location.
          </p>

          <p>
            Location is estimated from your network.
            Names, GPS coordinates and raw IP addresses
            are not stored in the visitor history.
          </p>

          <p>
            Visitor records are accessible to the
            administrator. You can opt out of future
            tracking using the controls below.
          </p>

          <p>
            Analytics preference:{" "}
            <strong>
              {consent === "declined"
                ? "Disabled"
                : "Enabled"}
            </strong>
          </p>

          <div className="privacy-actions">
            <button
              type="button"
              onClick={() => saveChoice("declined")}
            >
              Disable Analytics
            </button>

            <button
              type="button"
              onClick={() => saveChoice("allowed")}
            >
              Enable Analytics
            </button>
          </div>
        </aside>
      )}
    </>
  );
}