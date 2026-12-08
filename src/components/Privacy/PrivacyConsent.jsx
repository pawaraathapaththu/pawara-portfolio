import { useState } from "react";
import "./PrivacyConsent.css";

export default function PrivacyConsent() {
  const [disabled, setDisabled] = useState(() => {
    try {
      return localStorage.getItem(
        "portfolio_analytics_consent"
      ) === "declined";
    } catch {
      return true;
    }
  });

  function toggleAnalytics() {
    try {
      localStorage.setItem(
        "portfolio_analytics_consent",
        disabled ? "allowed" : "declined"
      );
      setDisabled(!disabled);
    } catch {
      return;
    }
  }

  return (
    <div>
      <p className="footer-copyright">
        Analytics records visit times, device details
        and approximate location.
      </p>

      <button
        type="button"
        className="privacy-settings-link"
        onClick={toggleAnalytics}
      >
        {disabled ? "Enable analytics" : "Opt out of analytics"}
      </button>
    </div>
  );
}