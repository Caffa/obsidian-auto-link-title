## Obsidian Auto Link Title
![Auto linking example](auto-link-title.gif)

### About this fork

I took over this project because it wasn't maintained.

This plugin was created by [zolrath](https://github.com/zolrath/obsidian-auto-link-title), whose last upstream commit was December 15, 2024 and whose last release was 1.5.5 (2024-12-04). It is now maintained by Pamela Wang — see [UPSTREAM-STATUS.md](UPSTREAM-STATUS.md).

#### What this fork adds

- **YouTube titles without the scraper** — youtube.com, youtu.be, Shorts and live links get their real title from YouTube's oEmbed endpoint before the scrapers run, instead of a hidden browser window (fork commits 40715fb, a286be8).
- **YouTube Music links** — real track titles with an optional configurable prefix, default `Music - `, alternatives `🎵` or none, setting "YouTube Music title prefix" (40715fb, 80e4dbf).
- **Playlist titles** — youtube.com and music.youtube.com playlist links resolve to the playlist name instead of "YouTube Music" or "undefined - YouTube" (c46303a).
- **Stricter link matching** — fewer false matches and less console noise (a286be8).
- **Under the hood** — test suite via `npm test`, typings pinned to obsidian 1.16.0, fork maintainer credit (537e501, c4f664e, e328c25, 9c217b1, 93e7af0).

### Automatically Title New Links
This plugin automatically fetches the webpage to extract link titles when they're pasted, creating a markdown link with the correct title set.

#### For example:

When pasting `https://github.com/zolrath/obsidian-auto-link-title` the plugin fetches the page and retrieves the title, resulting in a paste of: `[zolrath/obsidian-auto-link-title: Automatically fetch the titles of pasted links](https://github.com/zolrath/obsidian-auto-link-title)`

### Add Titles To Existing Raw URLs
Additionally, using `ctrl-shift-e` (Windows) or `cmd-shift-e` (OS X) you can enhance an existing raw link to a markdown formatted link with the proper title.

If your text cursor is within the url `https://github.com/zolrath/obsidian-auto-link-title` pressing `ctrl-shift-e` or `cmd-shift-e` converts the text to `[zolrath/obsidian-auto-link-title: Automatically fetch the titles of pasted links](https://github.com/zolrath/obsidian-auto-link-title)`

### Overwrite Titles Of Existing Markdown Links
Additionally, using `ctrl-shift-e` (Windows) or `cmd-shift-e` (OS X) you can overwrite an existing title of a markdown link with the fetched title from the url.

If your text cursor is within `[some plugin](https://github.com/zolrath/obsidian-auto-link-title)` pressing `ctrl+shift+e` fetches the sites title and replaces it, resulting in `[zolrath/obsidian-auto-link-title: Automatically fetch the titles of pasted links](https://github.com/zolrath/obsidian-auto-link-title)`

### Mobile Pasting
In order to paste the URL ensure you perform the `Tap and Hold -> Paste` action to paste the URL into your document.

#### Gboard
Google's [Gboard](https://play.google.com/store/apps/details?id=com.google.android.inputmethod.latin&hl=en_US&gl=US) keyboard has a Clipboard helper shortcut above the keyboard to quickly paste.
Due to the implementation of that feature, it does not trigger the `paste` event, preventing this plugin from interacting with the text.
