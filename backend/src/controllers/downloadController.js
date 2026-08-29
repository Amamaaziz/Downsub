import fs from "node:fs";
import { getVideoInfo, downloadMedia, cleanupTempDir } from "../utils/ytdlp.js";

// GET /api/media/info?url=...
// Works for YouTube, TikTok, Instagram, Twitter/X, Facebook, Vimeo, etc.
export async function mediaInfo(req, res) {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: "Video URL zaroori hai." });

  try {
    const info = await getVideoInfo(url);
    res.json(info);
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: "Video ki info nahi mil saki. Link check karein ya video private/restricted ho sakta hai." });
  }
}

// GET /api/media/download?url=...&kind=video|audio&quality=720p
// Streams the actual file back and cleans up the temp folder afterwards.
export async function mediaDownload(req, res) {
  const { url, kind = "video", quality } = req.query;
  if (!url) return res.status(400).json({ error: "Video URL zaroori hai." });

  let tmpDir;
  try {
    const result = await downloadMedia(url, { kind, quality });
    tmpDir = result.tmpDir;

    res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(result.fileName)}"`);
    const stream = fs.createReadStream(result.filePath);
    stream.pipe(res);
    stream.on("close", () => cleanupTempDir(tmpDir));
    stream.on("error", () => cleanupTempDir(tmpDir));
  } catch (err) {
    console.error(err);
    if (tmpDir) cleanupTempDir(tmpDir);
    res.status(502).json({
      error: "Download nahi ho saka. " + err.message,
    });
  }
}
