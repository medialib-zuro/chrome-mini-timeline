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
    injectMiniNav();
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
const BACK_ICON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>';
const FWD_ICON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>';
const TOP_ICON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>';
const REFRESH_ICON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>';

const dragState = { startX: 0, startY: 0, elLeft: 0, elTop: 0, activeId: null, moved: false, ignoreClick: false };

function setupButtonDrag(el) {
    const moveHandler = function (e) {
        if (dragState.activeId !== e.pointerId) return;
        const dx = e.clientX - dragState.startX;
        const dy = e.clientY - dragState.startY;
        if (!dragState.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
        if (!dragState.moved) {
            dragState.moved = true;
            el.classList.add('dragging');
            el.style.right = 'auto';
            el.style.left = dragState.elLeft + 'px';
            el.style.top = dragState.elTop + 'px';
            el.style.transform = 'none';
        }
        const nextLeft = Math.max(0, Math.min(window.innerWidth - el.offsetWidth, dragState.elLeft + dx));
        const nextTop = Math.max(0, Math.min(window.innerHeight - el.offsetHeight, dragState.elTop + dy));
        el.style.left = nextLeft + 'px';
        el.style.top = nextTop + 'px';
    };

    const upHandler = function (e) {
        if (dragState.activeId !== e.pointerId) return;
        dragState.activeId = null;
        if (dragState.moved) {
            dragState.ignoreClick = true;
        }
        el.classList.remove('dragging');
        document.removeEventListener('pointermove', moveHandler);
        document.removeEventListener('pointerup', upHandler);
        setTimeout(function () {
            dragState.ignoreClick = false;
        }, 0);
    };

    el.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        dragState.startX = e.clientX;
        dragState.startY = e.clientY;
        dragState.moved = false;
        dragState.activeId = e.pointerId;
        const rect = el.getBoundingClientRect();
        dragState.elLeft = rect.left;
        dragState.elTop = rect.top;
        document.addEventListener('pointermove', moveHandler);
        document.addEventListener('pointerup', upHandler);
    });
}

function injectMiniNav() {
    if (document.getElementById('x-mini-nav')) return;

    const nav = document.createElement('div');
    nav.id = 'x-mini-nav';

    const topBtn = document.createElement('button');
    topBtn.id = 'x-mini-top-btn';
    topBtn.className = 'x-mini-nav-btn side';
    topBtn.title = t('navTopTitle');
    topBtn.innerHTML = TOP_ICON_SVG;

    const backBtn = document.createElement('button');
    backBtn.id = 'x-mini-back-btn';
    backBtn.className = 'x-mini-nav-btn side';
    backBtn.title = t('navBackTitle');
    backBtn.innerHTML = BACK_ICON_SVG;

    const homeBtn = document.createElement('button');
    homeBtn.id = 'x-mini-home-btn';
    homeBtn.className = 'x-mini-nav-btn';
    homeBtn.title = t('backToHomeTitle');
    homeBtn.innerHTML = HOME_ICON_SVG;

    const fwdBtn = document.createElement('button');
    fwdBtn.id = 'x-mini-fwd-btn';
    fwdBtn.className = 'x-mini-nav-btn side';
    fwdBtn.title = t('navForwardTitle');
    fwdBtn.innerHTML = FWD_ICON_SVG;

    const refreshBtn = document.createElement('button');
    refreshBtn.id = 'x-mini-refresh-btn';
    refreshBtn.className = 'x-mini-nav-btn side';
    refreshBtn.title = t('navRefreshTitle');
    refreshBtn.innerHTML = REFRESH_ICON_SVG;

    nav.appendChild(topBtn);
    nav.appendChild(backBtn);
    nav.appendChild(homeBtn);
    nav.appendChild(fwdBtn);
    nav.appendChild(refreshBtn);

    nav.addEventListener('click', function (e) {
        if (dragState.ignoreClick) return;
        if (e.target.closest('#x-mini-top-btn')) {
            const scroller = document.scrollingElement || document.documentElement;
            if (scroller.scrollTop > 1) {
                scroller.scrollTo({ top: 0, behavior: 'smooth' });
            }
        } else if (e.target.closest('#x-mini-back-btn')) {
            if (canGoBack()) history.back();
        } else if (e.target.closest('#x-mini-fwd-btn')) {
            if (canGoForward()) history.forward();
        } else if (e.target.closest('#x-mini-home-btn')) {
            if (!isHome()) goHome();
        } else if (e.target.closest('#x-mini-refresh-btn')) {
            location.reload();
        }
    });

    setupButtonDrag(nav);
    document.documentElement.appendChild(nav);
    trackNavHover(nav);

    syncMiniNav();
    // Sites like x.com are SPAs; route changes don't reload the page, so poll to sync visibility
    setInterval(syncMiniNav, 500);
    window.addEventListener('scroll', syncMiniNav, { passive: true });
}

function trackNavHover(nav) {
    document.addEventListener('pointermove', function (e) {
        if (!nav.classList.contains('show-nav')) return;
        const rect = nav.getBoundingClientRect();
        const inside =
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom;
        nav.classList.toggle('group-hover', inside);
    });
}

function canGoBack() {
    if (window.navigation && typeof window.navigation.canGoBack === 'boolean') {
        return window.navigation.canGoBack;
    }
    return history.length > 1;
}

function canGoForward() {
    if (window.navigation && typeof window.navigation.canGoForward === 'boolean') {
        return window.navigation.canGoForward;
    }
    return false;
}

function syncMiniNav() {
    const nav = document.getElementById('x-mini-nav');
    if (!nav) return;
    nav.classList.add('show-nav');
    const homeBtn = document.getElementById('x-mini-home-btn');
    homeBtn.classList.toggle('disabled', isHome());
    const backBtn = document.getElementById('x-mini-back-btn');
    backBtn.classList.toggle('disabled', !canGoBack());
    const fwdBtn = document.getElementById('x-mini-fwd-btn');
    fwdBtn.classList.toggle('disabled', !canGoForward());
    const topBtn = document.getElementById('x-mini-top-btn');
    const scroller = document.scrollingElement || document.documentElement;
    topBtn.classList.toggle('disabled', scroller.scrollTop <= 1);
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