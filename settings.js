export const STORAGE_KEY = "app-settings";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getDefaults() {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

  return {
    displayName: "",
    email: "",
    timezone: timeZone,
    theme: "system",
    language: "en",
    emailAlerts: true,
    productUpdates: false,
  };
}

export function isValidEmail(email) {
  return EMAIL_PATTERN.test(email);
}

export function validateSettings(settings) {
  const errors = {};
  const displayName = String(settings?.displayName || "").trim();
  const email = String(settings?.email || "").trim();

  if (!displayName) {
    errors.displayName = "Enter a display name.";
  }

  if (!email) {
    errors.email = "Enter an email address.";
  } else if (!isValidEmail(email)) {
    errors.email = "Enter a valid email address.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    values: {
      ...getDefaults(),
      ...settings,
      displayName,
      email,
    },
  };
}

export function loadSettings(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return { settings: getDefaults(), isEmpty: true };
    }

    return {
      settings: { ...getDefaults(), ...JSON.parse(raw) },
      isEmpty: false,
    };
  } catch {
    return { settings: getDefaults(), isEmpty: true };
  }
}

export function saveSettings(storage, settings) {
  const result = validateSettings(settings);
  if (!result.valid) {
    return result;
  }

  storage.setItem(STORAGE_KEY, JSON.stringify(result.values));
  return result;
}

export function resetSettings(storage) {
  storage.removeItem(STORAGE_KEY);
  return getDefaults();
}
