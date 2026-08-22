const STORAGE_KEY = "app-settings";

const defaults = {
  displayName: "",
  email: "",
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
  theme: "system",
  language: "en",
  emailAlerts: true,
  productUpdates: false,
};

const form = document.getElementById("settings-form");
const statusEl = document.getElementById("status");
const timezoneSelect = document.getElementById("timezone");

function populateTimezones() {
  const zones =
    typeof Intl.supportedValuesOf === "function"
      ? Intl.supportedValuesOf("timeZone")
      : [defaults.timezone, "UTC", "America/New_York", "Europe/London", "Asia/Kolkata"];

  for (const zone of zones) {
    const option = document.createElement("option");
    option.value = zone;
    option.textContent = zone.replaceAll("_", " ");
    timezoneSelect.append(option);
  }
}

function applyTheme(theme) {
  if (theme === "system") {
    document.body.removeAttribute("data-theme");
  } else {
    document.body.dataset.theme = theme;
  }
}

function readForm() {
  const data = new FormData(form);
  return {
    displayName: String(data.get("displayName") || "").trim(),
    email: String(data.get("email") || "").trim(),
    timezone: String(data.get("timezone") || defaults.timezone),
    theme: String(data.get("theme") || defaults.theme),
    language: String(data.get("language") || defaults.language),
    emailAlerts: data.get("emailAlerts") === "on",
    productUpdates: data.get("productUpdates") === "on",
  };
}

function writeForm(settings) {
  form.displayName.value = settings.displayName;
  form.email.value = settings.email;
  form.timezone.value = settings.timezone;
  form.language.value = settings.language;
  form.emailAlerts.checked = settings.emailAlerts;
  form.productUpdates.checked = settings.productUpdates;

  const themeInput = form.querySelector(`input[name="theme"][value="${settings.theme}"]`);
  if (themeInput) themeInput.checked = true;

  applyTheme(settings.theme);
}

function clearErrors() {
  for (const el of form.querySelectorAll(".error")) {
    el.textContent = "";
  }
}

function setError(field, message) {
  const el = form.querySelector(`[data-error-for="${field}"]`);
  if (el) el.textContent = message;
}

function validate(settings) {
  clearErrors();
  let valid = true;

  if (!settings.displayName) {
    setError("displayName", "Enter a display name.");
    valid = false;
  }

  if (!settings.email) {
    setError("email", "Enter an email address.");
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email)) {
    setError("email", "Enter a valid email address.");
    valid = false;
  }

  return valid;
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaults };
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return { ...defaults };
  }
}

function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

function setStatus(message, kind) {
  statusEl.textContent = message;
  statusEl.className = `status ${kind || ""}`;
}

populateTimezones();
writeForm(loadSettings());

form.addEventListener("change", (event) => {
  if (event.target.name === "theme") {
    applyTheme(event.target.value);
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const settings = readForm();

  if (!validate(settings)) {
    setStatus("Fix the highlighted fields, then try again.", "error");
    return;
  }

  saveSettings(settings);
  applyTheme(settings.theme);
  setStatus("Settings saved.", "ok");
});

document.getElementById("reset-button").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  clearErrors();
  writeForm({ ...defaults });
  setStatus("Settings reset.", "ok");
});
