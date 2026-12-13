import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  getYouTubeOEmbedUrl,
  getYouTubeOEmbedTitle,
  isYouTubeMusicUrl,
  formatMusicTitle,
} from "../youtube-oembed.ts";

const PREFIX = "https://www.youtube.com/oembed?url=";
const SUFFIX = "&format=json";

function assertDecodesTo(oembedUrl, expectedUrl) {
  assert.ok(oembedUrl.startsWith(PREFIX), `should start with ${PREFIX}: ${oembedUrl}`);
  assert.ok(oembedUrl.endsWith(SUFFIX), `should end with ${SUFFIX}: ${oembedUrl}`);
  const encoded = oembedUrl.slice(PREFIX.length, oembedUrl.length - SUFFIX.length);
  assert.equal(decodeURIComponent(encoded), expectedUrl);
}

describe("getYouTubeOEmbedUrl matching", () => {
  const mustMatch = [
    "https://music.youtube.com/watch?v=dQw4w9WgXcQ&si=abc123XYZ",
    "https://music.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://music.youtube.com/watch?feature=share&v=dQw4w9WgXcQ",
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s",
    "https://m.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://www.youtube.com/shorts/dQw4w9WgXcQ",
    "https://www.youtube.com/live/dQw4w9WgXcQ",
    "https://youtu.be/dQw4w9WgXcQ?si=xyz",
    "www.youtube.com/watch?v=dQw4w9WgXcQ",
  ];

  for (const url of mustMatch) {
    test(`matches: ${url}`, () => {
      const result = getYouTubeOEmbedUrl(url);
      assert.ok(result, `expected non-null for ${url}`);
      // Scheme-less input gets https:// prepended before parsing.
      const expected =
        url.startsWith("http") ? url : `https://${url}`;
      assertDecodesTo(result, expected);
    });
  }

  test("si tracking param does not leak into outer query", () => {
    const result = getYouTubeOEmbedUrl(
      "https://music.youtube.com/watch?v=dQw4w9WgXcQ&si=abc123XYZ"
    );
    const outer = new URL(result);
    assert.deepEqual([...outer.searchParams.keys()].sort(), ["format", "url"]);
    const inner = outer.searchParams.get("url");
    assert.ok(inner.includes("si=abc123XYZ"), "si stays inside the encoded url param");
  });

  const mustBeNull = [
    "https://example.com/article",
    "https://music.youtube.com/playlist?list=PL123",
    "https://music.youtube.com/",
    "https://music.youtube.com/watch?si=only",
    "https://evil.com/music.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://notmusic.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://user:pass@youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtube.com:8443/watch?v=dQw4w9WgXcQ",
    "https://youtu.be/a/b",
    "not a valid url",
  ];

  for (const url of mustBeNull) {
    test(`returns null: ${url}`, () => {
      assert.equal(getYouTubeOEmbedUrl(url), null);
    });
  }

  test("returns null for empty/whitespace input", () => {
    assert.equal(getYouTubeOEmbedUrl(""), null);
    assert.equal(getYouTubeOEmbedUrl("   "), null);
  });
});

