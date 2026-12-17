'use strict';

let miniActive = false;

function t(key) {
    if (typeof chrome !== 'undefined' && chrome.i18n) {
        const msg = chrome.i18n.getMessage(key);
        if (msg) return msg;
    }
    return key;
}

function enableMiniMode() {
    if (miniActive) return;
    miniActive = true;
    document.documentElement.classList.add('x-mini-mode');
    injectHomeButton();
}

function isHomeTimeline() {
    const p = location.pathname;
    return p === '/home' || p === '/' ;
}

const HOME_ICON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/></svg>';

function injectHomeButton() {
    if (document.getElementById('x-mini-home-btn')) return;

    const btn = document.createElement('button');
    btn.id = 'x-mini-home-btn';
    btn.title = t('backToHomeTitle');
    btn.innerHTML = HOME_ICON_SVG;
    btn.addEventListener('click', goHome);
    document.documentElement.appendChild(btn);

    syncHomeButton();
    // x.com is an SPA; route changes don't reload the page, so poll to sync visibility
    setInterval(syncHomeButton, 500);
}

function syncHomeButton() {
    const btn = document.getElementById('x-mini-home-btn');
    if (!btn) return;
    if (isHomeTimeline()) {
        btn.classList.remove('show');
    } else {
        btn.classList.add('show');
    }
}

function goHome() {
    // Prefer x.com's own logo link for in-SPA navigation back home
    const homeLink = document.querySelector('a[href="/home"]');
    if (homeLink) {
        homeLink.click();
        return;
    }
    if (history.length > 1) {
        history.back();
        return;
    }
    location.href = 'https://x.com/home';
}

// Only enable mini mode inside the mini window; keep the original x.com UI otherwise
try {
    chrome.runtime.sendMessage({ type: 'IS_MINI' }, function (response) {
        if (chrome.runtime.lastError) return;
        if (response && response.isMini) {
            enableMiniMode();
        }
    });
} catch (err) {
    // Ignore in non-extension contexts (e.g. opened via file://)
}