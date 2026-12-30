"""Local preview server for the portfolio (started by "Open Editor.bat").

Python's built-in server ignores Range requests, so videos cannot be seeked or restarted.
This adds them, and turns off caching so saved edits show on a normal refresh.

It also gives the editor a small API, reachable only from this computer:
  GET  /api/content            the content file as text
  PUT  /api/content            save it (the previous version is kept in admin/.backups)
  POST /api/media?slug=&name=  add a picture or video; big videos are made smaller with FFmpeg
  GET  /api/job?id=            progress and result of adding a file
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import uuid
from urllib.parse import parse_qs, urlparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 47321


CONTENT = os.path.join(ROOT, "data", "content.js")
BACKUPS = os.path.join(ROOT, "admin", ".backups")
MAX_VIDEO = 15_000_000   # bytes; larger videos are compressed to stay under this
MAX_IMAGE = 1_500_000
VIDEO_EXT = {".mp4", ".mov", ".webm", ".m4v"}
IMAGE_EXT = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"}
JOBS = {}
QUEUE = threading.Lock()  # one conversion at a time
NAMES = threading.Lock()
FFMPEG, FFPROBE = shutil.which("ffmpeg"), shutil.which("ffprobe")


def safe(text, fallback):
    return re.sub(r"[^a-z0-9_]+", "-", text.lower()).strip("-")[:60].strip("-") or fallback


def reserve(folder, base, ext):
    """A new file name in folder that never replaces an existing file."""
    os.makedirs(folder, exist_ok=True)
    with NAMES:
        n = 1
        while True:
            path = os.path.join(folder, f"{base}{'' if n == 1 else '-' + str(n)}{ext}")
            try:
                os.close(os.open(path, os.O_CREAT | os.O_EXCL))
                return path
            except FileExistsError:
                n += 1


def rel(path):
    return os.path.relpath(path, ROOT).replace(os.sep, "/")


def probe(path):
    out = subprocess.run([FFPROBE, "-v", "error", "-show_streams", "-show_format", "-of", "json", path],
                         capture_output=True, text=True, encoding="utf-8", check=True).stdout
    info = json.loads(out)
    video = next(s for s in info["streams"] if s["codec_type"] == "video")
    w, h = video["width"], video["height"]
    turn = next((d.get("rotation", 0) for d in video.get("side_data_list", []) if "rotation" in d), 0)
    if abs(int(turn)) % 180 == 90:
        w, h = h, w
    return {"w": w, "h": h, "codec": video["codec_name"], "pix": video.get("pix_fmt", ""),
            "audio": any(s["codec_type"] == "audio" for s in info["streams"]),
            "duration": float(info["format"].get("duration", 0) or 0)}


def ffmpeg(args, cwd=None, job=None, duration=0, start=0.0, share=1.0):
    proc = subprocess.Popen([FFMPEG, "-v", "error", "-nostats", "-progress", "pipe:1", "-y", *args], cwd=cwd,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace")
    tail = []
    for line in proc.stdout:
        tail = (tail + [line.strip()])[-15:]
        if job and duration and line.startswith("out_time_us=") and line[12:].strip().isdigit():
            job["progress"] = round(start + share * min(1, int(line[12:]) / 1e6 / duration), 3)
    if proc.wait():
        raise RuntimeError(next((t for t in reversed(tail) if "=" not in t and t), "FFmpeg failed"))


def add_video(job, src, folder, base, size):
    if not FFMPEG or not FFPROBE:
        if size > 95_000_000:
            raise RuntimeError("too-big-no-ffmpeg")
        path = reserve(folder, base, job["ext"])
        shutil.move(src, path)
        return {"type": "video", "src": rel(path)}
    info, work = probe(src), os.path.dirname(src)
    fits = size <= MAX_VIDEO and info["codec"] == "h264" and info["pix"] == "yuv420p" and job["ext"] == ".mp4"
    done = os.path.join(work, "done.mp4")
    if fits:
        ffmpeg(["-i", src, "-map", "0:v:0", "-map", "0:a:0?", "-c", "copy", "-movflags", "+faststart", done])
    else:
        seconds = max(info["duration"], 0.5)
        sound = 128 if info["audio"] else 0
        rate = int(min(9000, max(150, MAX_VIDEO * 8 * 0.95 / 1000 / seconds - sound)))
        longest = 1920 if rate >= 500 else 1280  # very long films look better a little smaller
        scale = (f"scale='if(gte(iw,ih),min({longest},iw),-2)':'if(gte(iw,ih),-2,min({longest},ih))':flags=lanczos,"
                 "scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p")
        common = ["-i", src, "-vf", scale, "-c:v", "libx264", "-preset", "slow", "-profile:v", "high",
                  "-b:v", f"{rate}k", "-maxrate", f"{rate * 3}k", "-bufsize", f"{rate * 6}k"]
        ffmpeg([*common, "-pass", "1", "-an", "-f", "null", os.devnull], work, job, seconds, 0, 0.4)
        audio = ["-c:a", "aac", "-b:a", "128k"] if info["audio"] else ["-an"]
        ffmpeg([*common, "-pass", "2", *audio, "-map_metadata", "-1", "-movflags", "+faststart", done], work, job, seconds, 0.4, 0.5)
    at = min(info["duration"] * 0.3, 5)
    poster, preview = os.path.join(work, "p.jpg"), os.path.join(work, "v.mp4")
    ffmpeg(["-ss", f"{at:.2f}", "-i", done, "-frames:v", "1", "-vf", "scale='min(1600,iw)':-2", "-q:v", "3", poster])
    ffmpeg(["-ss", f"{at:.2f}", "-t", "6", "-i", done, "-an", "-vf", "scale=-2:'min(540,ih)',fps=30,format=yuv420p", "-c:v", "libx264",
            "-crf", "26", "-movflags", "+faststart", preview])
    path = reserve(folder, base, ".mp4")
    stem = os.path.splitext(os.path.basename(path))[0]
    poster_to, preview_to = reserve(folder, stem + "-poster", ".jpg"), reserve(folder, stem + "-preview", ".mp4")
    for a, b in ((done, path), (poster, poster_to), (preview, preview_to)):
        shutil.move(a, b)
    out = {"type": "video", "src": rel(path), "poster": rel(poster_to), "preview": rel(preview_to), "ratio": round(info["w"] / info["h"], 4)}
    if not info["audio"]:
        out["sound"] = False
    return out


def add_image(job, src, folder, base, size):
    ext, out = job["ext"], {"type": "image"}
    if FFMPEG and ext not in (".svg", ".gif"):
        info = probe(src)
        out["ratio"] = round(info["w"] / info["h"], 4)
        if size > MAX_IMAGE:
            small = os.path.join(os.path.dirname(src), "small.webp")
            ffmpeg(["-i", src, "-vf", "scale='min(2400,iw)':-2", "-frames:v", "1", "-c:v", "libwebp", "-quality", "88", small])
            src, ext = small, ".webp"
    path = reserve(folder, base, ext)
    shutil.move(src, path)
    out["src"] = rel(path)
    return out


def run_job(job, src, folder, base, size):
    work = os.path.dirname(src)
    try:
        with QUEUE:
            job["state"] = "working"
            add = add_video if job["ext"] in VIDEO_EXT else add_image if job["ext"] in IMAGE_EXT else None
            if add:
                job["result"] = add(job, src, folder, base, size)
            else:
                path = reserve(folder, base, job["ext"])
                shutil.move(src, path)
                job["result"] = {"type": "file", "src": rel(path)}
        job["result"]["bytes"] = os.path.getsize(os.path.join(ROOT, job["result"]["src"]))
        job["result"]["was"] = size
        job["state"] = "done"
    except Exception as err:  # shown to the user in the editor
        job.update(state="error", error=str(err)[:300])
    finally:
        shutil.rmtree(work, ignore_errors=True)


class Handler(SimpleHTTPRequestHandler):
    remaining = None  # bytes left to send for a range response

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def allowed(self):
        """Only the editor page itself may use the API: other websites open in the browser must not."""
        hosts = {f"127.0.0.1:{PORT}", f"localhost:{PORT}"}
        origin = self.headers.get("Origin")
        return (self.headers.get("Host") in hosts and self.headers.get("X-Editor") == "1"
                and (origin is None or origin.removeprefix("http://") in hosts))

    def reply(self, data, code=200):
        body = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def api(self):
        url = urlparse(self.path)
        query = {k: v[0] for k, v in parse_qs(url.query).items()}
        length = int(self.headers.get("Content-Length") or 0)
        if not self.allowed():
            self.close_connection = True
            return self.reply({"error": "forbidden"}, 403)
        route = (self.command, url.path)
        if route == ("GET", "/api/content"):
            with open(CONTENT, encoding="utf-8") as f:
                return self.reply({"text": f.read(), "version": str(os.stat(CONTENT).st_mtime_ns), "ffmpeg": bool(FFMPEG and FFPROBE)})
        if route == ("PUT", "/api/content"):
            body = self.rfile.read(length)
            if b"window.SITE_CONTENT" not in body:
                return self.reply({"error": "bad content"}, 400)
            # Refuse to overwrite edits made elsewhere (another tab, or by hand) since this page loaded.
            if query.get("version") != str(os.stat(CONTENT).st_mtime_ns):
                return self.reply({"error": "changed"}, 409)
            os.makedirs(BACKUPS, exist_ok=True)
            shutil.copy2(CONTENT, os.path.join(BACKUPS, time.strftime("content-%Y%m%d-%H%M%S.js")))
            for old in sorted(os.listdir(BACKUPS))[:-30]:
                os.remove(os.path.join(BACKUPS, old))
            with open(CONTENT + ".tmp", "wb") as f:
                f.write(body)
            os.replace(CONTENT + ".tmp", CONTENT)
            return self.reply({"version": str(os.stat(CONTENT).st_mtime_ns)})
        if route == ("POST", "/api/media"):
            stem, ext = os.path.splitext(query.get("name", "file"))
            ext, slug = ext.lower(), safe(query.get("slug", ""), "project")
            if ext not in VIDEO_EXT | IMAGE_EXT | {".pdf"}:
                self.close_connection = True
                return self.reply({"error": "file-type"}, 400)
            src = os.path.join(tempfile.mkdtemp(prefix="portfolio-"), "in" + ext)
            with open(src, "wb") as f:
                left = length
                while left > 0:
                    chunk = self.rfile.read(min(1 << 20, left))
                    if not chunk:
                        break
                    f.write(chunk)
                    left -= len(chunk)
            if left:
                shutil.rmtree(os.path.dirname(src), ignore_errors=True)
                return None  # the upload was interrupted
            folder = os.path.join(ROOT, "assets", *([slug] if slug in ("profile", "cv") else ["projects", slug]))
            job = {"id": uuid.uuid4().hex, "state": "waiting", "progress": 0, "ext": ext}
            JOBS[job["id"]] = job
            threading.Thread(target=run_job, args=(job, src, folder, safe(stem, "file"), length), daemon=True).start()
            return self.reply(job)
        if route == ("GET", "/api/job"):
            job = JOBS.get(query.get("id"))
            return self.reply(job or {"state": "error", "error": "unknown job"})
        return self.reply({"error": "not found"}, 404)

    def do_GET(self):
        return self.api() if self.path.startswith("/api/") else super().do_GET()

    def do_PUT(self):
        return self.api()

    def do_POST(self):
        return self.api()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("Accept-Ranges", "bytes")
        super().end_headers()

    def send_head(self):
        self.remaining = None
        path = self.translate_path(self.path)
        match = re.fullmatch(r"bytes=(\d*)-(\d*)", self.headers.get("Range", "").strip())
        if not match or not any(match.groups()) or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        first, last = match.groups()
        if first:
            start, end = int(first), min(int(last), size - 1) if last else size - 1
        else:  # "bytes=-500" means the last 500 bytes
            start, end = max(size - int(last), 0), size - 1
        if start > end:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return None
        file = open(path, "rb")
        file.seek(start)
        self.remaining = end - start + 1
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(self.remaining))
        self.end_headers()
        return file

    def copyfile(self, source, outputfile):
        try:
            if self.remaining is None:
                return super().copyfile(source, outputfile)
            while self.remaining > 0:
                chunk = source.read(min(256 * 1024, self.remaining))
                if not chunk:
                    break
                outputfile.write(chunk)
                self.remaining -= len(chunk)
        except ConnectionError:
            self.close_connection = True  # the browser stopped reading, which is normal for video

    def log_message(self, *args):
        pass


class Server(ThreadingHTTPServer):
    request_queue_size = 128  # pages with many videos open many connections at once
    allow_reuse_address = False  # on Windows, reuse would let two servers share the port


if __name__ == "__main__":
    try:
        server = Server(("127.0.0.1", PORT), Handler)
    except OSError:
        sys.exit(1)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
