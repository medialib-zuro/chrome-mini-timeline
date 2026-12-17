'use strict';

const DEFAULT_SITE_ID = typeof SITES !== 'undefined' && SITES.length ? SITES[0].id : 'x';
const DEFAULTS = { width: 400, height: 680, defaultSite: DEFAULT_SITE_ID };

function t(key) {
    if (typeof chrome !== 'undefined' && chrome.i18n) {
        const msg = chrome.i18n.getMessage(key);
        if (msg) return msg;
    }
    return key;
}

function localize() {
    const re = /__MSG_(\w+)__/g;
    const nodes = document.querySelectorAll('[data-i18n]');
    for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        const key = el.getAttribute('data-i18n');
        const msg = t(key);
        if (msg) {
            el.textContent = msg;
        }
    }
    if (document.title.indexOf('__MSG_') !== -1) {
        document.title = document.title.replace(re, function (match, key) {
            return t(key) || match;
        });
    }
}

function loadSettings() {
    chrome.storage.local.get(DEFAULTS, function (settings) {
        document.getElementById('width').value = settings.width;
        document.getElementById('height').value = settings.height;
        setDefaultSite(settings.defaultSite);
    });
}

function setDefaultSite(id) {
    const select = document.getElementById('defaultSite');
    if (!select) return;
    for (let i = 0; i < select.options.length; i++) {
        if (select.options[i].value === id) {
            select.selectedIndex = i;
            return;
        }
    }
    select.selectedIndex = 0;
}

function populateSiteOptions() {
    const select = document.getElementById('defaultSite');
    if (!select || typeof SITES === 'undefined') return;
    SITES.forEach(function (site) {
        const opt = document.createElement('option');
        opt.value = site.id;
        opt.textContent = site.name;
        select.appendChild(opt);
    });
}

function saveSettings() {
    const width = Math.max(360, parseInt(document.getElementById('width').value, 10) || DEFAULTS.width);
    const height = Math.max(480, parseInt(document.getElementById('height').value, 10) || DEFAULTS.height);
    const defaultSite = document.getElementById('defaultSite').value || DEFAULTS.defaultSite;

    chrome.storage.local.set({ width: width, height: height, defaultSite: defaultSite }, function () {
        showToast();
    });
}

function showToast() {
    const toast = document.getElementById('toast');
    toast.classList.add('show');
    setTimeout(function () {
        toast.classList.remove('show');
    }, 1500);
}

document.addEventListener('DOMContentLoaded', function () {
    localize();
    populateSiteOptions();
    loadSettings();
});
document.getElementById('save').addEventListener('click', saveSettings);