describe("getYouTubeOEmbedTitle with mock fetcher", () => {
  test("non-YouTube URL: fetcher not called, returns empty", async () => {
    let calls = 0;
    const fetcher = async () => {
      calls += 1;
      return { status: 200, json: { title: "x" } };
    };
    const title = await getYouTubeOEmbedTitle("https://example.com/article", fetcher);
    assert.equal(title, "");
    assert.equal(calls, 0);
  });

  test("200 with padded title returns trimmed title", async () => {
    const fetcher = async () => ({
      status: 200,
      text: JSON.stringify({ title: "  Never Gonna Give You Up  " }),
    });
    const title = await getYouTubeOEmbedTitle(
      "https://music.youtube.com/watch?v=dQw4w9WgXcQ",
      fetcher
    );
    assert.equal(title, "Never Gonna Give You Up");
  });

  test("fetcher receives exactly getYouTubeOEmbedUrl's output", async () => {
    const url = "https://youtu.be/dQw4w9WgXcQ?si=xyz";
    let received = null;
    const fetcher = async (endpoint) => {
      received = endpoint;
      return { status: 200, json: { title: "t" } };
    };
    await getYouTubeOEmbedTitle(url, fetcher);
    assert.equal(received, getYouTubeOEmbedUrl(url));
  });

  test("200 with response.json happy path returns title", async () => {
    const fetcher = async () => ({ status: 200, json: { title: "Real Song Title" } });
    const title = await getYouTubeOEmbedTitle(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      fetcher
    );
    assert.equal(title, "Real Song Title");
  });

  test("response.json getter throwing (Obsidian requestUrl on non-JSON 200) returns empty", async () => {
    const fetcher = async () => ({
      status: 200,
      get json() {
        throw new Error("Response is not JSON");
      },
    });
    const title = await getYouTubeOEmbedTitle(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      fetcher
    );
    assert.equal(title, "");
  });

  test("404 returns empty", async () => {
    const fetcher = async () => ({ status: 404, json: { error: "not found" } });
    assert.equal(
      await getYouTubeOEmbedTitle("https://youtu.be/dQw4w9WgXcQ", fetcher),
      ""
    );
  });

  test("429 returns empty", async () => {
    const fetcher = async () => ({ status: 429, text: "slow down" });
    assert.equal(
      await getYouTubeOEmbedTitle("https://youtu.be/dQw4w9WgXcQ", fetcher),
      ""
    );
  });

  test("fetcher throwing returns empty, does not reject", async () => {
    const fetcher = async () => {
      throw new Error("network down");
    };
    const title = await getYouTubeOEmbedTitle(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      fetcher
    );
    assert.equal(title, "");
  });

  test("200 with missing or empty title returns empty", async () => {
    assert.equal(
      await getYouTubeOEmbedTitle("https://youtu.be/x", async () => ({
        status: 200,
        json: {},
      })),
      ""
    );
    assert.equal(
      await getYouTubeOEmbedTitle("https://youtu.be/x", async () => ({
        status: 200,
        json: { title: "" },
      })),
      ""
    );
    assert.equal(
      await getYouTubeOEmbedTitle("https://youtu.be/x", async () => ({
        status: 200,
        json: { title: "   " },
      })),
      ""
    );
    assert.equal(
      await getYouTubeOEmbedTitle("https://youtu.be/x", async () => ({
        status: 200,
        text: "not json at all {",
      })),
      ""
    );
  });
});

describe("isYouTubeMusicUrl", () => {
  const truthy = [
    "https://music.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://music.youtube.com/watch?v=dQw4w9WgXcQ&si=abc123XYZ",
    "https://music.youtube.com/watch?feature=share&v=dQw4w9WgXcQ",
    "music.youtube.com/watch?v=dQw4w9WgXcQ",
  ];

  for (const url of truthy) {
    test(`true: ${url}`, () => {
      assert.equal(isYouTubeMusicUrl(url), true);
    });
  }

  const falsy = [
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://m.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtu.be/dQw4w9WgXcQ",
    "https://www.youtube.com/shorts/dQw4w9WgXcQ",
    "https://music.youtube.com/playlist?list=PL123",
    "https://music.youtube.com/",
    "https://music.youtube.com/watch?si=only",
    "https://example.com/watch?v=dQw4w9WgXcQ",
    "not a valid url",
    "",
  ];

  for (const url of falsy) {
    test(`false: ${url}`, () => {
      assert.equal(isYouTubeMusicUrl(url), false);
    });
  }
});

describe("formatMusicTitle", () => {
  const title = "Ex's & Oh's";

  test("text mode prefixes music title", () => {
    assert.equal(formatMusicTitle(title, "text", true), `Music - ${title}`);
  });

  test("emoji mode prefixes music title", () => {
    assert.equal(formatMusicTitle(title, "emoji", true), `🎵 ${title}`);
  });

  test("none mode leaves music title unchanged", () => {
    assert.equal(formatMusicTitle(title, "none", true), title);
  });

  test("non-music titles are never prefixed in any mode", () => {
    assert.equal(formatMusicTitle(title, "text", false), title);
    assert.equal(formatMusicTitle(title, "emoji", false), title);
    assert.equal(formatMusicTitle(title, "none", false), title);
  });
});

describe("getYouTubeOEmbedTitle live network", { skip: process.env.SKIP_NETWORK === "1" }, () => {
  const fetcher = async (url) => {
    const r = await fetch(url);
    return { status: r.status, text: await r.text() };
  };

  test("music.youtube.com link returns real song title", async () => {
    const title = await getYouTubeOEmbedTitle(
      "https://music.youtube.com/watch?v=dQw4w9WgXcQ&si=testtracking123",
      fetcher
    );
    assert.match(title, /Never Gonna Give You Up/i);
    assert.notEqual(title, "YouTube Music");
  });

  test("music.youtube.com GANGNAM STYLE link returns real title", async () => {
    const title = await getYouTubeOEmbedTitle(
      "https://music.youtube.com/watch?v=9bZkp7q19f0",
      fetcher
    );
    assert.match(title, /GANGNAM STYLE/i);
    assert.notEqual(title, "YouTube Music");
  });
});
