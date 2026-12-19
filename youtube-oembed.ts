export interface OEmbedResponse {
  status: number;
  json?: unknown;
  text?: string;
}

export type OEmbedFetcher = (url: string) => Promise<OEmbedResponse>;

export type MusicPrefixMode = "text" | "emoji" | "none";

function parseNormalizedUrl(rawUrl: string): URL | null {
  let input = rawUrl.trim();
  if (input === "") {
    return null;
  }
  if (!/^https?:\/\//i.test(input)) {
    input = "https://" + input;
  }

  let parsed: URL;
  try {
    parsed = new URL(input);
  } catch {
    return null;
  }
  if (parsed.username !== "" || parsed.password !== "" || parsed.port !== "") {
    return null;
  }
  return parsed;
}

function hasWatchVideoParam(parsed: URL): boolean {
  const v = parsed.searchParams.get("v");
  return parsed.pathname === "/watch" && v !== null && v !== "";
}

function hasPlaylistParam(parsed: URL): boolean {
  const list = parsed.searchParams.get("list");
  return (
    (parsed.pathname === "/playlist" || parsed.pathname === "/watch") &&
    list !== null &&
    list !== ""
  );
}

export function getYouTubeOEmbedUrl(rawUrl: string): string | null {
  const parsed = parseNormalizedUrl(rawUrl);
  if (!parsed) {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  let matched = false;
  if (host === "music.youtube.com") {
    matched = hasWatchVideoParam(parsed) || hasPlaylistParam(parsed);
  } else if (host === "youtube.com" || host === "www.youtube.com" || host === "m.youtube.com") {
    const isWatch = hasWatchVideoParam(parsed);
    const isPlaylist = hasPlaylistParam(parsed);
    const isShortsOrLive = /^\/(shorts|live)\/[^/]+$/.test(parsed.pathname);
    matched = isWatch || isPlaylist || isShortsOrLive;
  } else if (host === "youtu.be") {
    matched = /^\/[^/]+$/.test(parsed.pathname);
  }

  if (!matched) {
    return null;
  }

  return `https://www.youtube.com/oembed?url=${encodeURIComponent(parsed.toString())}&format=json`;
}

export function isYouTubeMusicUrl(rawUrl: string): boolean {
  const parsed = parseNormalizedUrl(rawUrl);
  return (
    parsed !== null &&
    parsed.hostname.toLowerCase() === "music.youtube.com" &&
    (hasWatchVideoParam(parsed) || hasPlaylistParam(parsed))
  );
}

export function formatMusicTitle(
  title: string,
  mode: MusicPrefixMode,
  isMusic: boolean
): string {
  if (!isMusic || mode === "none") {
    return title;
  }
  return mode === "emoji" ? `🎵 ${title}` : `Music - ${title}`;
}

export async function getYouTubeOEmbedTitle(
  url: string,
  fetcher: OEmbedFetcher
): Promise<string> {
  const oembedUrl = getYouTubeOEmbedUrl(url);
  if (!oembedUrl) {
    return "";
  }
  try {
    const response = await fetcher(oembedUrl);
    if (!response || response.status !== 200) {
      return "";
    }
    const data = (response.json ?? (response.text ? JSON.parse(response.text) : null)) as
      | { title?: unknown }
      | null;
    if (typeof data?.title === "string" && data.title.trim().length > 0) {
      return data.title.trim();
    }
    return "";
  } catch (error) {
    console.error(error);
    return "";
  }
}
