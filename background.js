'use strict';

importScripts('sites.js');

const DEFAULT_SITE_ID = 'x';
const getSiteById = (id) => SITES.find((s) => s.id === id) || SITES[0];

const DEFAULTS = { width: 400, height: 680, defaultSite: DEFAULT_SITE_ID };
const MINI_ID_KEY = 'miniWindowId';
const MENU_OPEN_MINI = 'menu-open-mini';
const MENU_SITE_PREFIX = 'menu-site:';
const MENU_SETTINGS = 'menu-settings';

let miniWindowId = null;
let pending = false;

function getSettings(cb) {
    chrome.storage.local.get(DEFAULTS, cb);
}

function readStoredId(cb) {
    chrome.storage.local.get(MINI_ID_KEY, function (r) {
        cb(typeof r[MINI_ID_KEY] === 'number' ? r[MINI_ID_KEY] : null);
    });
}

function writeStoredId(id) {
    chrome.storage.local.set({ [MINI_ID_KEY]: id });
}

function clearStoredId() {
    chrome.storage.local.remove(MINI_ID_KEY);
}

function openMiniWindow(url) {
    if (pending) return;
    pending = true;

    getSettings(function (settings) {
        resolveExisting(function (winId) {
            if (winId !== null) {
                chrome.windows.get(winId, { populate: true }, function (win) {
                    if (!chrome.runtime.lastError && win) {
                        const tab = (win.tabs || [])[0];
                        if (url && tab && tab.url !== url) {
                            chrome.tabs.update(tab.id, { url: url });
                        }
                        chrome.windows.update(winId, { focused: true });
                        pending = false;
                        return;
                    }
                    miniWindowId = null;
                    createMini(settings, url);
                });
            } else {
                createMini(settings, url);
            }
        });
    });
}

function resolveExisting(cb) {
    if (miniWindowId !== null) {
        cb(miniWindowId);
        return;
    }
    readStoredId(function (stored) {
        if (stored !== null) {
            miniWindowId = stored;
            cb(stored);
            return;
        }
        findExistingMini(cb);
    });
}

function findExistingMini(cb) {
    chrome.windows.getAll({ windowTypes: ['popup'], populate: true }, function (windows) {
        if (chrome.runtime.lastError) {
            cb(null);
            return;
        }
        for (let i = 0; i < windows.length; i++) {
            const win = windows[i];
            const tabs = win.tabs || [];
            for (let j = 0; j < tabs.length; j++) {
                const url = tabs[j].url || '';
                if (SITES.some((s) => s.matchPrefixes.some((p) => url.startsWith(p)))) {
                    miniWindowId = win.id;
                    writeStoredId(win.id);
                    cb(win.id);
                    return;
                }
            }
        }
        cb(null);
    });
}

function createWindowCallback(win) {
    pending = false;
    if (chrome.runtime.lastError || !win) {
        console.warn('Failed to create mini window:', chrome.runtime.lastError);
        return;
    }
    miniWindowId = win.id;
    writeStoredId(win.id);
}

function createMini(settings, url) {
    chrome.windows.create(
        {
            url: url,
            type: 'popup',
            width: settings.width,
            height: settings.height,
            focused: true
        },
        createWindowCallback
    );
}

chrome.action.onClicked.addListener(function () {
    getSettings(function (settings) {
        openMiniWindow(getSiteById(settings.defaultSite || DEFAULT_SITE_ID).url);
    });
});

function createMenus() {
    chrome.contextMenus.removeAll(function () {
        chrome.contextMenus.create({
            id: MENU_OPEN_MINI,
            title: chrome.i18n.getMessage('menuOpenMini'),
            contexts: ['action']
        });
        SITES.forEach(function (site) {
            chrome.contextMenus.create({
                id: MENU_SITE_PREFIX + site.id,
                title: site.name,
                parentId: MENU_OPEN_MINI,
                contexts: ['action']
            });
        });
        chrome.contextMenus.create({
            id: MENU_SETTINGS,
            title: chrome.i18n.getMessage('menuSettings'),
            contexts: ['action']
        });
    });
}

chrome.runtime.onInstalled.addListener(createMenus);
createMenus();

chrome.contextMenus.onClicked.addListener(function (info) {
    const id = String(info.menuItemId);
    if (id.indexOf(MENU_SITE_PREFIX) === 0) {
        const site = getSiteById(id.slice(MENU_SITE_PREFIX.length));
        if (site) openMiniWindow(site.url);
        return;
    }
    if (info.menuItemId === MENU_SETTINGS) {
        chrome.runtime.openOptionsPage();
    }
});

chrome.windows.onRemoved.addListener(function (windowId) {
    if (windowId === miniWindowId) {
        miniWindowId = null;
        clearStoredId();
        return;
    }
    readStoredId(function (stored) {
        if (stored === windowId) {
            miniWindowId = null;
            clearStoredId();
        }
    });
});

chrome.storage.onChanged.addListener(function (changes, area) {
    if (area !== 'local' || changes[MINI_ID_KEY]) return;
    getSettings(function (settings) {
        readStoredId(function (stored) {
            if (stored === null) return;
            chrome.windows.get(stored, function (win) {
                if (chrome.runtime.lastError || !win) return;
                chrome.windows.update(stored, {
                    width: settings.width,
                    height: settings.height
                });
            });
        });
    });
});

chrome.runtime.onMessage.addListener(function (message, sender, sendResponse) {
    if (message && message.type === 'IS_MINI') {
        const winId = sender.tab ? sender.tab.windowId : null;
        if (winId !== null) {
            readStoredId(function (stored) {
                sendResponse({ isMini: winId === stored || winId === miniWindowId });
            });
        } else {
            sendResponse({ isMini: false });
        }
        return true;
    }
});