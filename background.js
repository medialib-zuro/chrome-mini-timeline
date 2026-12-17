'use strict';

const X_HOME = 'https://x.com/home';
const DEFAULTS = { width: 400, height: 680 };
const MINI_ID_KEY = 'miniWindowId';
const MENU_OPEN_MINI = 'menu-open-mini';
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

function openMiniWindow() {
    if (pending) return;
    pending = true;

    getSettings(function (settings) {
        resolveExisting(function (winId) {
            if (winId !== null) {
                chrome.windows.get(winId, function (win) {
                    if (!chrome.runtime.lastError && win) {
                        chrome.windows.update(winId, { focused: true });
                        pending = false;
                        return;
                    }
                    miniWindowId = null;
                    createMini(settings);
                });
            } else {
                createMini(settings);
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
                if (url.startsWith('https://x.com/') || url.startsWith('https://twitter.com/')) {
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

function createMini(settings) {
    chrome.windows.create(
        {
            url: X_HOME,
            type: 'popup',
            width: settings.width,
            height: settings.height,
            focused: true
        },
        createWindowCallback
    );
}

chrome.action.onClicked.addListener(function () {
    openMiniWindow();
});

function createMenus() {
    chrome.contextMenus.removeAll(function () {
        chrome.contextMenus.create({
            id: MENU_OPEN_MINI,
            title: chrome.i18n.getMessage('menuOpenMini'),
            contexts: ['action']
        });
        chrome.contextMenus.create({
            id: MENU_SETTINGS,
            title: chrome.i18n.getMessage('menuSettings'),
            contexts: ['action']
        });
    });
}

chrome.runtime.onInstalled.addListener(createMenus);

chrome.contextMenus.onClicked.addListener(function (info) {
    if (info.menuItemId === MENU_OPEN_MINI) {
        openMiniWindow();
    } else if (info.menuItemId === MENU_SETTINGS) {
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