# TabTown

TabTown is a compact Manifest V3 Chrome side-panel extension that turns currently open browser tabs into a small docked town. Each category building is backed by real tab data, and the side panel lets users open, close, pin, mute, group, archive, save, restore, and clean tabs without reading page contents.

## Load locally

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Choose Load unpacked.
4. Select this `TabTown` folder (for example, `/home/rowena001/dev/TabTown`).
5. Click the TabTown toolbar icon. Chrome opens TabTown in the right-side panel.

## Files

- `manifest.json` declares the MV3 extension, side panel, service worker, local storage, and tab-management permissions.
- `sidepanel.html`, `styles/sidepanel.css`, `scripts/sidepanel.js` implement the compact Chrome side-panel experience.
- `scripts/data.js` contains categorisation, districts, missions, rewards, screen inventory, and tab-model helpers.
- `scripts/chrome-api.js` wraps Chrome tab, group, storage, session, archive, and permission APIs.
- `scripts/generate-icons.mjs` regenerates the PNG toolbar icons in `assets/`.
- `service-worker.js` tracks tab lifecycle metadata, action badge count, and opens the side panel from the toolbar action.
- `assets/` contains the generated PNG extension icons (`icon-16.png` to `icon-128.png`) and reusable SVG brand assets (`mayor.svg`, `tabtown-mark.svg`).

## Privacy

TabTown stores data locally with `chrome.storage.local`. This local prototype declares `sidePanel`, `storage`, `tabs`, `tabGroups`, and `sessions` so Chrome can load the docked tab manager directly. It does not request host permissions, inject content scripts, read page contents, access passwords or messages, or sell browsing data.

## Current implementation notes

- Chrome does not expose reliable per-tab memory usage to ordinary extensions, so memory-heavy review uses local heuristics and shows exact memory only if a browser-provided field exists.
- Tab opened and last-active times are tracked from the moment TabTown observes tabs, because Chrome does not provide historical opened timestamps for existing tabs.
