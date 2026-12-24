# Upstream status

Upstream (zolrath/obsidian-auto-link-title) is abandoned: this fork no longer checks or syncs with it. This file also records the Obsidian 1.16 compatibility audit.

- Upstream: https://github.com/zolrath/obsidian-auto-link-title (branch main)
- Last upstream commit: 6b9da36, 2024-12-15, "Merge pull request #131 from tofujlg/main"
- Last upstream release: 1.5.5 (2024-12-04)
- Last verified: 2026-12-24
- Divergence: 14 commits ahead, 0 behind upstream/main at verification time (2026-12-24, before this audit's own commits; the count grows with each fork commit — run the re-check command below for the live number)

## Decision

Stop routine upstream checks and syncs. If upstream ever revives, adopt its changes by manual review or cherry-pick — not merge or fast-forward.

## If you need to re-check

```
git fetch upstream
git rev-list --left-right --count upstream/main...HEAD
```

The second command prints `<behind> <ahead>` relative to `upstream/main`.

## Obsidian 1.16 compatibility audit (2026-12-24)

Typings pinned to obsidian 1.16.0 in commit e328c25. No source change was needed: `tsc --noEmit` is clean, 76/76 tests pass, and the bundle is byte-identical to the 1.4.11 build.

| Checklist item | Verdict | Evidence |
| --- | --- | --- |
| contains → includes | N/A — no hits | code already uses .includes (main.ts:257, scraper.ts:14, electron-scraper.ts:111) |
| activeWindow.setTimeout | N/A | no timers anywhere |
| instanceOf / CloseableComponent / showTooltip / setWarning / setTooltip | N/A — no hits | no SliderComponent or ButtonComponent |
| SettingTab#display() | kept | settings.ts:52; deprecated in 1.16.0 typings; declarative settings migration out of scope |
| All CSS items (.mobile-navbar, .menu, .notice, body classes has-native-chrome/is-native-sheet/is-sidebar-web-view, .modal.mod-community-modal rename, --hidden-nav-navbar-transform, .view-content lists, .nav-header.mod-no-buttons) | N/A | styles.css has no rules (single comment); plugin injects no DOM or CSS |
| el.doc / el.win in settings tab | N/A | settings.ts never touches document/window/activeDocument/activeWindow; builds only new Setting(containerEl) |
| setUseNativeMenu(false) | N/A | no Menu, no noticeEl; notices are plain new Notice("<string>") |
| Mermaid→Pele / loadPixi(), MathJax 4, --callout-color "255, 0, 0" | N/A | no hits |
| manifest minAppVersion / requireApiVersion() | no change | no new API used, bundle byte-identical; manifest 0.12.17 and versions.json untouched |
| window. hits in electron-scraper.ts | not the Obsidian global | local Electron BrowserWindow parameter |

Deliberately not done: declarative settings migration (display() kept), minAppVersion unchanged. Not verified: on-device behaviour with the Obsidian 1.16 native interface on and off.
