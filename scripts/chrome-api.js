import { STORAGE_DEFAULTS, DEFAULT_SETTINGS, DEFAULT_REWARDS } from "./data.js";

const REQUIRED_TAB_PERMISSIONS = ["tabs", "tabGroups", "sessions"];

const mockTabs = [
  {
    id: 101,
    windowId: 1,
    index: 0,
    title: "Design notes - TabTown",
    url: "https://docs.google.com/document/d/tabtown",
    favIconUrl: "",
    active: true,
    pinned: false,
    audible: false,
    mutedInfo: { muted: false },
    status: "complete"
  },
  {
    id: 102,
    windowId: 1,
    index: 1,
    title: "YouTube - City ambience",
    url: "https://www.youtube.com/watch?v=town",
    favIconUrl: "",
    active: false,
    pinned: false,
    audible: true,
    mutedInfo: { muted: false },
    status: "complete"
  },
  {
    id: 103,
    windowId: 1,
    index: 2,
    title: "GitHub - extension prototype",
    url: "https://github.com/openai/tabtown",
    favIconUrl: "",
    active: false,
    pinned: true,
    audible: false,
    mutedInfo: { muted: false },
    status: "complete"
  },
  {
    id: 106,
    windowId: 1,
    index: 3,
    title: "ChatGPT",
    url: "https://chatgpt.com/",
    favIconUrl: "",
    active: false,
    pinned: false,
    audible: false,
    mutedInfo: { muted: false },
    status: "complete"
  },
  {
    id: 107,
    windowId: 1,
    index: 4,
    title: "Chrome Web Store - Extensions",
    url: "https://chromewebstore.google.com/category/extensions",
    favIconUrl: "",
    active: false,
    pinned: false,
    audible: false,
    mutedInfo: { muted: false },
    status: "complete"
  },
  {
    id: 108,
    windowId: 1,
    index: 5,
    title: "hi - Google Search",
    url: "https://www.google.com/search?q=hi",
    favIconUrl: "",
    active: false,
    pinned: false,
    audible: false,
    mutedInfo: { muted: false },
    status: "complete"
  },
  {
    id: 104,
    windowId: 2,
    index: 0,
    title: "Weekend travel ideas",
    url: "https://www.tripadvisor.com/",
    favIconUrl: "",
    active: false,
    pinned: false,
    audible: false,
    mutedInfo: { muted: false },
    status: "loading"
  },
  {
    id: 105,
    windowId: 2,
    index: 1,
    title: "YouTube - City ambience",
    url: "https://www.youtube.com/watch?v=town",
    favIconUrl: "",
    active: false,
    pinned: false,
    audible: false,
    mutedInfo: { muted: false },
    status: "complete"
  }
];

