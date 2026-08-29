import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const scriptPath = path.join(__dirname, "..", "..", "scripts", "transcribe.py");

// Windows usually only has "python", not "python3" — try both.
const PYTHON_BIN = process.env.PYTHON_BIN || (process.platform === "win32" ? "python" : "python3");

// Runs scripts/transcribe.py <url> and resolves with
// { language, segments: [{ start, end, text }, ...] }.
// This can take a while (audio download + AI transcription), so give it
// a generous timeout — long videos may take several minutes on CPU.
export function transcribeWithWhisper(url, { timeoutMs = 15 * 60 * 1000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(PYTHON_BIN, [scriptPath, url]);

    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error("Transcription timed out."));
    }, timeoutMs);

    child.stdout.on("data", (chunk) => { stdout += chunk; });
    child.stderr.on("data", (chunk) => { stderr += chunk; });

    child.on("error", (err) => {
      clearTimeout(timer);
      // ENOENT usually means Python itself isn't installed / not on PATH.
      reject(new Error(`Could not start Python (${PYTHON_BIN}): ${err.message}`));
    });

    child.on("close", () => {
      clearTimeout(timer);
      try {
        const data = JSON.parse(stdout.trim().split("\n").pop());
        if (data.error) return reject(new Error(data.error));
        resolve(data);
      } catch {
        reject(new Error(stderr || "Transcription script gave an unreadable response."));
      }
    });
  });
}

// Converts Whisper's {start, end, text} (seconds) into the same shape the
// rest of the app already uses: {text, offset, duration} in milliseconds.
export function whisperSegmentsToCues(segments) {
  return segments.map((s) => ({
    text: s.text,
    offset: Math.round(s.start * 1000),
    duration: Math.round((s.end - s.start) * 1000),
  }));
}
