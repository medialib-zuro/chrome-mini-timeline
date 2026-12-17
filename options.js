'use strict';

const DEFAULTS = { width: 400, height: 680 };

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
    });
}

function saveSettings() {
    const width = Math.max(360, parseInt(document.getElementById('width').value, 10) || DEFAULTS.width);
    const height = Math.max(480, parseInt(document.getElementById('height').value, 10) || DEFAULTS.height);

    chrome.storage.local.set({ width: width, height: height }, function () {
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
    loadSettings();
});
document.getElementById('save').addEventListener('click', saveSettings);