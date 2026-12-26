import { DEFAULT_SETTINGS, DEFAULT_REWARDS, STORAGE_DEFAULTS } from "./scripts/data.js";

const TAB_PERMISSION_SET = { permissions: ["tabs", "tabGroups", "sessions"] };

let storageQueue = Promise.resolve();

function queueStorageUpdate(task) {
  const run = storageQueue.then(task, task);
  storageQueue = run.catch(() => {});
  return run;
}

function safeRun(promise) {
  promise.catch((error) => {
    console.error("TabTown service worker error:", error);
  });
}

function getStorage(keys = null) {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get(keys, (value) => {
      if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
      else resolve(value || {});
    });
  });
}

function setStorage(value) {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set(value, () => {
      if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
      else resolve();
    });
  });
}

function hasTabPermissions() {
  return new Promise((resolve) => {
    chrome.permissions.contains(TAB_PERMISSION_SET, (allowed) => {
      if (chrome.runtime.lastError) resolve(false);
      else resolve(Boolean(allowed));
    });
  });
}

function ensureDefaults() {
  return queueStorageUpdate(async () => {
    const stored = await getStorage(null);
    await setStorage({
      ...STORAGE_DEFAULTS,
      ...stored,
      settings: { ...DEFAULT_SETTINGS, ...(stored.settings || {}) },
      rewards: { ...DEFAULT_REWARDS, ...(stored.rewards || {}) },
      tabMeta: stored.tabMeta || {},
      tabDistricts: stored.tabDistricts || {},
      customDistricts: Array.isArray(stored.customDistricts) ? stored.customDistricts : [],
      sessions: Array.isArray(stored.sessions) ? stored.sessions : [],
      archives: Array.isArray(stored.archives) ? stored.archives : []
    });
  });
}

function updateTabMeta(tabId, patch = {}) {
  if (tabId == null || tabId < 0) return Promise.resolve();
  return queueStorageUpdate(async () => {
    const stored = await getStorage(["tabMeta"]);
    const tabMeta = stored.tabMeta || {};
    const key = String(tabId);
    const now = Date.now();
    const existing = tabMeta[key] || {};
    tabMeta[key] = {
      firstSeen: existing.firstSeen || now,
      lastSeen: now,
      lastActive: patch.lastActive || existing.lastActive || (patch.active ? now : undefined) || existing.firstSeen || now,
      ...patch
    };
    await setStorage({ tabMeta });
  });
}

function removeTabData(tabId) {
  if (tabId == null || tabId < 0) return Promise.resolve();
  return queueStorageUpdate(async () => {
    const stored = await getStorage(["tabMeta", "tabDistricts"]);
    const tabMeta = stored.tabMeta || {};
    const tabDistricts = stored.tabDistricts || {};
    delete tabMeta[String(tabId)];
    delete tabDistricts[String(tabId)];
    await setStorage({ tabMeta, tabDistricts });
  });
}

async function updateBadge() {
  if (!(await hasTabPermissions())) {
    await chrome.action.setBadgeText({ text: "" });
    return;
  }
  const tabs = await new Promise((resolve, reject) => {
    chrome.tabs.query({}, (result) => {
      if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
      else resolve(result || []);
    });
  });
  const count = tabs.length > 99 ? "99+" : String(tabs.length);
  await chrome.action.setBadgeBackgroundColor({ color: "#2f8de4" });
  await chrome.action.setBadgeText({ text: count });
}

async function enableSidePanelAction() {
  if (!chrome.sidePanel?.setPanelBehavior) return;
  try {
    await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
  } catch {
    // Side panel may be unavailable in some Chromium builds or managed profiles.
  }
}

chrome.runtime.onInstalled.addListener(() => {
  safeRun((async () => {
    await ensureDefaults();
    await enableSidePanelAction();
    await updateBadge();
  })());
});

chrome.runtime.onStartup.addListener(() => {
  safeRun((async () => {
    await ensureDefaults();
    await enableSidePanelAction();
    await updateBadge();
  })());
});

chrome.permissions.onAdded.addListener(() => safeRun(updateBadge()));
chrome.permissions.onRemoved.addListener(() => safeRun(updateBadge()));

chrome.tabs.onCreated.addListener((tab) => {
  safeRun((async () => {
    await updateTabMeta(tab.id, { active: tab.active });
    await updateBadge();
  })());
});

chrome.tabs.onActivated.addListener(({ tabId }) => {
  safeRun(updateTabMeta(tabId, { lastActive: Date.now(), active: true }));
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  safeRun((async () => {
    await updateTabMeta(tabId, {
      status: changeInfo.status || tab.status,
      url: changeInfo.url || tab.url,
      title: changeInfo.title || tab.title,
      active: tab.active
    });
    await updateBadge();
  })());
});

chrome.tabs.onRemoved.addListener((tabId) => {
  safeRun((async () => {
    await removeTabData(tabId);
    await updateBadge();
  })());
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "TABTOWN_REFRESH_BADGE") {
    updateBadge()
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }
  return false;
});

enableSidePanelAction();
