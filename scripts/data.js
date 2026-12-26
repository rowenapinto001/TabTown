export const CATEGORY_DEFINITIONS = [
  {
    id: "music",
    name: "Music Hall",
    districtId: "entertainment",
    building: "Music hall",
    accent: "#8a6df1",
    icon: "note",
    domains: ["spotify.com", "soundcloud.com", "music.youtube.com", "bandcamp.com", "tidal.com", "pandora.com"]
  },
  {
    id: "video",
    name: "Cinema",
    districtId: "entertainment",
    building: "Cinema",
    accent: "#f36b7f",
    icon: "play",
    domains: ["youtube.com", "youtu.be", "netflix.com", "vimeo.com", "twitch.tv", "hulu.com", "disneyplus.com", "primevideo.com"]
  },
  {
    id: "mail",
    name: "Post Office",
    districtId: "work",
    building: "Post office",
    accent: "#2f8de4",
    icon: "mail",
    domains: ["mail.google.com", "gmail.com", "outlook.live.com", "outlook.office.com", "mail.yahoo.com", "proton.me"]
  },
  {
    id: "office",
    name: "Office Block",
    districtId: "work",
    building: "Office building",
    accent: "#2eb67d",
    icon: "doc",
    domains: ["docs.google.com", "drive.google.com", "sheets.google.com", "slides.google.com", "office.com", "notion.so", "airtable.com", "figma.com", "miro.com", "linear.app", "asana.com", "trello.com"]
  },
  {
    id: "coding",
    name: "Tech Lab",
    districtId: "work",
    building: "Technology lab",
    accent: "#23a6a0",
    icon: "code",
    domains: ["github.com", "gitlab.com", "bitbucket.org", "stackoverflow.com", "stackexchange.com", "npmjs.com", "developer.mozilla.org", "developer.chrome.com", "localhost", "127.0.0.1", "vercel.app", "netlify.app"]
  },
  {
    id: "research",
    name: "Library",
    districtId: "study",
    building: "Library",
    accent: "#c0843f",
    icon: "book",
    domains: ["wikipedia.org", "scholar.google.com", "arxiv.org", "jstor.org", "researchgate.net", "medium.com", "substack.com", "archive.org"]
  },
  {
    id: "shopping",
    name: "Shopping Street",
    districtId: "shopping",
    building: "Shopping mall",
    accent: "#f59e0b",
    icon: "shop",
    domains: ["amazon.", "flipkart.com", "ebay.", "etsy.com", "walmart.com", "target.com", "bestbuy.com", "myntra.com"]
  },
  {
    id: "social",
    name: "Social Tower",
    districtId: "social",
    building: "Social tower",
    accent: "#ec4899",
    icon: "chat",
    domains: ["instagram.com", "reddit.com", "facebook.com", "x.com", "twitter.com", "linkedin.com", "tiktok.com", "threads.net", "discord.com"]
  },
  {
    id: "news",
    name: "Newspaper Office",
    districtId: "readlater",
    building: "Newspaper office",
    accent: "#ef4444",
    icon: "news",
    domains: ["reuters.com", "apnews.com", "bbc.", "cnn.com", "nytimes.com", "washingtonpost.com", "theguardian.com", "thehindu.com", "hindustantimes.com", "indianexpress.com"]
  },
  {
    id: "travel",
    name: "Travel Terminal",
    districtId: "travel",
    building: "Airport hotel",
    accent: "#06b6d4",
    icon: "plane",
    domains: ["booking.com", "airbnb.", "expedia.", "tripadvisor.", "maps.google.", "google.com/maps", "makemytrip.com", "agoda.com", "uber.com"]
  },
  {
    id: "games",
    name: "Arcade",
    districtId: "entertainment",
    building: "Arcade",
    accent: "#7c3aed",
    icon: "game",
    domains: ["steampowered.com", "itch.io", "roblox.com", "poki.com", "epicgames.com", "chess.com", "lichess.org"]
  },
  {
    id: "ai",
    name: "AI Studio",
    districtId: "work",
    building: "AI studio",
    accent: "#10a37f",
    icon: "spark",
    domains: ["chatgpt.com", "chat.openai.com", "openai.com", "claude.ai", "gemini.google.com", "perplexity.ai", "poe.com", "copilot.microsoft.com"]
  },
  {
    id: "general",
    name: "Townhouse",
    districtId: "readlater",
    building: "Townhouse",
    accent: "#64748b",
    icon: "tab",
    domains: []
  }
];

