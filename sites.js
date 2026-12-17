'use strict';

// Supported sites: add an entry here and in manifest.json host_permissions to extend support
const SITES = [
    {
        id: 'x',
        name: 'X (Twitter)',
        url: 'https://x.com/home',
        matchPrefixes: ['https://x.com/', 'https://twitter.com/']
    },
    {
        id: 'hn',
        name: 'Hacker News',
        url: 'https://news.ycombinator.com/',
        matchPrefixes: ['https://news.ycombinator.com/']
    },
    {
        id: 'reddit',
        name: 'Reddit',
        url: 'https://www.reddit.com/',
        matchPrefixes: ['https://www.reddit.com/', 'https://old.reddit.com/', 'https://m.reddit.com/']
    },
    {
        id: 'ph',
        name: 'Product Hunt',
        url: 'https://www.producthunt.com/',
        matchPrefixes: ['https://www.producthunt.com/']
    },
    {
        id: 'bsky',
        name: 'Bluesky',
        url: 'https://bsky.app/',
        matchPrefixes: ['https://bsky.app/']
    }
];

if (typeof self !== 'undefined') {
    self.SITES = SITES;
}