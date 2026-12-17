# Mini Timeline — Chrome Web Store Listing

## 1. Name

EN: Mini Timeline
ZH: 迷你时间线

## 2. Short Description (max 132 chars)

EN:
```
Open your favorite feed sites (X, Hacker News, Reddit, Product Hunt, Bluesky) in a compact mini window to glance at the latest updates anytime.
```

ZH: 在迷你窗口中打开主流信息流网站（X、Hacker News、Reddit 等），随时扫一眼最新动态。

## 3. Detailed Description

### EN (paste into "Detailed description")

```
Mini Timeline opens your favorite content feeds in a small, always-handy popup window, so you can check what's new at a glance without leaving your current task.

### Supported sites
- X (Twitter)
- Hacker News
- Reddit
- Product Hunt
- Bluesky

### How it works
1. Open the mini window via the toolbar icon, the keyboard shortcut Ctrl+Shift+X, or the right-click context menu.
2. The mini window reuses a single instance, so you never end up with multiple stray windows.
3. Switch between sites anytime: the context menu lists every supported site; pick one and the same window jumps there. You can also set a default site in the options page so the toolbar icon always opens the one you use most.

### Floating navigation dial in the mini window
A draggable floating control appears while you browse. Hover it to expand:
- Up arrow — scroll back to the top
- Left arrow — back
- Center — return to the site home
- Right arrow — forward
- Refresh — reload the current page

Buttons dim automatically when an action is unavailable (e.g. home when you are already on home, or forward when there is no forward history).

### Why mini?
- Narrow focused layout on X for a cleaner feed
- Everything stays inside one small window; click away and keep working
- No account required — works with public content on every supported site

### Privacy
This extension does not collect, store, or transmit any personal data. No analytics, no trackers, no remote requests. All settings are stored locally in your browser.
```

### ZH (参考中文描述)

```
迷你时间线在一个小巧的悬浮窗口中打开你常看的内容动态，让你不打断当前工作，随时瞄一眼最新信息。

支持站点：X (Twitter)、Hacker News、Reddit、Product Hunt、Bluesky。

使用方法：
1. 通过工具栏图标、快捷键 Ctrl+Shift+X 或右键菜单打开迷你窗口。
2. 迷你窗口始终复用同一个实例，不会产生多个零散窗口。
3. 随时切换站点：右键菜单列出全部支持站点，点选后当前窗口直接跳转；也可以在设置页指定默认站点，这样点图标始终打开你最常用的那个。

迷你窗口内的悬浮导航：
浏览时右下角会出现一个可拖动的悬浮控制按钮，悬停展开：
- 上箭头——回到顶部
- 左箭头——后退
- 中心——返回站点主页
- 右箭头——前进
- 刷新——重新加载当前页面

按钮在对应操作不可用时自动置灰（例如已在主页时主页按钮、无前进历史时前进按钮）。

隐私说明：本插件不收集、不存储、不传输任何个人数据。无统计、无跟踪、无任何远程请求，所有设置仅保存在浏览器本地。
```

## 4. Permissions Justification (权限说明)

| Permission | Purpose | 用途 |
|---|---|---|
| `contextMenus` | Show the "Open Mini Window" menu with the list of supported sites on right-click | 右键菜单（打开迷你窗口 + 支持站点列表） |
| `storage` | Remember window size and the default site set in the options page | 保存窗口尺寸与默认站点等本地设置 |
| `windows` | Open the mini window and reuse the same window instance | 创建并复用同一个迷你窗口 |
| Host permissions (`https://x.com/*`, `https://www.reddit.com/*`, etc.) | Read the public page content of the supported sites so the context scripts can inject the floating navigation button | 在支持站点注入悬浮导航能力 |

## 5. Privacy disclosure

```
Single purpose: This extension opens supported news/feed sites in a compact window and provides in-page navigation helpers.

No collection of personally identifiable information. This extension does NOT:
- collect user data
- transmit any data to remote servers
- use analytics, cookies, trackers, or advertising
- require an account or login

All user settings (window size, default site) are stored locally using chrome.storage and never leave the device.

Data usage: none. Remote code: none. This extension operates entirely within the mini window you explicitly open.
```

## 6. Screenshots (suggested list)

Pick up to 5 of:

1. Mini window showing X feed in the compact layout, with the floating navigation dock expanded (arrows visible)
2. Mini window showing Hacker News
3. Mini window showing Reddit
4. Mini window showing Product Hunt
5. Mini window showing Bluesky
6. Context menu showing the "Open Mini Window" submenu with the site list

Recommended spec: 1280x800 (16:10), JPEG or 24-bit PNG, no transparency.

> Official limits: exactly 1280x800 or 640x400 (16:10); JPEG or 24-bit PNG (no alpha); 1 to 5 screenshots.

## 7. Support channel / Website

> Optional — can be left empty. Not required for the listing; Google only asks for a URL if the extension declares data collection (then a Privacy Policy link is needed) or as part of a human-review request. This extension collects no data, so no URL is required.

If you want a support surface later, fill it then, e.g.:

```
Website: https://github.com/<your-name>/x-mini-timeline
```