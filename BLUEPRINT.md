---
title: obsidian-auto-link-title (fork)
one_liner: Fork of the Auto Link Title Obsidian plugin that fixes YouTube Music links resolving to "YouTube Music" instead of the song name.
status: active
updated: 2026-12-13
discord_channel: https://discord.com/channels/1486966847810043924/1581686015167569981
---

## Where it stands

- Branch `fix/youtube-oembed-titles` adds `youtube-oembed.ts`: YouTube oEmbed lookup (covers `music.youtube.com`, `youtube.com`, `m.youtube.com`, `youtu.be`, `/shorts`, `/live`) wired into `main.ts::fetchUrlTitle()` so the default Electron scraper path benefits too.
- 26 node:test tests pass (URL matching, error fallbacks, 2 live oEmbed fetches returning real song titles); `npm run build` clean.
- Upstream PR opened: https://github.com/zolrath/obsidian-auto-link-title/pull/181 (upstream repo unmaintained since Dec 2024 — this fork is the practical install source).
- Two review rounds (analytic + deep): APPROVED, safe for production vaults. Hardening applied: userinfo/port rejection, silent fall-through on private-video 404s (`requestUrl throw:false`), anchored path regexes; 32 tests pass including live fetches.
- Released **1.5.6** on the fork (2026-12-14): [release page](https://github.com/Caffa/obsidian-auto-link-title/releases/tag/1.5.6) with main.js/manifest.json/styles.css assets; author credit is `Matt Furden [Pamela Wang]`. Confirmed working in real Obsidian paste test. All five vaults run the released build (checksum `a25d7c50`, deterministic across rebuilds).
- 2026-12-14: fork `main` merged the fix branch and adds `CHORE:` commit setting manifest author to `Matt Furden [Caffa]` (kept off the PR branch). All five vaults (ZettelPublish, Journal, SupremeVault-2026, Novel-Writing, TestPlugin) clean-replaced (folder deleted + recreated, `data.json` settings preserved), checksums verified.
- Fix build deployed (checksums verified) to both production vaults (ZettelPublish, Journal) on 2026-12-14; old build backed up as `main.js.bak-v1.5.5` in each vault. TestPlugin sandbox also has it.

## Log

### 2026-12-19 — Playlist titles via oEmbed

Playlist URLs (`www`/`m`/`music.youtube.com/playlist?list=`, plus the `/watch?v=&list=` empty-v shape) now resolve through YouTube oEmbed instead of the Electron scraper that raced YT Music's SPA ("YouTube Music" / "undefined - YouTube"); endpoint verified 200 with the playlist title for valid public IDs, invalid/private → 400/403 → scraper fallback unchanged. `/watch?v=ID&list=` still passes through verbatim so oEmbed returns the video title; `isYouTubeMusicUrl` now covers YTM playlists so `musicPrefix` applies. 25 tests added (73 pass offline, 76 with network); commit c46303a pushed; analytic review PASS, deep review skipped.

- 2026-12-20: playlist oEmbed fix deployed to all five vaults (ZettelPublish, Journal, SupremeVault-2026, Novel-Writing, TestPlugin) — clean-replace with data.json preserved (byte-identical), checksums verified; new main.js cksum `1447147510 77650` / md5 `81ca2cd4a47e7ef7317b1d0974da529d` (differs from 1.6.0 baseline b1a70c90 because it includes c46303a); manifest still 1.6.0; deployed build verified to contain hasPlaylistParam. Open vaults need a plugin reload/restart.

### 2026-12-14 — 1.6.0: music prefix feature

Added `musicPrefix` setting (`Music - ` default / `🎵 ` / `None`) applied only to `music.youtube.com` titles via new `isYouTubeMusicUrl` + `formatMusicTitle` helpers; released [1.6.0](https://github.com/Caffa/obsidian-auto-link-title/releases/tag/1.6.0) and clean-deployed to all five vaults (checksum `b1a70c90`, 50/50 tests incl. live fetches, analytic review SHIP). Requires an Obsidian restart to load.

### 2026-12-13 — Root cause, fix, tests, upstream PR

Diagnosed why YT Music pastes show "YouTube Music": the default Electron scraper reads the page title at `did-finish-load`, racing YT Music's SPA which rewrites `document.title` during hydration (it used to win the race before). Verified YouTube's oEmbed endpoint accepts `music.youtube.com` URLs directly, implemented the fix, added a standalone `.mjs` test suite, opened upstream PR #181 (complements open PR #176 which misses music.youtube.com and only patches the new-scraper path). Research memo: `Content/research/obsidian-auto-link-title-ytmusic-research.md`.

Next: Pamela manually pastes a YT Music link in the TestPlugin vault to confirm in-app behavior, then deploy `main.js` to the production vaults (ZettelPublish, Journal) with a backup.