export const DEFAULT_DISTRICTS = [
  { id: "work", name: "Work District", icon: "briefcase", color: "#2f8de4", chromeColor: "blue", collapsed: false },
  { id: "study", name: "Study District", icon: "book", color: "#a05a2c", chromeColor: "yellow", collapsed: false },
  { id: "entertainment", name: "Entertainment District", icon: "spark", color: "#8a6df1", chromeColor: "purple", collapsed: false },
  { id: "shopping", name: "Shopping Street", icon: "shop", color: "#f59e0b", chromeColor: "orange", collapsed: false },
  { id: "social", name: "Social District", icon: "chat", color: "#ec4899", chromeColor: "pink", collapsed: false },
  { id: "travel", name: "Travel District", icon: "plane", color: "#06b6d4", chromeColor: "cyan", collapsed: false },
  { id: "readlater", name: "Read Later Park", icon: "leaf", color: "#4d9f64", chromeColor: "green", collapsed: false }
];

export const DEFAULT_SETTINGS = {
  mayorVisible: true,
  mayorFrequency: "medium",
  soundEffects: false,
  cleanupSuggestions: true,
  oldTabReminders: true,
  duplicateAlerts: true,
  categorizationEnabled: true,
  newTabEnabled: false,
  theme: "cozy",
  colorMode: "light",
  oldTabDays: 7,
  tabLimit: 15,
  notificationsEnabled: false
};

export const DEFAULT_REWARDS = {
  coins: 80,
  townLevel: 1,
  unlockedDecorations: ["oak-row", "park-benches"],
  achievements: []
};

export const DEFAULT_MISSIONS = [
  {
    id: "dupes",
    title: "Clear the Twin Buildings",
    description: "Close three duplicate tabs.",
    reward: 35,
    target: 3,
    metric: "duplicateClosed"
  },
  {
    id: "districts",
    title: "Plan the Morning Roads",
    description: "Organise five tabs into districts.",
    reward: 25,
    target: 5,
    metric: "tabsOrganized"
  },
  {
    id: "read",
    title: "Finish a Saved Article",
    description: "Restore and finish one saved reading tab.",
    reward: 20,
    target: 1,
    metric: "savedFinished"
  },
  {
    id: "session",
    title: "Save a Work Session",
    description: "Save the current browser setup.",
    reward: 30,
    target: 1,
    metric: "sessionsSaved"
  },
  {
    id: "old",
    title: "Dust the Old Shops",
    description: "Clear tabs unused for seven days.",
    reward: 40,
    target: 3,
    metric: "oldTabsCleared"
  }
];

export const DECORATIONS = [
  { id: "oak-row", name: "Tree Row", price: 0, type: "Trees" },
  { id: "park-benches", name: "Park Benches", price: 0, type: "Benches" },
  { id: "river-walk", name: "River Walk", price: 60, type: "Roads" },
  { id: "clock-tower", name: "Clock Tower", price: 120, type: "Statues" },
  { id: "fountain-plaza", name: "Fountain Plaza", price: 90, type: "Fountains" },
  { id: "streetlights", name: "Streetlights", price: 45, type: "Streetlights" },
  { id: "tram-line", name: "Tiny Tram", price: 100, type: "Vehicles" },
  { id: "winter-lights", name: "Seasonal Lights", price: 75, type: "Weather" }
];

