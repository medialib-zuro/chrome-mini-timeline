'use strict';

let miniActive = false;
let currentSite = null;

function t(key) {
    if (typeof chrome !== 'undefined' && chrome.i18n) {
        const msg = chrome.i18n.getMessage(key);
        if (msg) return msg;
    }
    return key;
}

function detectSite() {
    return SITES.find((s) => s.matchPrefixes.some((p) => location.href.indexOf(p) === 0)) || null;
}

function enableMiniMode() {
    if (miniActive) return;
    miniActive = true;
    if (currentSite && currentSite.id === 'x') {
        document.documentElement.classList.add('x-mini-mode');
    }
    injectHomeButton();
}

function siteHomePath() {
    if (!currentSite) return '/';
    try {
        return new URL(currentSite.url).pathname;
    } catch (err) {
        return '/';
    }
}

function isHome() {
    const p = location.pathname;
    if (currentSite && currentSite.id === 'x') {
        return p === '/home' || p === '/';
    }
    return p === '/' || p === siteHomePath();
}

const HOME_ICON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/></svg>';

const dragState = { startX: 0, startY: 0, elLeft: 0, elTop: 0, activeId: null, moved: false, ignoreClick: false };

function setupButtonDrag(btn) {
    btn.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        dragState.startX = e.clientX;
        dragState.startY = e.clientY;
        dragState.moved = false;
        dragState.activeId = e.pointerId;
        btn.setPointerCapture(e.pointerId);
        const rect = btn.getBoundingClientRect();
        dragState.elLeft = rect.left;
        dragState.elTop = rect.top;
    });

    btn.addEventListener('pointermove', function (e) {
        if (dragState.activeId !== e.pointerId) return;
        const dx = e.clientX - dragState.startX;
        const dy = e.clientY - dragState.startY;
        if (!dragState.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
        if (!dragState.moved) {
            dragState.moved = true;
            btn.classList.add('dragging');
            btn.style.right = 'auto';
            btn.style.left = dragState.elLeft + 'px';
            btn.style.top = dragState.elTop + 'px';
            btn.style.transform = 'none';
        }
        const nextLeft = Math.max(0, Math.min(window.innerWidth - btn.offsetWidth, dragState.elLeft + dx));
        const nextTop = Math.max(0, Math.min(window.innerHeight - btn.offsetHeight, dragState.elTop + dy));
        btn.style.left = nextLeft + 'px';
        btn.style.top = nextTop + 'px';
    });

    btn.addEventListener('pointerup', function (e) {
        if (dragState.activeId !== e.pointerId) return;
        dragState.activeId = null;
        if (dragState.moved) {
            dragState.ignoreClick = true;
        }
        btn.classList.remove('dragging');
        try {
            btn.releasePointerCapture(e.pointerId);
        } catch (err) {
            // ignore
        }
        setTimeout(function () {
            dragState.ignoreClick = false;
        }, 0);
    });
}

function injectHomeButton() {
    if (document.getElementById('x-mini-home-btn')) return;

    const btn = document.createElement('button');
    btn.id = 'x-mini-home-btn';
    btn.title = t('backToHomeTitle');
    btn.innerHTML = HOME_ICON_SVG;
    btn.addEventListener('click', function () {
        if (dragState.ignoreClick) return;
        goHome();
    });
    setupButtonDrag(btn);
    document.documentElement.appendChild(btn);

    syncHomeButton();
    // Sites like x.com are SPAs; route changes don't reload the page, so poll to sync visibility
    setInterval(syncHomeButton, 500);
}

function syncHomeButton() {
    const btn = document.getElementById('x-mini-home-btn');
    if (!btn) return;
    btn.classList.toggle('show', !isHome());
}

function goHome() {
    if (currentSite && currentSite.id === 'x') {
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
        return;
    }
    if (currentSite) {
        location.href = currentSite.url;
    } else {
        location.reload();
    }
}

currentSite = detectSite();

// Only enable mini window UI inside the mini window; keep the original site UI otherwise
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