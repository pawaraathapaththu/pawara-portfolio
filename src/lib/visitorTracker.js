let trackingStarted = false;

function isAnalyticsDisabled() {
  try {
    return (
      localStorage.getItem("portfolio_analytics_consent") ===
      "declined"
    );
  } catch {
    return true;
  }
}

function detectDevice() {
  const ua = navigator.userAgent;

  let device_type = "Desktop";
  let operating_system = "Unknown";
  let browser = "Unknown";

  if (/iPad|Tablet/i.test(ua)) {
    device_type = "Tablet";
  } else if (/Mobile|iPhone|Android/i.test(ua)) {
    device_type = "Mobile";
  }

  if (/Android/i.test(ua)) {
    operating_system = "Android";

    if (!/Mobile/i.test(ua)) {
      device_type = "Tablet";
    }
  } else if (/iPhone|iPad/i.test(ua)) {
    operating_system = "iOS";
  } else if (/Windows/i.test(ua)) {
    operating_system = "Windows";
  } else if (/Macintosh|Mac OS X/i.test(ua)) {
    operating_system = "macOS";
  } else if (/Linux/i.test(ua)) {
    operating_system = "Linux";
  }

  if (/Edg|EdgiOS|EdgA/i.test(ua)) {
    browser = "Microsoft Edge";
  } else if (/SamsungBrowser/i.test(ua)) {
    browser = "Samsung Internet";
  } else if (/OPR|Opera/i.test(ua)) {
    browser = "Opera";
  } else if (/Chrome|CriOS/i.test(ua)) {
    browser = "Chrome";
  } else if (/Firefox|FxiOS/i.test(ua)) {
    browser = "Firefox";
  } else if (/Safari/i.test(ua)) {
    browser = "Safari";
  }

  return {
    device_type,
    device_brand: null,
    device_model: null,
    operating_system,
    browser,
  };
}

export async function trackVisitor() {
  if (trackingStarted || import.meta.env.DEV) {
    return;
  }

  if (
    isAnalyticsDisabled() ||
    navigator.doNotTrack === "1" ||
    navigator.globalPrivacyControl === true
  ) {
    return;
  }

  trackingStarted = true;

  try {
    const device = detectDevice();

    await fetch("/api/track-visit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(device),
      keepalive: true,
    });
  } catch {
    // Analytics failures must not affect the portfolio.
  }
}