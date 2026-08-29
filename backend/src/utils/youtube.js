// Pulls the 11-character video ID out of any common YouTube URL shape:
// https://www.youtube.com/watch?v=ID, https://youtu.be/ID,
// https://www.youtube.com/shorts/ID, https://m.youtube.com/watch?v=ID
export function extractYoutubeId(url) {
  try {
    const u = new URL(url.trim());
    if (u.hostname.includes("youtu.be")) {
      return u.pathname.slice(1).split("/")[0] || null;
    }
    if (u.hostname.includes("youtube.com")) {
      if (u.pathname.startsWith("/shorts/")) {
        return u.pathname.split("/")[2] || null;
      }
      const id = u.searchParams.get("v");
      if (id) return id;
    }
    return null;
  } catch {
    return null;
  }
}

// Converts seconds (float) to an SRT timestamp: 00:00:01,234
function toSrtTime(seconds) {
  const ms = Math.round((seconds % 1) * 1000);
  const totalSec = Math.floor(seconds);
  const s = totalSec % 60;
  const m = Math.floor(totalSec / 60) % 60;
  const h = Math.floor(totalSec / 3600);
  const pad = (n, len = 2) => String(n).padStart(len, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms, 3)}`;
}

// transcript items look like: { text, offset (ms), duration (ms) }
export function transcriptToSrt(items) {
  return items
    .map((item, i) => {
      const startSec = item.offset / 1000;
      const endSec = (item.offset + item.duration) / 1000;
      return `${i + 1}\n${toSrtTime(startSec)} --> ${toSrtTime(endSec)}\n${item.text}\n`;
    })
    .join("\n");
}

export function transcriptToPlainText(items) {
  return items.map((item) => item.text).join(" ");
}
