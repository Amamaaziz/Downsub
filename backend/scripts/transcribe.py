"""
Fallback subtitle generator for videos that don't have YouTube captions.

Usage:
    python transcribe.py <youtube_url>

Prints a single JSON object to stdout:
    { "language": "en", "segments": [ { "start": 0.0, "end": 2.4, "text": "..." }, ... ] }

On failure, prints { "error": "..." } and exits with a non-zero status.

Requirements (install once on the server/machine running the backend):
    pip install yt-dlp openai-whisper
    Also needs ffmpeg on PATH (Windows: winget install ffmpeg).
"""
import sys
import json
import tempfile
import os

def fail(message):
    print(json.dumps({"error": message}))
    sys.exit(1)

def main():
    if len(sys.argv) < 2:
        fail("No URL provided.")

    url = sys.argv[1]
    # Smaller model = faster but less accurate. "base" is a good default on CPU.
    model_size = os.environ.get("WHISPER_MODEL", "base")

    try:
        import yt_dlp
    except ImportError:
        fail("yt-dlp is not installed. Run: pip install yt-dlp")

    try:
        import whisper
    except ImportError:
        fail("openai-whisper is not installed. Run: pip install openai-whisper")

    with tempfile.TemporaryDirectory() as tmp_dir:
        audio_path_template = os.path.join(tmp_dir, "audio.%(ext)s")

        ydl_opts = {
            "format": "bestaudio/best",
            "outtmpl": audio_path_template,
            "postprocessors": [{
                "key": "FFmpegExtractAudio",
                "preferredcodec": "wav",
                "preferredquality": "192",
            }],
            "quiet": True,
            "no_warnings": True,
        }

        try:
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                ydl.download([url])
        except Exception as e:
            fail(f"Could not download audio: {e}")

        audio_file = os.path.join(tmp_dir, "audio.wav")
        if not os.path.exists(audio_file):
            fail("Audio file was not created — download may have failed.")

        try:
            model = whisper.load_model(model_size)
            result = model.transcribe(audio_file, fp16=False)
        except Exception as e:
            fail(f"Transcription failed: {e}")

        segments = [
            {"start": s["start"], "end": s["end"], "text": s["text"].strip()}
            for s in result.get("segments", [])
        ]

        print(json.dumps({
            "language": result.get("language", "unknown"),
            "segments": segments,
        }))

if __name__ == "__main__":
    main()
