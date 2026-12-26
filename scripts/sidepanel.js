import {
  DEFAULT_SETTINGS,
  buildTabModel,
  formatRelativeTime,
  getMayorMessage,
  getMissionProgress
} from "./data.js";
import {
  activateTab,
  archiveTabs,
  closeTabs,
  getAllTabs,
  getStore,
  groupTabsInDistrict,
  incrementReward,
  restoreSession,
  saveStorePatch,
  syncTabMetadata,
  updateTabMuted,
  updateTabPinned
} from "./chrome-api.js";

const root = document.querySelector("#sidepanel-root");
const toast = document.querySelector("#toast");

const state = {
  view: "town",
  store: null,
  tabs: [],
  model: buildTabModel([], {}),
  selectedTabId: null,
  cleanupSelection: new Set()
};

const navItems = [
  ["town", "town", "Town"],
  ["districts", "districts", "Districts"],
  ["sessions", "sessions", "Sessions"],
  ["missions", "missions", "Missions"],
  ["settings", "settings", "Settings"]
];

const buildingIcons = {
  video: "YT",
  music: "MU",
  mail: "GM",
  office: "DO",
  coding: "GH",
  research: "W",
  shopping: "$",
  social: "@",
  news: "N",
  travel: "TR",
  games: "AR",
  ai: "AI",
  general: "T"
};

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function attr(value) {
  return esc(value).replace(/`/g, "&#96;");
}

function safeColor(value, fallback = "#2f8de4") {
  return /^#[0-9a-f]{6}$/i.test(String(value)) ? value : fallback;
}

function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

let pendingRefresh = null;

function scheduleRefresh() {
  clearTimeout(pendingRefresh);
  pendingRefresh = setTimeout(async () => {
    try {
      await refreshData();
      render();
    } catch (error) {
      notify(error.message);
    }
  }, 180);
}

async function refreshData() {
  state.store = await getStore();
  state.tabs = await getAllTabs();
  await syncTabMetadata(state.tabs);
  state.store = await getStore();
  state.model = buildTabModel(state.tabs, state.store);
  document.documentElement.dataset.mode = state.model.settings.colorMode || "light";
  if (state.selectedTabId !== null && !state.model.tabs.some((tab) => String(tab.id) === String(state.selectedTabId))) {
    state.selectedTabId = null;
  }
}

function townTabs() {
  return [...state.model.tabs].sort((a, b) => {
    if (Boolean(a.active) !== Boolean(b.active)) return a.active ? -1 : 1;
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
    if (Boolean(a.audible) !== Boolean(b.audible)) return a.audible ? -1 : 1;
    if ((a.windowId || 0) !== (b.windowId || 0)) return (a.windowId || 0) - (b.windowId || 0);
    if ((a.index || 0) !== (b.index || 0)) return (a.index || 0) - (b.index || 0);
    return Number(a.id || 0) - Number(b.id || 0);
  });
}

function selectedTab() {
  return state.model.tabs.find((tab) => String(tab.id) === String(state.selectedTabId))
    || state.model.tabs.find((tab) => tab.active)
    || state.model.tabs[0]
    || null;
}

function render() {
  root.innerHTML = `
    <section class="content">
      ${renderView()}
    </section>
    ${renderBottomNav()}
  `;
}

function renderBottomNav() {
  return `
    <nav class="bottom-nav" aria-label="TabTown navigation">
      ${navItems.map(([view, icon, label]) => `
        <button class="nav-item ${state.view === view ? "active" : ""}" data-action="nav" data-view="${attr(view)}">
          <span class="nav-symbol ${attr(icon)}" aria-hidden="true"></span>
          <span>${esc(label)}</span>
        </button>
      `).join("")}
    </nav>
  `;
}

function renderView() {
  if (state.view === "districts") return renderDistricts();
  if (state.view === "sessions") return renderSessions();
  if (state.view === "missions") return renderMissions();
  if (state.view === "settings") return renderSettings();
  if (state.view === "clean") return renderCleanTown();
  if (!state.model.tabs.length) return renderEmptyTown();
  return renderTown();
}

function renderTown() {
  return `
    ${renderMayorCard()}
    ${renderCityPreview()}
    ${renderStats()}
    <div class="action-row">
      <button class="secondary-button warning" data-action="clean-town">Clean Town</button>
      <button class="primary-button" data-action="save-session">Save Session</button>
    </div>
    ${state.selectedTabId !== null ? renderSelectedTab() : renderTownOverview()}
  `;
}

function renderMayorCard() {
  if (state.model.settings.mayorVisible === false) return "";
  return `
    <section class="mayor-card card">
      <div>
        <h2>Good day, Mayor.</h2>
        <p>${esc(getMayorMessage(state.model.stats, state.model.settings))}</p>
      </div>
      <div class="mayor" aria-hidden="true"></div>
    </section>
  `;
}

function renderCityPreview() {
  const tabs = townTabs();
  const rows = Math.max(1, Math.ceil(tabs.length / 3));
  const townHeight = Math.max(272, rows * 86 + 104);
  return `
    <section class="city-card card" style="--town-height:${townHeight}px">
      <span class="city-decor road-one"></span>
      <span class="city-decor road-two"></span>
      ${renderRoadGrid(rows)}
      <span class="city-decor river"></span>
      <span class="city-decor bridge"></span>
      <span class="city-decor fountain"></span>
      <span class="city-decor hills hill-one"></span>
      <span class="city-decor hills hill-two"></span>
      <span class="city-decor plaza"></span>
      <span class="city-decor garden garden-one"></span>
      <span class="city-decor garden garden-two"></span>
      <span class="city-decor tree" style="left:22px;top:54px"></span>
      <span class="city-decor tree" style="left:296px;top:84px"></span>
      <span class="city-decor tree" style="left:42px;top:205px"></span>
      <span class="city-decor tree" style="left:236px;top:196px"></span>
      <span class="city-decor tiny-house" style="left:18px;top:158px"></span>
      <span class="city-decor tiny-house" style="right:30px;top:164px"></span>
      <span class="city-decor lamp" style="left:33px;top:125px"></span>
      <span class="city-decor lamp" style="left:282px;top:126px"></span>
      <span class="city-decor bench" style="left:244px;top:104px"></span>
      <span class="city-decor cart" style="left:70px;top:208px"></span>
      <span class="city-decor kiosk" style="left:108px;top:93px"></span>
      <span class="city-decor citizen citizen-one"></span>
      <span class="city-decor citizen citizen-two"></span>
      <span class="city-decor tram"></span>
      <div class="city-topline">
        <h2>Mini city</h2>
        <span class="building-count-note">${tabs.length} building${tabs.length === 1 ? "" : "s"}</span>
      </div>
      <div class="mini-buildings">
        ${tabs.map((tab, index) => renderBuilding(tab, index)).join("")}
      </div>
    </section>
  `;
}

function renderRoadGrid(rows) {
  if (rows < 2) return "";
  return Array.from({ length: rows - 1 }, (_, index) => `
    <span class="city-decor road-extra" style="--road-top:${223 + (index * 86)}px"></span>
  `).join("");
}

function renderBuilding(tab, index = 0) {
  const selected = String(state.selectedTabId) === String(tab.id);
  const label = tabLabel(tab);
  const [x, y, z, scale] = citySpot(index);
  const showOld = state.model.settings.oldTabReminders !== false && tab.isOld;
  const showDupe = state.model.settings.duplicateAlerts !== false && tab.isDuplicate;
  return `
    <button class="building-button type-${attr(tab.category.id)} ${selected ? "selected" : ""} ${tab.active ? "active" : ""} ${showOld ? "old" : ""}"
      data-action="building"
      data-tab-id="${attr(tab.id)}"
      style="--accent:${safeColor(tab.category.accent)}; --x:${x}; --y:${y}px; --z:${z}; --scale:${scale}"
      title="${attr(`${label} - ${tab.title}`)}">
      <span class="building-plot"></span>
      <span class="badge">1</span>
      <span class="building-body">
        <span class="building-side left"></span>
        <span class="building-side right"></span>
        <span class="building-roof"></span>
        <span class="building-addon"></span>
        <span class="window-row top"></span>
        <span class="window-row mid"></span>
        <span class="building-door"></span>
        <span class="building-icon">${esc(tabBuildingIcon(tab))}</span>
        <span class="building-sign"></span>
      </span>
      <span class="building-label">${esc(label)}</span>
      <span class="building-pips">
        ${tab.audible ? `<span class="pip audio">AU</span>` : ""}
        ${tab.pinned ? `<span class="pip pin">P</span>` : ""}
        ${showDupe ? `<span class="pip dupe">D</span>` : ""}
      </span>
    </button>
  `;
}

function citySpot(index = 0) {
  const columns = ["5%", "37%", "68%"];
  const row = Math.floor(index / columns.length);
  const column = index % columns.length;
  const stagger = [7, -4, 9];
  const scales = ["0.96", "1.02", "0.96"];
  return [columns[column], 34 + (row * 86) + stagger[column], String(3 + row * 3 + column), scales[column]];
}

function tabLabel(tab) {
  const domain = String(tab.domain || "").toLowerCase();
  const title = String(tab.title || "");
  const knownDomains = {
    "chatgpt.com": "ChatGPT",
    "chat.openai.com": "ChatGPT",
    "openai.com": "OpenAI",
    "chromewebstore.google.com": "Chrome Store",
    "mail.google.com": "Gmail",
    "docs.google.com": "Docs",
    "drive.google.com": "Drive",
    "sheets.google.com": "Sheets",
    "slides.google.com": "Slides",
    "calendar.google.com": "Calendar",
    "github.com": "GitHub",
    "youtube.com": "YouTube",
    "music.youtube.com": "YT Music",
    "spotify.com": "Spotify",
    "notion.so": "Notion",
    "wikipedia.org": "Wikipedia",
    "instagram.com": "Instagram",
    "amazon.com": "Amazon"
  };
  const domainMatch = Object.entries(knownDomains).find(([needle]) => domain === needle || domain.endsWith(`.${needle}`));
  if (domainMatch) return domainMatch[1];
  if (domain.startsWith("chrome:")) {
    if (domain.includes("newtab")) return "New Tab";
    if (domain.includes("extensions")) return "Extensions";
    if (domain.includes("settings")) return "Settings";
    return "Chrome";
  }
  if (title.includes("Google Search")) return "Google";
  return tab.websiteName || tab.domain || "Tab";
}

function tabBuildingIcon(tab) {
  if (tab.category.id === "general") return initials(tabLabel(tab));
  return buildingIcons[tab.category.id] || initials(tabLabel(tab));
}

function initials(value) {
  const parts = String(value || "Tab").replace(/[^a-z0-9 ]/gi, " ").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "T";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function renderTownOverview() {
  return `
    ${renderDistrictSummary()}
    ${renderMissionSummary()}
  `;
}

function renderDistrictSummary() {
  const counts = new Map(state.model.districts.map((district) => [district.id, 0]));
  state.model.tabs.forEach((tab) => counts.set(tab.districtId, (counts.get(tab.districtId) || 0) + 1));
  const activeDistricts = state.model.districts
    .map((district) => ({ district, count: counts.get(district.id) || 0 }))
    .filter((item) => item.count > 0)
    .slice(0, 5);
  return `
    <section class="panel-section card">
      <div class="section-head tight">
        <div>
          <h2>Your Districts</h2>
          <p>Grouped Chrome tabs at a glance.</p>
        </div>
        <button class="link-button" data-action="nav" data-view="districts">View all</button>
      </div>
      <div class="compact-list district-preview">
        ${activeDistricts.length ? activeDistricts.map(({ district, count }) => `
          <article class="list-row district-row preview-row">
            <span class="district-dot" style="--district-color:${safeColor(district.color)}">${esc(district.name[0] || "D")}</span>
            <div class="row-title">
              <strong>${esc(district.name)}</strong>
            </div>
            <span class="district-buildings">${renderTinyBuildingStrip(district.id)}</span>
            <strong class="row-count">${count}</strong>
          </article>
        `).join("") : renderMiniEmpty("No active districts yet.", "Move buildings into districts to organise the town.")}
      </div>
    </section>
  `;
}

function renderTinyBuildingStrip(districtId) {
  const tabs = state.model.tabs.filter((tab) => tab.districtId === districtId).slice(0, 5);
  return tabs.map((tab) => `<span class="mini-chip" style="--chip-color:${safeColor(tab.category.accent)}"></span>`).join("");
}

function renderMissionSummary() {
  const mission = getMissionProgress(state.model, state.store).find((item) => !item.complete) || getMissionProgress(state.model, state.store)[0];
  const progress = Math.round((mission.progress / mission.target) * 100);
  return `
    <section class="panel-section card mission-compact">
      <div class="section-head tight">
        <div>
          <h2>Today's Mission</h2>
          <p>${esc(mission.description)}</p>
        </div>
        <span class="pill">${mission.progress}/${mission.target}</span>
      </div>
      <div class="progress" style="--progress:${progress}%"><span></span></div>
      <p class="reward-line">Reward: ${mission.reward} coins</p>
    </section>
  `;
}

function renderStats() {
  const stats = state.model.stats;
  return `
    <section class="stats-grid">
      <article class="stat-card card"><strong>${stats.totalTabs}</strong><span>Open Tabs</span></article>
      <article class="stat-card card"><strong>${stats.duplicateTabs}</strong><span>Duplicates</span></article>
      <article class="stat-card card"><strong>${stats.oldTabs}</strong><span>Old Tabs</span></article>
    </section>
  `;
}

function renderSelectedTab() {
  const tab = selectedTab();
  if (!tab) return "";
  const label = tabLabel(tab);
  return `
    <section class="panel-section card">
      <div class="section-head">
        <div>
          <h2>${esc(label)}</h2>
          <p>${esc(tab.category.name)} · ${esc(tab.domain)}</p>
        </div>
        <span class="pill ${tab.active ? "good" : ""}">${tab.active ? "Active" : "1 tab"}</span>
      </div>
      <div class="compact-list">
        ${renderTabRow(tab)}
      </div>
    </section>
  `;
}

function renderTabRow(tab) {
  return `
    <article class="list-row">
      <div class="row-title">
        <strong title="${attr(tab.title)}">${esc(tab.title)}</strong>
        <span title="${attr(tab.url)}">${esc(tab.domain)} · ${esc(formatRelativeTime(tab.lastActive))}</span>
        <div class="pill-row">
          ${tab.active ? `<span class="pill good">Active</span>` : ""}
          ${tab.audible ? `<span class="pill warn">Audio</span>` : ""}
          ${state.model.settings.duplicateAlerts !== false && tab.isDuplicate ? `<span class="pill danger">Dupe</span>` : ""}
          ${state.model.settings.oldTabReminders !== false && tab.isOld ? `<span class="pill warn">Old</span>` : ""}
        </div>
      </div>
      <div class="row-actions">
        <button class="tiny-icon" data-action="open-tab" data-tab-id="${attr(tab.id)}" title="Open">O</button>
        <button class="tiny-icon" data-action="pin-tab" data-tab-id="${attr(tab.id)}" title="${tab.pinned ? "Unpin" : "Pin"}">P</button>
        <button class="tiny-icon" data-action="mute-tab" data-tab-id="${attr(tab.id)}" title="${tab.mutedInfo?.muted ? "Unmute" : "Mute"}">M</button>
        <button class="tiny-icon" data-action="close-tab" data-tab-id="${attr(tab.id)}" title="Close">X</button>
      </div>
    </article>
  `;
}

function renderDistricts() {
  const counts = new Map(state.model.districts.map((district) => [district.id, 0]));
  state.model.tabs.forEach((tab) => counts.set(tab.districtId, (counts.get(tab.districtId) || 0) + 1));
  const tab = selectedTab();
  return `
    <section class="panel-section card">
      <div class="section-head">
        <div>
          <h2>Districts</h2>
          <p>Move the selected tab building into a Chrome tab group.</p>
        </div>
      </div>
      <div class="compact-list">
        ${state.model.districts.map((district) => `
          <article class="list-row district-row">
            <span class="district-dot" style="--district-color:${safeColor(district.color)}">${esc(district.name[0] || "D")}</span>
            <div class="row-title">
              <strong>${esc(district.name)}</strong>
              <span>${counts.get(district.id) || 0} tabs</span>
            </div>
            <button class="small-button" data-action="move-tab" data-district-id="${attr(district.id)}" ${tab ? "" : "disabled"}>Move</button>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function renderSessions() {
  const sessions = state.store.sessions || [];
  return `
    <section class="panel-section card">
      <div class="section-head">
        <div>
          <h2>Sessions</h2>
          <p>Save and restore lightweight workspaces.</p>
        </div>
        <button class="small-button" data-action="save-session">Save</button>
      </div>
      ${sessions.length ? `
        <div class="compact-list">
          ${sessions.slice(0, 8).map((session) => `
            <article class="list-row">
              <div class="row-title">
                <strong>${esc(session.name)}</strong>
                <span>${session.tabCount} tabs · ${new Date(session.createdAt).toLocaleDateString()}</span>
              </div>
              <div class="row-actions">
                <button class="tiny-icon" data-action="restore-session" data-session-id="${attr(session.id)}" title="Restore">R</button>
                <button class="tiny-icon" data-action="delete-session" data-session-id="${attr(session.id)}" title="Delete">X</button>
              </div>
            </article>
          `).join("")}
        </div>
      ` : renderMiniEmpty("No saved sessions yet.", "Save this browsing setup when it is useful.")}
    </section>
  `;
}

function renderMissions() {
  const missions = getMissionProgress(state.model, state.store).slice(0, 4);
  return `
    <section class="panel-section card">
      <div class="section-head">
        <div>
          <h2>Missions</h2>
          <p>${state.store.rewards.coins} coins · Town level ${state.store.rewards.townLevel}</p>
        </div>
      </div>
      <div class="compact-list">
        ${missions.map((mission) => {
          const progress = Math.round((mission.progress / mission.target) * 100);
          return `
            <article class="mission-card">
              <div class="section-head">
                <div>
                  <h2>${esc(mission.title)}</h2>
                  <p>${esc(mission.description)}</p>
                </div>
                <span class="pill">${mission.reward} coins</span>
              </div>
              <div class="progress" style="--progress:${progress}%"><span></span></div>
              <p class="eyebrow">${mission.progress}/${mission.target}</p>
            </article>
          `;
        }).join("")}
      </div>
    </section>
  `;
}

function renderSettings() {
  const settings = state.model.settings;
  const rows = [
    ["mayorVisible", "Mayor greeting", "Show the helper at the top."],
    ["duplicateAlerts", "Duplicate badges", "Mark repeated pages."],
    ["oldTabReminders", "Old-tab reminders", "Dusty visual state for inactive tabs."],
    ["cleanupSuggestions", "Cleanup suggestions", "Keep Clean Town recommendations visible."],
    ["colorMode", "Night mode", "Use the dark side-panel theme."]
  ];
  return `
    <section class="panel-section card">
      <div class="section-head">
        <div>
          <h2>Settings</h2>
          <p>Local tab data only. Page contents are not read.</p>
        </div>
      </div>
      ${rows.map(([key, title, desc]) => {
        const checked = key === "colorMode" ? settings.colorMode === "dark" : Boolean(settings[key]);
        return `
          <article class="setting-row">
            <div class="row-title">
              <strong>${esc(title)}</strong>
              <span>${esc(desc)}</span>
            </div>
            <label class="switch" aria-label="${attr(title)}">
              <input type="checkbox" data-setting="${attr(key)}" ${checked ? "checked" : ""}>
              <span></span>
            </label>
          </article>
        `;
      }).join("")}
    </section>
  `;
}

const CLEANUP_LIMIT = 10;

function visibleCleanupCandidates() {
  return cleanupCandidates().slice(0, CLEANUP_LIMIT);
}

function renderCleanTown() {
  const allCandidates = cleanupCandidates();
  const candidates = allCandidates.slice(0, CLEANUP_LIMIT);
  const candidateIds = new Set(candidates.map((tab) => String(tab.id)));
  for (const id of state.cleanupSelection) {
    if (!candidateIds.has(id)) state.cleanupSelection.delete(id);
  }
  const description = allCandidates.length > candidates.length
    ? `Showing ${candidates.length} of ${allCandidates.length} duplicates or old tabs. Nothing closes automatically.`
    : "Select duplicates or old tabs. Nothing closes automatically.";
  return `
    <section class="panel-section card">
      <div class="section-head">
        <div>
          <h2>Clean Town</h2>
          <p>${esc(description)}</p>
        </div>
        <button class="small-button" data-action="back-town">Town</button>
      </div>
      ${candidates.length ? `
        <div class="compact-list">
          ${candidates.map((tab) => `
            <article class="list-row">
              <label class="row-title">
                <strong>${esc(tab.title)}</strong>
                <span>${esc(tab.isDuplicate ? "Duplicate" : tab.isOld ? "Old tab" : "Review")} · ${esc(tab.domain)}</span>
              </label>
              <input type="checkbox" data-clean-check="${attr(tab.id)}" ${state.cleanupSelection.has(String(tab.id)) ? "checked" : ""}>
            </article>
          `).join("")}
        </div>
        <div class="action-row" style="margin-top:10px;margin-bottom:0">
          <button class="secondary-button" data-action="archive-selected">Archive</button>
          <button class="primary-button" data-action="close-selected">Close</button>
        </div>
      ` : renderMiniEmpty("The town is tidy.", "No duplicate or old tabs need review right now.")}
    </section>
  `;
}

function cleanupCandidates() {
  const duplicateGroups = new Map();
  state.model.tabs.forEach((tab) => {
    if (!tab.isDuplicate) return;
    const list = duplicateGroups.get(tab.duplicateKey) || [];
    list.push(tab);
    duplicateGroups.set(tab.duplicateKey, list);
  });
  const duplicates = [];
  duplicateGroups.forEach((tabs) => {
    const keeper = tabs.find((tab) => tab.active) || tabs.find((tab) => tab.pinned) || tabs[0];
    tabs.forEach((tab) => {
      if (tab.id !== keeper.id) duplicates.push(tab);
    });
  });
  const oldTabs = state.model.tabs.filter((tab) => tab.isOld && !duplicates.some((dupe) => dupe.id === tab.id));
  return [...duplicates, ...oldTabs];
}

function renderEmptyTown() {
  return `
    <section class="empty-state card">
      <div class="app-logo" aria-hidden="true"><span></span></div>
      <h2>No tabs in town yet.</h2>
      <p>Open browser tabs and they will appear here as compact buildings.</p>
      <button class="primary-button" data-action="refresh">Refresh</button>
    </section>
  `;
}

function renderMiniEmpty(title, message) {
  return `
    <article class="list-row">
      <div class="row-title">
        <strong>${esc(title)}</strong>
        <span>${esc(message)}</span>
      </div>
    </article>
  `;
}

function tabById(tabId) {
  return state.model.tabs.find((tab) => String(tab.id) === String(tabId));
}

async function saveSession() {
  const now = new Date();
  const name = `TabTown ${now.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
  const session = {
    id: `session-${Date.now()}`,
    name,
    createdAt: Date.now(),
    tabCount: state.model.tabs.length,
    districts: Array.from(new Set(state.model.tabs.map((tab) => tab.districtId))).filter(Boolean),
    tabs: state.model.tabs.map((tab) => ({
      title: tab.title,
      url: tab.url,
      favIconUrl: tab.favIconUrl || "",
      domain: tab.domain,
      districtId: tab.districtId,
      windowId: tab.windowId,
      categoryId: tab.category.id
    }))
  };
  await saveStorePatch({ sessions: [session, ...state.store.sessions].slice(0, 30) });
  await incrementReward("sessionsSaved", 1, 25);
  await refreshData();
  notify("Session saved.");
}

async function moveSelectedTab(districtId) {
  const tab = selectedTab();
  if (!tab) return;
  const district = state.model.districts.find((item) => item.id === districtId);
  if (!district) return;
  const tabIds = [tab.id];
  await groupTabsInDistrict(tabIds, district);
  const tabDistricts = { ...(state.store.tabDistricts || {}) };
  tabIds.forEach((tabId) => {
    tabDistricts[String(tabId)] = districtId;
  });
  await saveStorePatch({ tabDistricts });
  await incrementReward("tabsOrganized", 1, 3);
  await refreshData();
  render();
  notify(`Moved to ${district.name}.`);
}

async function handleBuilding(tabId) {
  const tab = tabById(tabId);
  if (!tab) return;
  state.selectedTabId = tab.id;
  await activateTab(tab);
  await refreshData();
  render();
}

async function handleAction(button) {
  const action = button.dataset.action;
  if (action === "nav") {
    state.view = button.dataset.view;
    render();
    return;
  }
  if (action === "refresh") {
    await refreshData();
    render();
    notify("Town refreshed.");
    return;
  }
  if (action === "building") {
    await handleBuilding(button.dataset.tabId);
    return;
  }
  if (action === "open-tab") {
    const tab = tabById(button.dataset.tabId);
    if (tab) {
      state.selectedTabId = tab.id;
      await activateTab(tab);
      await refreshData();
      render();
    }
    return;
  }
  if (action === "pin-tab") {
    const tab = tabById(button.dataset.tabId);
    if (tab) await updateTabPinned(tab.id, !tab.pinned);
    await refreshData();
    render();
    return;
  }
  if (action === "mute-tab") {
    const tab = tabById(button.dataset.tabId);
    if (tab) await updateTabMuted(tab.id, !tab.mutedInfo?.muted);
    await refreshData();
    render();
    return;
  }
  if (action === "close-tab") {
    await closeTabs(Number(button.dataset.tabId));
    await refreshData();
    render();
    return;
  }
  if (action === "clean-town") {
    state.cleanupSelection = new Set(visibleCleanupCandidates().map((tab) => String(tab.id)));
    state.view = "clean";
    render();
    return;
  }
  if (action === "back-town") {
    state.view = "town";
    render();
    return;
  }
  if (action === "save-session") {
    await saveSession();
    render();
    return;
  }
  if (action === "move-tab") {
    await moveSelectedTab(button.dataset.districtId);
    return;
  }
  if (action === "restore-session") {
    const session = state.store.sessions.find((item) => item.id === button.dataset.sessionId);
    if (!session) return;
    const restored = await restoreSession(session);
    notify(restored ? "Session restore requested." : "Nothing to restore in this session.");
    return;
  }
  if (action === "delete-session") {
    await saveStorePatch({ sessions: state.store.sessions.filter((session) => session.id !== button.dataset.sessionId) });
    await refreshData();
    render();
    return;
  }
  if (action === "archive-selected" || action === "close-selected") {
    const allowedIds = new Set(visibleCleanupCandidates().map((tab) => String(tab.id)));
    const selectedTabs = Array.from(state.cleanupSelection)
      .filter((id) => allowedIds.has(id))
      .map(tabById)
      .filter(Boolean);
    if (!selectedTabs.length) return;
    await archiveTabs(selectedTabs, action === "close-selected" ? "Clean Town safety archive" : "Saved from Clean Town");
    if (action === "close-selected") {
      await closeTabs(selectedTabs.map((tab) => tab.id));
      await incrementReward("duplicateClosed", selectedTabs.filter((tab) => tab.isDuplicate).length, selectedTabs.length * 5);
      await incrementReward("oldTabsCleared", selectedTabs.filter((tab) => tab.isOld).length, 0);
    }
    state.cleanupSelection.clear();
    await refreshData();
    state.view = "town";
    render();
    notify(action === "close-selected" ? "Tabs archived and closed." : "Tabs archived.");
  }
}

root.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  try {
    await handleAction(button);
  } catch (error) {
    notify(error.message);
  }
});

root.addEventListener("change", async (event) => {
  const target = event.target;
  try {
    if (target.matches("[data-clean-check]")) {
      const tabId = String(target.dataset.cleanCheck);
      if (target.checked) state.cleanupSelection.add(tabId);
      else state.cleanupSelection.delete(tabId);
    }
    if (target.matches("[data-setting]")) {
      const key = target.dataset.setting;
      const settings = { ...DEFAULT_SETTINGS, ...(state.store.settings || {}) };
      if (key === "colorMode") settings.colorMode = target.checked ? "dark" : "light";
      else settings[key] = target.checked;
      await saveStorePatch({ settings });
      await refreshData();
      render();
      notify("Setting updated.");
    }
  } catch (error) {
    notify(error.message);
  }
});

function attachLiveTabListeners() {
  const tabs = globalThis.chrome?.tabs;
  if (!globalThis.chrome?.runtime?.id || !tabs) return;
  tabs.onCreated?.addListener(scheduleRefresh);
  tabs.onRemoved?.addListener(scheduleRefresh);
  tabs.onActivated?.addListener(scheduleRefresh);
  tabs.onMoved?.addListener(scheduleRefresh);
  tabs.onAttached?.addListener(scheduleRefresh);
  tabs.onDetached?.addListener(scheduleRefresh);
  tabs.onReplaced?.addListener(scheduleRefresh);
  tabs.onUpdated?.addListener((_tabId, changeInfo) => {
    if (
      changeInfo.status
      || changeInfo.url
      || changeInfo.title
      || Object.prototype.hasOwnProperty.call(changeInfo, "audible")
      || Object.prototype.hasOwnProperty.call(changeInfo, "pinned")
      || Object.prototype.hasOwnProperty.call(changeInfo, "mutedInfo")
    ) {
      scheduleRefresh();
    }
  });
  globalThis.chrome.windows?.onFocusChanged?.addListener(scheduleRefresh);
}

attachLiveTabListeners();

refreshData().then(render).catch((error) => {
  root.innerHTML = `
    <section class="empty-state card">
      <div class="app-logo" aria-hidden="true"><span></span></div>
      <h2>TabTown could not open.</h2>
      <p>${esc(error.message)}</p>
    </section>
  `;
});
