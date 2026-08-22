import {
  getDefaults,
  loadSettings,
  resetSettings,
  saveSettings,
} from "./settings.js";

const form = document.getElementById("settings-form");
const statusEl = document.getElementById("status");
const emptyStateEl = document.getElementById("empty-state");
const timezoneSelect = document.getElementById("timezone");

function populateTimezones() {
  const defaults = getDefaults();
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
    timezone: String(data.get("timezone") || getDefaults().timezone),
    theme: String(data.get("theme") || getDefaults().theme),
    language: String(data.get("language") || getDefaults().language),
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

function setFieldError(field, message) {
  const input = form.elements[field];
  const errorEl = form.querySelector(`[data-error-for="${field}"]`);

  if (errorEl) {
    errorEl.textContent = message || "";
  }

  if (input) {
    const invalid = Boolean(message);
    input.classList.toggle("invalid", invalid);
    input.setAttribute("aria-invalid", String(invalid));
  }
}

function clearErrors() {
  setFieldError("displayName", "");
  setFieldError("email", "");
}

function showErrors(errors) {
  clearErrors();
  setFieldError("displayName", errors.displayName);
  setFieldError("email", errors.email);

  const firstInvalid = errors.displayName
    ? form.displayName
    : errors.email
      ? form.email
      : null;

  firstInvalid?.focus();
}

function setStatus(message, kind) {
  statusEl.textContent = message;
  statusEl.className = `status ${kind || ""}`.trim();
}

function setEmptyState(isEmpty) {
  emptyStateEl.hidden = !isEmpty;
}

function init() {
  populateTimezones();
  const { settings, isEmpty } = loadSettings(window.localStorage);
  writeForm(settings);
  setEmptyState(isEmpty);
  setStatus("", "");
}

form.addEventListener("change", (event) => {
  if (event.target.name === "theme") {
    applyTheme(event.target.value);
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const result = saveSettings(window.localStorage, readForm());

  if (!result.valid) {
    showErrors(result.errors);
    setStatus("Fix the highlighted fields, then try again.", "error");
    return;
  }

  clearErrors();
  writeForm(result.values);
  setEmptyState(false);
  setStatus("Settings saved.", "success");
});

document.getElementById("reset-button").addEventListener("click", () => {
  const settings = resetSettings(window.localStorage);
  clearErrors();
  writeForm(settings);
  setEmptyState(true);
  setStatus("Settings reset to defaults.", "success");
});

init();
