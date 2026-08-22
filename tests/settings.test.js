import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  STORAGE_KEY,
  getDefaults,
  loadSettings,
  resetSettings,
  saveSettings,
  validateSettings,
} from "../settings.js";

function createStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key, value) {
      data[key] = String(value);
    },
    removeItem(key) {
      delete data[key];
    },
    snapshot() {
      return { ...data };
    },
  };
}

const validSettings = {
  displayName: "Vivek",
  email: "vivek@example.com",
  timezone: "Asia/Kolkata",
  theme: "dark",
  language: "en",
  emailAlerts: true,
  productUpdates: false,
};

describe("validateSettings", () => {
  it("requires a display name", () => {
    const result = validateSettings({ ...validSettings, displayName: "   " });
    assert.equal(result.valid, false);
    assert.equal(result.errors.displayName, "Enter a display name.");
  });

  it("requires an email address", () => {
    const result = validateSettings({ ...validSettings, email: "" });
    assert.equal(result.valid, false);
    assert.equal(result.errors.email, "Enter an email address.");
  });

  it("rejects an invalid email format", () => {
    const result = validateSettings({ ...validSettings, email: "not-an-email" });
    assert.equal(result.valid, false);
    assert.equal(result.errors.email, "Enter a valid email address.");
  });

  it("accepts valid required fields", () => {
    const result = validateSettings(validSettings);
    assert.equal(result.valid, true);
    assert.deepEqual(result.errors, {});
    assert.equal(result.values.displayName, "Vivek");
    assert.equal(result.values.email, "vivek@example.com");
  });
});

describe("saveSettings and resetSettings", () => {
  it("does not write to storage when validation fails", () => {
    const storage = createStorage();
    const result = saveSettings(storage, { ...validSettings, email: "bad" });

    assert.equal(result.valid, false);
    assert.equal(storage.getItem(STORAGE_KEY), null);
  });

  it("saves valid settings to storage", () => {
    const storage = createStorage();
    const result = saveSettings(storage, validSettings);

    assert.equal(result.valid, true);
    const stored = JSON.parse(storage.getItem(STORAGE_KEY));
    assert.equal(stored.displayName, "Vivek");
    assert.equal(stored.email, "vivek@example.com");
    assert.equal(stored.theme, "dark");
    assert.equal(stored.emailAlerts, true);
  });

  it("restores saved settings on load", () => {
    const storage = createStorage();
    saveSettings(storage, validSettings);

    const loaded = loadSettings(storage);
    assert.equal(loaded.isEmpty, false);
    assert.equal(loaded.settings.displayName, "Vivek");
    assert.equal(loaded.settings.email, "vivek@example.com");
    assert.equal(loaded.settings.theme, "dark");
  });

  it("treats a missing record as the empty state with defaults", () => {
    const loaded = loadSettings(createStorage());
    assert.equal(loaded.isEmpty, true);
    assert.deepEqual(loaded.settings, getDefaults());
  });

  it("reset restores defaults and clears storage", () => {
    const storage = createStorage();
    saveSettings(storage, validSettings);

    const reset = resetSettings(storage);
    assert.equal(storage.getItem(STORAGE_KEY), null);
    assert.deepEqual(reset, getDefaults());

    const loaded = loadSettings(storage);
    assert.equal(loaded.isEmpty, true);
    assert.deepEqual(loaded.settings, getDefaults());
  });
});