export function isChromeExtension() {
  return Boolean(globalThis.chrome?.runtime?.id);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function withRuntimeCheck(resolve, reject, value) {
  const err = globalThis.chrome?.runtime?.lastError;
  if (err) reject(new Error(err.message));
  else resolve(value);
}

function chromeCall(register) {
  return new Promise((resolve, reject) => {
    if (!isChromeExtension()) {
      reject(new Error("Chrome extension APIs are not available in this preview."));
      return;
    }
    try {
      register((value) => withRuntimeCheck(resolve, reject, value));
    } catch (error) {
      reject(error);
    }
  });
}

export async function storageGet(keys = null) {
  if (!isChromeExtension()) return clone(STORAGE_DEFAULTS);
  const result = await chromeCall((done) => chrome.storage.local.get(keys, done));
  return result || {};
}

export async function storageSet(values) {
  if (!isChromeExtension()) return;
  await chromeCall((done) => chrome.storage.local.set(values, done));
}

export async function getStore() {
  const stored = await storageGet(null);
  return {
    ...clone(STORAGE_DEFAULTS),
    ...stored,
    settings: { ...DEFAULT_SETTINGS, ...(stored.settings || {}) },
    rewards: { ...DEFAULT_REWARDS, ...(stored.rewards || {}) },
    tabMeta: stored.tabMeta || {},
    tabDistricts: stored.tabDistricts || {},
    customDistricts: Array.isArray(stored.customDistricts) ? stored.customDistricts : [],
    sessions: Array.isArray(stored.sessions) ? stored.sessions : [],
    archives: Array.isArray(stored.archives) ? stored.archives : []
  };
}

export async function saveStorePatch(patch) {
  await storageSet(patch);
}

export async function hasTabPermissions() {
  if (!isChromeExtension()) return true;
  if (!globalThis.chrome?.permissions) return false;
  try {
    return await chromeCall((done) => chrome.permissions.contains({ permissions: REQUIRED_TAB_PERMISSIONS }, done));
  } catch {
    return false;
  }
}

export async function requestTabPermissions() {
  if (!isChromeExtension()) return true;
  return chromeCall((done) => chrome.permissions.request({ permissions: REQUIRED_TAB_PERMISSIONS }, done));
}

export async function removeTabPermissions() {
  if (!isChromeExtension()) return false;
  return chromeCall((done) => chrome.permissions.remove({ permissions: REQUIRED_TAB_PERMISSIONS }, done));
}

export async function getAllTabs() {
  if (!isChromeExtension()) return clone(mockTabs);
  const allowed = await hasTabPermissions();
  if (!allowed) return [];
  return chromeCall((done) => chrome.tabs.query({}, done));
}

export async function syncTabMetadata(tabs) {
  const store = await getStore();
  const now = Date.now();
  const tabMeta = { ...(store.tabMeta || {}) };
  tabs.forEach((tab) => {
    if (!tab?.id && tab?.id !== 0) return;
    const key = String(tab.id);
    const existing = tabMeta[key] || {};
    tabMeta[key] = {
      ...existing,
      firstSeen: existing.firstSeen || now,
      lastSeen: now,
      lastActive: tab.active ? now : existing.lastActive || existing.lastSeen || existing.firstSeen || now
    };
  });
  await saveStorePatch({ tabMeta });
}

export async function activateTab(tab) {
  if (!isChromeExtension()) return;
  if (tab.windowId !== undefined && tab.windowId !== null) await chromeCall((done) => chrome.windows.update(tab.windowId, { focused: true }, done));
  await chromeCall((done) => chrome.tabs.update(tab.id, { active: true }, done));
}

export async function closeTabs(tabIds) {
  const ids = Array.isArray(tabIds) ? tabIds : [tabIds];
  if (!ids.length || !isChromeExtension()) return;
  await chromeCall((done) => chrome.tabs.remove(ids, done));
}

export async function updateTabPinned(tabId, pinned) {
  if (!isChromeExtension()) return;
  await chromeCall((done) => chrome.tabs.update(tabId, { pinned }, done));
}

export async function updateTabMuted(tabId, muted) {
  if (!isChromeExtension()) return;
  await chromeCall((done) => chrome.tabs.update(tabId, { muted }, done));
}

export async function reloadTab(tabId) {
  if (!isChromeExtension()) return;
  await chromeCall((done) => chrome.tabs.reload(tabId, {}, done));
}

export async function openUrl(url, active = true) {
  if (!isChromeExtension()) {
    globalThis.location.href = url;
    return;
  }
  await chromeCall((done) => chrome.tabs.create({ url, active }, done));
}

export async function openExtensionPage(pathWithHash, active = true) {
  const url = isChromeExtension() ? chrome.runtime.getURL(pathWithHash) : pathWithHash;
  await openUrl(url, active);
}

export async function groupTabsInDistrict(tabIds, district) {
  const ids = Array.isArray(tabIds) ? tabIds : [tabIds];
  if (!ids.length || !isChromeExtension()) return null;
  const groupId = await chromeCall((done) => chrome.tabs.group({ tabIds: ids }, done));
  await chromeCall((done) => chrome.tabGroups.update(groupId, {
    title: district.name,
    color: district.chromeColor || "green"
  }, done));
  return groupId;
}

export async function archiveTabs(tabs, reason = "Saved for later") {
  const store = await getStore();
  const archive = {
    id: `archive-${Date.now()}`,
    createdAt: Date.now(),
    reason,
    tabCount: tabs.length,
    tabs: tabs.map((tab) => ({
      title: tab.title,
      url: tab.url,
      favIconUrl: tab.favIconUrl || "",
      domain: tab.domain || "",
      districtId: tab.districtId || "",
      windowId: tab.windowId
    }))
  };
  await saveStorePatch({ archives: [archive, ...store.archives].slice(0, 50) });
  return archive;
}

export async function restoreArchivedTabs(archive, mode = "all") {
  const urls = mode === "one" ? [archive.tabs[0]?.url].filter(Boolean) : archive.tabs.map((tab) => tab.url).filter(Boolean);
  if (!urls.length) return;
  if (!isChromeExtension()) return;
  await chromeCall((done) => chrome.windows.create({ url: urls }, done));
}

export async function restoreSession(session, scope = "all", value = null) {
  if (!session || !isChromeExtension()) return false;
  let tabs = session.tabs || [];
  if (scope === "district") tabs = tabs.filter((tab) => tab.districtId === value);
  if (scope === "window") tabs = tabs.filter((tab) => String(tab.windowId) === String(value));
  if (scope === "one") tabs = tabs.filter((tab) => tab.url === value).slice(0, 1);
  const urls = tabs.map((tab) => tab.url).filter(Boolean);
  if (!urls.length) return false;
  await chromeCall((done) => chrome.windows.create({ url: urls }, done));
  return true;
}

export async function getRecentlyClosed() {
  if (!isChromeExtension()) return [];
  const allowed = await hasTabPermissions();
  if (!allowed || !globalThis.chrome.sessions) return [];
  try {
    return await chromeCall((done) => chrome.sessions.getRecentlyClosed({ maxResults: 10 }, done));
  } catch {
    return [];
  }
}

export async function copyText(text) {
  if (globalThis.navigator?.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
  }
}

export async function incrementReward(metric, amount = 1, coins = 0) {
  const store = await getStore();
  const missionProgress = { ...(store.missionProgress || {}) };
  missionProgress[metric] = Number(missionProgress[metric] || 0) + amount;
  const rewards = {
    ...store.rewards,
    coins: Number(store.rewards?.coins || 0) + coins
  };
  const townLevel = rewards.coins >= 350 ? 5 : rewards.coins >= 250 ? 4 : rewards.coins >= 160 ? 3 : rewards.coins >= 90 ? 2 : 1;
  rewards.townLevel = Math.max(rewards.townLevel || 1, townLevel);
  await saveStorePatch({ missionProgress, rewards });
}
