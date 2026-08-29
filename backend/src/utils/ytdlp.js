import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const YTDLP_BIN = process.env.YTDLP_BIN || "yt-dlp";

// Runs a yt-dlp command and collects its stdout/stderr.
function runYtDlp(args, { timeoutMs = 10 * 60 * 1000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(YTDLP_BIN, args);
    let stdout = "";
    let stderr = "";

    const timer = setTimeout(() => {
      child.kill();
      reject(new Error("yt-dlp timed out."));
    }, timeoutMs);

    child.stdout.on("data", (c) => { stdout += c; });
    child.stderr.on("data", (c) => { stderr += c; });

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(new Error(`Could not start yt-dlp (${YTDLP_BIN}): ${err.message}. Is it installed and on PATH?`));
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0) return reject(new Error(stderr.trim() || `yt-dlp exited with code ${code}`));
      resolve({ stdout, stderr });
    });
  });
}

// GET /api/media/info — works for YouTube, TikTok, Instagram, Twitter/X,
// Facebook, Vimeo, and 1000+ other sites yt-dlp supports.
export async function getVideoInfo(url) {
  const { stdout } = await runYtDlp(["-j", "--no-warnings", url]);
  const data = JSON.parse(stdout.trim().split("\n")[0]);
  return {
    title: data.title,
    uploader: data.uploader || data.channel || null,
    thumbnail: data.thumbnail || null,
    durationSeconds: data.duration || null,
    extractor: data.extractor_key,
  };
}

const VIDEO_QUALITY_FORMATS = {
  "360p": "bv*[height<=360]+ba/b[height<=360]",
  "720p": "bv*[height<=720]+ba/b[height<=720]",
  "1080p": "bv*[height<=1080]+ba/b[height<=1080]",
  "4K": "bv*[height<=2160]+ba/b[height<=2160]",
};

const AUDIO_QUALITY_OPTIONS = {
  "MP3 128k": ["--extract-audio", "--audio-format", "mp3", "--audio-quality", "128K"],
  "MP3 320k": ["--extract-audio", "--audio-format", "mp3", "--audio-quality", "320K"],
  "WAV": ["--extract-audio", "--audio-format", "wav"],
  "AAC": ["--extract-audio", "--audio-format", "aac"],
};

// Downloads video or audio to a fresh temp folder and returns the resulting
// file's path + a suggested filename. Caller is responsible for deleting
// the temp folder once the file has been sent to the client.
export async function downloadMedia(url, { kind, quality }) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "grabsub-"));
  const outputTemplate = path.join(tmpDir, "%(title).80s.%(ext)s");

  const args = ["--no-warnings", "-o", outputTemplate];

  if (kind === "audio") {
    args.push(...(AUDIO_QUALITY_OPTIONS[quality] || AUDIO_QUALITY_OPTIONS["MP3 128k"]));
    args.push("-f", "bestaudio");
  } else {
    args.push("-f", VIDEO_QUALITY_FORMATS[quality] || VIDEO_QUALITY_FORMATS["720p"]);
    args.push("--merge-output-format", "mp4");
  }

  args.push(url);

  await runYtDlp(args);

  const files = fs.readdirSync(tmpDir);
  if (files.length === 0) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    throw new Error("Download finished but no file was produced.");
  }

  const filePath = path.join(tmpDir, files[0]);
  return { filePath, tmpDir, fileName: files[0] };
}

export function cleanupTempDir(tmpDir) {
  fs.rm(tmpDir, { recursive: true, force: true }, () => {});
}
