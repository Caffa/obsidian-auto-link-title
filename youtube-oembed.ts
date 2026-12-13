export interface OEmbedResponse {
  status: number;
  json?: unknown;
  text?: string;
}

export type OEmbedFetcher = (url: string) => Promise<OEmbedResponse>;

export function getYouTubeOEmbedUrl(rawUrl: string): string | null {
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

  const host = parsed.hostname.toLowerCase();
  let matched = false;
  if (host === "music.youtube.com") {
    matched =
      parsed.pathname === "/watch" && parsed.searchParams.get("v") !== null && parsed.searchParams.get("v") !== "";
  } else if (host === "youtube.com" || host === "www.youtube.com" || host === "m.youtube.com") {
    const isWatch =
      parsed.pathname === "/watch" && parsed.searchParams.get("v") !== null && parsed.searchParams.get("v") !== "";
    const isShortsOrLive = /^\/(shorts|live)\/[^/]+$/.test(parsed.pathname);
    matched = isWatch || isShortsOrLive;
  } else if (host === "youtu.be") {
    matched = /^\/[^/]+$/.test(parsed.pathname);
  }

  if (!matched) {
    return null;
  }

  return `https://www.youtube.com/oembed?url=${encodeURIComponent(parsed.toString())}&format=json`;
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
