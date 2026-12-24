---
title: obsidian-auto-link-title (fork)
one_liner: Fork of the Auto Link Title Obsidian plugin that fixes YouTube Music links resolving to "YouTube Music" instead of the song name.
status: active
updated: 2026-12-24
discord_channel: https://discord.com/channels/1486966847810043924/1581686015167569981
---

## Where it stands

- Obsidian 1.16 compat audit done (2026-12-24): obsidian typings pinned from ^1.4.11 to exactly 1.16.0; every native-interface checklist item verified N/A by grep, so no source changes were needed — `npx tsc --noEmit` clean, 76/76 tests pass, build byte-identical to the 1.4.11 bundle.
- Fork of zolrath's Auto Link Title (upstream abandoned Dec 2024, last release 1.5.5 on 2024-12-04); this fork adds YouTube oEmbed titles (site, music.youtube.com, shorts, playlists), the `musicPrefix` setting, and stricter URL matching. Divergence is now 18 commits ahead, 0 behind.
- Root `UPSTREAM-STATUS.md` documents the upstream-abandoned status, the decision to stop routine upstream checks, the re-check how-to, and the full 1.16 audit table; README carries the "About this fork" takeover section crediting zolrath.
- Latest build (manifest 1.6.0 + playlist oEmbed, main.js cksum `1447147510`) deployed to all five vaults (ZettelPublish, Journal, SupremeVault-2026, Novel-Writing, TestPlugin) with `data.json` preserved; releases [1.5.6](https://github.com/Caffa/obsidian-auto-link-title/releases/tag/1.5.6) and [1.6.0](https://github.com/Caffa/obsidian-auto-link-title/releases/tag/1.6.0) on GitHub.
- Known, reported-not-fixed by decision: `package.json` says 1.5.5 while `manifest.json` says 1.6.0.

## Log

### 2026-12-24 — Obsidian 1.16 compat audit + upstream status docs

Obsidian typings pinned from ^1.4.11 to exactly 1.16.0 (package.json + lockfile only): `npx tsc --noEmit` clean, 76/76 tests pass, build byte-identical to the 1.4.11 bundle — the full 1.16 native-interface checklist (contains→includes, activeWindow timers, instanceOf/CloseableComponent/showTooltip/setWarning/setTooltip, CSS native-UI selectors, el.doc/el.win, setUseNativeMenu, Mermaid/MathJax/callout colors) was verified N/A by grep, so no source changed. New root `UPSTREAM-STATUS.md` records that upstream zolrath is abandoned (last commit 6b9da36, 2024-12-15; last release 1.5.5, 2024-12-04), the decision to stop routine upstream checks, the re-check how-to, and the full audit table; README gained an "About this fork" takeover section crediting zolrath and the "14 ahead" divergence figure is now marked pre-audit. Fork main is 18 ahead / 0 behind upstream; the package.json 1.5.5 vs manifest.json 1.6.0 version mismatch stays report-only by decision.

Next: none scheduled — audit closed.

https://discord.com/channels/1486966847810043924/1585546811534221384

### 2026-12-19 — Playlist titles via oEmbed

Playlist URLs (`www`/`m`/`music.youtube.com/playlist?list=`, plus the `/watch?v=&list=` empty-v shape) now resolve through YouTube oEmbed instead of the Electron scraper that raced YT Music's SPA ("YouTube Music" / "undefined - YouTube"); endpoint verified 200 with the playlist title for valid public IDs, invalid/private → 400/403 → scraper fallback unchanged. `/watch?v=ID&list=` still passes through verbatim so oEmbed returns the video title; `isYouTubeMusicUrl` now covers YTM playlists so `musicPrefix` applies. 25 tests added (73 pass offline, 76 with network); commit c46303a pushed; analytic review PASS, deep review skipped.

- 2026-12-20: playlist oEmbed fix deployed to all five vaults (ZettelPublish, Journal, SupremeVault-2026, Novel-Writing, TestPlugin) — clean-replace with data.json preserved (byte-identical), checksums verified; new main.js cksum `1447147510 77650` / md5 `81ca2cd4a47e7ef7317b1d0974da529d` (differs from 1.6.0 baseline b1a70c90 because it includes c46303a); manifest still 1.6.0; deployed build verified to contain hasPlaylistParam. Open vaults need a plugin reload/restart.

### 2026-12-14 — 1.6.0: music prefix feature

Added `musicPrefix` setting (`Music - ` default / `🎵 ` / `None`) applied only to `music.youtube.com` titles via new `isYouTubeMusicUrl` + `formatMusicTitle` helpers; released [1.6.0](https://github.com/Caffa/obsidian-auto-link-title/releases/tag/1.6.0) and clean-deployed to all five vaults (checksum `b1a70c90`, 50/50 tests incl. live fetches, analytic review SHIP). Requires an Obsidian restart to load.

### 2026-12-13 — Root cause, fix, tests, upstream PR

Diagnosed why YT Music pastes show "YouTube Music": the default Electron scraper reads the page title at `did-finish-load`, racing YT Music's SPA which rewrites `document.title` during hydration (it used to win the race before). Verified YouTube's oEmbed endpoint accepts `music.youtube.com` URLs directly, implemented the fix, added a standalone `.mjs` test suite, opened upstream PR #181 (complements open PR #176 which misses music.youtube.com and only patches the new-scraper path). Research memo: `Content/research/obsidian-auto-link-title-ytmusic-research.md`.

Next: Pamela manually pastes a YT Music link in the TestPlugin vault to confirm in-app behavior, then deploy `main.js` to the production vaults (ZettelPublish, Journal) with a backup.
