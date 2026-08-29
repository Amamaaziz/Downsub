import { YoutubeTranscript } from "youtube-transcript";
import { extractYoutubeId, transcriptToSrt, transcriptToPlainText } from "../utils/youtube.js";
import { transcribeWithWhisper, whisperSegmentsToCues } from "../utils/whisperFallback.js";

// Uses YouTube's public oEmbed endpoint to get title/channel/thumbnail —
// no API key needed, and it's a separate lightweight request from the
// transcript fetch itself.
async function fetchVideoMeta(url) {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`);
    if (!res.ok) return null;
    const data = await res.json();
    return {
      title: data.title,
      channel: data.author_name,
      thumbnail: data.thumbnail_url,
    };
  } catch {
    return null;
  }
}

// Tries YouTube's own captions first (fast, free, no setup). If that fails
// (captions disabled, none exist, etc.), falls back to downloading the
// audio and running it through Whisper (see utils/whisperFallback.js).
// Returns { cues, source } where source is "youtube" or "whisper".
async function getCuesWithFallback(url, videoId, lang) {
  try {
    const items = await YoutubeTranscript.fetchTranscript(videoId, lang ? { lang } : undefined);
    if (items && items.length > 0) {
      return { cues: items, source: "youtube" };
    }
  } catch {
    // fall through to Whisper
  }

  const result = await transcribeWithWhisper(url); // throws if it also fails
  return { cues: whisperSegmentsToCues(result.segments), source: "whisper" };
}

// POST /api/media/subtitles
// body: { url: string, lang?: string }
export async function getSubtitles(req, res) {
  const { url, lang } = req.body;

  if (!url) {
    return res.status(400).json({ error: "Video URL zaroori hai." });
  }

  const videoId = extractYoutubeId(url);
  if (!videoId) {
    return res.status(400).json({ error: "Ye ek valid YouTube link nahi lag raha." });
  }

  try {
    const [{ cues: items, source }, meta] = await Promise.all([
      getCuesWithFallback(url, videoId, lang),
      fetchVideoMeta(url),
    ]);

    res.json({
      videoId,
      meta, // { title, channel, thumbnail } or null if oEmbed lookup failed
      language: lang || "auto",
      source, // "youtube" (real captions) or "whisper" (AI-generated)
      cues: items,                          // [{ text, offset, duration }, ...] for showing on screen
      plainText: transcriptToPlainText(items), // for "Transcript" tab
      srt: transcriptToSrt(items),             // for "Download" as .srt
    });
  } catch (err) {
    console.error(err);
    res.status(502).json({
      error: "Subtitles nahi nikaal saka — na YouTube par mile, na AI (Whisper) bana saka. " + err.message,
    });
  }
}

// GET /api/media/subtitles/download?url=...&lang=...
// Streams the .srt file directly, for the "Download" button.
export async function downloadSubtitles(req, res) {
  const { url, lang } = req.query;

  if (!url) {
    return res.status(400).json({ error: "Video URL zaroori hai." });
  }

  const videoId = extractYoutubeId(url);
  if (!videoId) {
    return res.status(400).json({ error: "Ye ek valid YouTube link nahi lag raha." });
  }

  try {
    const { cues: items } = await getCuesWithFallback(url, videoId, lang);
    const srt = transcriptToSrt(items);
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${videoId}.srt"`);
    res.send(srt);
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: "Subtitles nahi nikaal saka." });
  }
}