export const REQUIRED_SCREENS = [
  "Chrome side panel",
  "Mini town",
  "Building tab list",
  "Districts",
  "Clean Town",
  "Saved sessions",
  "Daily missions",
  "Settings",
  "Empty state",
  "Error state"
];

export const STORAGE_DEFAULTS = {
  tabMeta: {},
  tabDistricts: {},
  customDistricts: [],
  sessions: [],
  archives: [],
  settings: DEFAULT_SETTINGS,
  rewards: DEFAULT_REWARDS,
  missionProgress: {},
  cleanupDraft: null,
  onboardingComplete: false
};

export function getCategoryById(id) {
  return CATEGORY_DEFINITIONS.find((category) => category.id === id) || CATEGORY_DEFINITIONS[CATEGORY_DEFINITIONS.length - 1];
}

export function getDistricts(store = {}) {
  const custom = Array.isArray(store.customDistricts) ? store.customDistricts : [];
  const overrides = store.districtOverrides || {};
  return [...DEFAULT_DISTRICTS, ...custom].map((district) => ({
    ...district,
    ...(overrides[district.id] || {})
  }));
}

export function getUrl(tab) {
  return tab?.url || tab?.pendingUrl || "";
}

export function getDomain(input) {
  const raw = typeof input === "string" ? input : getUrl(input);
  if (!raw) return "untitled";
  try {
    const url = new URL(raw);
    if (url.protocol === "chrome:" || url.protocol === "about:") {
      return `${url.protocol.replace(":", "")}:${url.hostname || url.pathname.replace("/", "") || "page"}`;
    }
    return url.hostname.replace(/^www\./, "") || "local";
  } catch {
    return raw.replace(/^https?:\/\//, "").split("/")[0].replace(/^www\./, "") || "untitled";
  }
}

export function getWebsiteName(tab) {
  const domain = getDomain(tab);
  if (domain.startsWith("chrome:")) return "Chrome";
  if (domain === "localhost" || domain === "127.0.0.1") return "Local Project";
  const first = domain.split(".")[0] || "Website";
  return first
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function normalizeUrlForDuplicate(input) {
  const raw = typeof input === "string" ? input : getUrl(input);
  if (!raw) return "empty";
  try {
    const url = new URL(raw);
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "fbclid", "gclid", "mc_cid", "mc_eid"].forEach((key) => url.searchParams.delete(key));
    url.hash = "";
    const withoutSlash = url.toString().replace(/\/$/, "");
    return withoutSlash.toLowerCase();
  } catch {
    return raw.trim().replace(/\/$/, "").toLowerCase();
  }
}

function matchesDomainRule(domain, url, needle) {
  const normalized = needle.toLowerCase();
  if (normalized.includes("/")) {
    const slashIndex = normalized.indexOf("/");
    const hostRule = normalized.slice(0, slashIndex);
    const pathRule = normalized.slice(slashIndex);
    if (!matchesDomainRule(domain, url, hostRule)) return false;
    try {
      const pathname = new URL(url).pathname.toLowerCase();
      return pathname === pathRule || pathname.startsWith(`${pathRule}/`);
    } catch {
      return url.includes(normalized);
    }
  }
  if (normalized.endsWith(".")) {
    const base = normalized.slice(0, -1);
    return domain === base || domain.startsWith(normalized) || domain.includes(`.${normalized}`);
  }
  return domain === normalized || domain.endsWith(`.${normalized}`);
}

export function categorizeTab(tab, settings = DEFAULT_SETTINGS) {
  if (settings.categorizationEnabled === false) return getCategoryById("general");
  const url = getUrl(tab).toLowerCase();
  const domain = getDomain(tab).toLowerCase();
  return CATEGORY_DEFINITIONS.find((category) => {
    if (category.id === "general") return false;
    return category.domains.some((needle) => matchesDomainRule(domain, url, needle));
  }) || getCategoryById("general");
}

export function isEmptyTab(tab) {
  const url = getUrl(tab);
  return !url || url === "about:blank" || url === "chrome://newtab/" || url === "edge://newtab/" || url === "chrome://new-tab-page/";
}

export function isBrokenTab(tab) {
  const url = getUrl(tab);
  return tab?.status === "unloaded" || url.startsWith("chrome-error://") || Boolean(tab?.discarded && !tab?.url);
}

export function formatRelativeTime(value, now = Date.now()) {
  if (!value) return "Not tracked yet";
  const diff = Math.max(0, now - Number(value));
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function formatDateTime(value) {
  if (!value) return "Not tracked yet";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function getMayorMessage(stats, settings = DEFAULT_SETTINGS) {
  if (settings.mayorVisible === false) return "";
  if (stats.duplicateTabs > 0) return `We found ${stats.duplicateTabs} duplicate tab${stats.duplicateTabs === 1 ? "" : "s"}.`;
  if (stats.audioTabs > 0) return `Audio is playing from ${stats.audioTabs} building${stats.audioTabs === 1 ? "" : "s"}.`;
  if (stats.oldTabs > 0) return `${stats.oldTabs} building${stats.oldTabs === 1 ? " looks" : "s look"} a little dusty.`;
  if (stats.totalTabs > settings.tabLimit) return `Traffic is busy with ${stats.totalTabs} open tabs.`;
  return `You currently have ${stats.totalTabs} open tab${stats.totalTabs === 1 ? "" : "s"}.`;
}

export function buildTabModel(tabs = [], store = {}) {
  const now = Date.now();
  const settings = { ...DEFAULT_SETTINGS, ...(store.settings || {}) };
  const districts = getDistricts(store);
  const districtById = Object.fromEntries(districts.map((district) => [district.id, district]));
  const meta = store.tabMeta || {};
  const duplicateCounts = new Map();
  tabs.forEach((tab) => {
    const key = normalizeUrlForDuplicate(tab);
    duplicateCounts.set(key, (duplicateCounts.get(key) || 0) + 1);
  });

  const enrichedTabs = tabs.map((tab) => {
    const category = categorizeTab(tab, settings);
    const districtId = (store.tabDistricts || {})[String(tab.id)] || category.districtId || "readlater";
    const tabMeta = meta[String(tab.id)] || meta[tab.id] || {};
    const duplicateKey = normalizeUrlForDuplicate(tab);
    const lastActive = tab.active ? now : tabMeta.lastActive || tabMeta.lastSeen || tabMeta.firstSeen || now;
    const firstSeen = tabMeta.firstSeen || now;
    const oldThreshold = Number(settings.oldTabDays || 7) * 24 * 60 * 60 * 1000;
    return {
      ...tab,
      id: tab.id,
      title: tab.title || getWebsiteName(tab),
      url: getUrl(tab),
      domain: getDomain(tab),
      websiteName: getWebsiteName(tab),
      category,
      districtId,
      district: districtById[districtId] || districtById.readlater || districts[0],
      firstSeen,
      lastSeen: tabMeta.lastSeen || now,
      lastActive,
      duplicateKey,
      isDuplicate: duplicateCounts.get(duplicateKey) > 1,
      isOld: now - lastActive > oldThreshold,
      isEmpty: isEmptyTab(tab),
      isBroken: isBrokenTab(tab),
      isLikelyHeavy: Boolean(tab.audible || ["video", "music", "social", "games"].includes(category.id)),
      memoryLabel: tab.memoryUsage ? `${Math.round(tab.memoryUsage / 1024 / 1024)} MB` : "Unavailable",
      statusLabel: tab.status === "loading" ? "Loading" : tab.discarded ? "Sleeping" : tab.active ? "Active" : "Background"
    };
  });

  const buildingMap = new Map();
  enrichedTabs.forEach((tab) => {
    const key = `${tab.districtId}:${tab.category.id}:${tab.domain}`;
    if (!buildingMap.has(key)) {
      buildingMap.set(key, {
        id: key,
        name: tab.domain.startsWith("chrome:") ? "Chrome Pages" : tab.websiteName,
        domain: tab.domain,
        category: tab.category,
        districtId: tab.districtId,
        district: tab.district,
        tabs: [],
        accent: tab.category.accent,
        faviconUrl: tab.favIconUrl || "",
        layoutIndex: buildingMap.size
      });
    }
    buildingMap.get(key).tabs.push(tab);
  });

  const buildings = Array.from(buildingMap.values()).map((building, index) => ({
    ...building,
    layoutIndex: index,
    tabCount: building.tabs.length,
    active: building.tabs.some((tab) => tab.active),
    audible: building.tabs.some((tab) => tab.audible),
    muted: building.tabs.some((tab) => tab.mutedInfo?.muted),
    pinned: building.tabs.some((tab) => tab.pinned),
    duplicate: building.tabs.some((tab) => tab.isDuplicate),
    old: building.tabs.some((tab) => tab.isOld),
    loading: building.tabs.some((tab) => tab.status === "loading"),
    broken: building.tabs.some((tab) => tab.isBroken),
    discarded: building.tabs.some((tab) => tab.discarded)
  }));

  const duplicateGroups = Array.from(
    enrichedTabs.reduce((groups, tab) => {
      const existing = groups.get(tab.duplicateKey) || [];
      existing.push(tab);
      groups.set(tab.duplicateKey, existing);
      return groups;
    }, new Map()).values()
  ).filter((group) => group.length > 1);

  const domainGroups = Array.from(
    enrichedTabs.reduce((groups, tab) => {
      const existing = groups.get(tab.domain) || [];
      existing.push(tab);
      groups.set(tab.domain, existing);
      return groups;
    }, new Map()).values()
  ).filter((group) => group.length > 1);

  const stats = {
    totalTabs: enrichedTabs.length,
    totalBuildings: buildings.length,
    duplicateTabs: duplicateGroups.reduce((count, group) => count + Math.max(0, group.length - 1), 0),
    oldTabs: enrichedTabs.filter((tab) => tab.isOld).length,
    emptyTabs: enrichedTabs.filter((tab) => tab.isEmpty).length,
    brokenTabs: enrichedTabs.filter((tab) => tab.isBroken).length,
    heavyTabs: enrichedTabs.filter((tab) => tab.isLikelyHeavy).length,
    audioTabs: enrichedTabs.filter((tab) => tab.audible).length,
    pinnedTabs: enrichedTabs.filter((tab) => tab.pinned).length,
    districtsUsed: new Set(enrichedTabs.map((tab) => tab.districtId)).size,
    savedSessions: Array.isArray(store.sessions) ? store.sessions.length : 0,
    archivedGroups: Array.isArray(store.archives) ? store.archives.length : 0,
    windows: new Set(enrichedTabs.map((tab) => tab.windowId)).size
  };

  return {
    now,
    settings,
    districts,
    tabs: enrichedTabs,
    buildings,
    duplicateGroups,
    domainGroups,
    stats
  };
}

export function getMissionProgress(model, store = {}) {
  const progress = store.missionProgress || {};
  return DEFAULT_MISSIONS.map((mission) => {
    const stored = Number(progress[mission.metric] || 0);
    let live = stored;
    if (mission.metric === "sessionsSaved") live = Math.max(stored, model.stats.savedSessions);
    if (mission.metric === "oldTabsCleared") live = Math.max(stored, model.stats.oldTabs === 0 && model.stats.totalTabs > 0 ? mission.target : stored);
    return {
      ...mission,
      progress: Math.min(mission.target, live),
      complete: live >= mission.target
    };
  });
}
