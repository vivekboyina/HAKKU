import argparse
import errno
import webbrowser
import json
import os
import re
import logging
import mimetypes
from time import monotonic
from provider import trace_id, connection, post, answer, Problem
from config import load_env, ENV_FILE
from conversations import Store
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

HERE = Path(__file__).resolve().parent


load_env()
STT_MODEL = os.environ.get("GROQ_STT_MODEL", "whisper-large-v3")


DATA = json.loads((HERE.parent / "frontend" / "src" / "data" / "workflows.json").read_text(encoding="utf-8"))
STAGES = {"before": "car", "during": "during", "after": "after"}
FIELDS = ("buyer", "seller", "product", "imei", "date", "amount")

def classify(text):
    t = (text or "").lower().strip()
    if len(re.sub(r"[\W\d_]", "", t)) < 4:
        return None
    best, top = None, 0
    for intent, spec in DATA["intents"].items():
        score = sum(1 for k in spec["keywords"] if k.lower() in t)
        if score > top:
            best, top = intent, score
    return best


def draft(fields, lang):
    text = DATA["after"]["complaint"]["template"]["te" if lang == "te" else "en"]
    for k in FIELDS:
        text = text.replace("{" + k + "}", str(fields.get(k) or "").strip() or "________")
    return text


def transcribe(audio, mime, lang):
    b = uuid.uuid4().hex
    parts = []

    def field(n, v):
        parts.append(f'--{b}\r\nContent-Disposition: form-data; name="{n}"\r\n\r\n{v}\r\n'.encode())

    field("model", STT_MODEL)
    field("response_format", "json")
    field("temperature", "0")
    if lang in ("te", "en"):
        field("language", lang)

    ext = "webm" if "webm" in mime else "mp4" if ("mp4" in mime or "m4a" in mime) else "ogg" if "ogg" in mime else "wav"
    parts.append(f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="audio.{ext}"\r\n'
                 f"Content-Type: {mime}\r\n\r\n".encode() + audio + b"\r\n")
    parts.append(f"--{b}--\r\n".encode())
    r = post("/audio/transcriptions", b"".join(parts), "multipart/form-data; boundary=" + b, speech=True)
    return (r.get("text") or "").strip()



store = Store()
DIST = HERE.parent / "frontend" / "dist"
CHAT = re.compile(r"/api/conversations/([0-9a-f-]{36})(/messages)?")

class Handler(BaseHTTPRequestHandler):
    timeout = 40

    def send_body(self, status, data, mime="application/json; charset=utf-8"):
        if not isinstance(data, bytes):
            data = json.dumps(data, ensure_ascii=False).encode()
        self.result_status = status
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Request-ID", trace_id.get())
        self.send_header("X-HAKKU-Source","python")
        self.send_header("X-HAKKU-API", "chat-v3")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(data)

    def log_request(self, code="-", size="-"):
        pass  # handle_api records status, category and elapsed time together.

    def raw(self, limit):
        n = int(self.headers.get("Content-Length", "0"))
        if n < 0 or n > limit:
            raise Problem(413, "Request exceeds the size limit.")
        return self.rfile.read(n)

    def route(self):
        u = urlparse(self.path)
        path = u.path.rstrip("/")
        match = CHAT.fullmatch(path)
        if self.command == "GET":
            if path == "/api/health":
                return self.send_body(200, {"status":"ok", "apiVersion":"chat-v3", "configured":bool(connection("/chat/completions")[1]), "speech":bool(connection("/audio/transcriptions", speech=True)[1])})
            if match and not match[2]:
                return self.send_body(200, {"messages":store.history(match[1])})
            if path.startswith("/api/workflows/") and path.split("/")[-1] in STAGES:
                return self.send_body(200, DATA[STAGES[path.split("/")[-1]]])
            if path in ("", "/index.html", "/hakku-icon.svg") or path.startswith("/assets/"):
                f = (DIST / (path.lstrip("/") or "index.html")).resolve()
                if DIST in f.parents and f.is_file():
                    return self.send_body(200, f.read_bytes(), mimetypes.guess_type(f.name)[0] or "application/octet-stream")
        elif self.command == "DELETE" and match and not match[2]:
            store.clear(match[1])
            return self.send_body(200, {"cleared":True})
        elif self.command == "POST":
            if path == "/api/ai/transcribe":
                q = parse_qs(u.query)
                mime = q.get("mime", ["audio/webm"])[0]
                if mime not in ("audio/webm","audio/ogg","audio/mp4","audio/wav"):
                    raise Problem(415, "Unsupported audio format.")
                audio = self.raw(4000000)
                if not audio:
                    raise Problem(400, "Recording was empty.")
                return self.send_body(200, {"text":transcribe(audio,mime,q.get("lang",["auto"])[0])})
            if self.headers.get_content_type() != "application/json":
                raise Problem(415, "Send a JSON object.")
            b = json.loads(self.raw(50000))
            if not isinstance(b, dict):
                raise Problem(400, "Expected a JSON object.")
            if path == "/api/conversations":
                return self.send_body(201, {"id":store.create()})
            if match and match[2]:
                text, turn, lang, stage = (b.get(k) for k in ("text","requestId","language","stage"))
                if not isinstance(text,str) or not 1 <= len(text.strip()) <= 4000:
                    raise Problem(400, "Enter a message of 1–4000 characters.")
                if not isinstance(turn,str) or not re.fullmatch(r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}",turn):
                    raise Problem(400, "A valid requestId is required.")
                if lang not in ("en","te","tanglish") or stage not in (None,"before","during","after"):
                    raise Problem(400, "Invalid language or stage.")
                return self.send_body(200, {"messages":store.send(match[1],turn,text.strip(),lang,stage)})
            if path == "/api/workflows/classify" and isinstance(b.get("text"),str):
                intent = classify(b["text"])
                return self.send_body(200, {"intent":intent,"stage":DATA["intents"][intent]["stage"] if intent else None})
            if path == "/api/complaints/draft" and isinstance(b.get("fields"),dict):
                return self.send_body(200, {"draft":draft(b["fields"],b.get("lang"))})
        raise Problem(404, "Route not found.", "route")

    def handle_api(self):
        token = trace_id.set(uuid.uuid4().hex)
        started = monotonic()
        path = urlparse(self.path).path
        match = CHAT.fullmatch(path)
        route = "/api/conversations/{id}" + (match[2] or "") if match else path if path in ("/api/conversations","/api/health","/api/ai/transcribe") else "other"
        category = "ok"
        try:
            origin = self.headers.get("Origin")
            if origin and urlparse(origin).netloc != self.headers.get("Host"):
                raise Problem(403, "Cross-origin requests are disabled.")
            self.route()
        except Problem as exc:
            category = exc.code
            self.send_body(exc.status, {"code":exc.code, "error":str(exc)})
        except (ValueError, UnicodeError):
            category = "invalid_request"
            self.send_body(400, {"error":"Invalid request encoding or length."})
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception:
            category = "unexpected"
            logging.error("id=%s handler failed", trace_id.get())
            self.send_body(500, {"error":"Unexpected server error."})

        finally:
            logging.info("id=%s method=%s route=%s status=%s category=%s duration_ms=%d",
                         trace_id.get(), self.command, route, getattr(self,"result_status","disconnected"),
                         category, (monotonic()-started)*1000)
            trace_id.reset(token)

    do_GET = do_POST = do_DELETE = handle_api

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(message)s")
    port = int(os.getenv("PORT","8787"))
    parser = argparse.ArgumentParser(description="Run HAKKU frontend and chat API together.")
    parser.add_argument("--open", action="store_true", help="Open the matching UI, selecting a free port if needed.")
    parser.add_argument("--serve", action="store_true", help="Keep serving the configured backend port after a generation check (Vite development).")
    parser.add_argument("--check-ai", action="store_true",
                        help="Send a real completion, print its reply and exit. With --open, then launch the tested server.")
    parser.add_argument("--prompt-key", action="store_true",
                        help="Enter AI_API_KEY privately for this process only.")
    args = parser.parse_args()
    if args.prompt_key:
        import getpass
        import sys
        if not sys.stdin.isatty():
            parser.exit(2, "A terminal is required for hidden key entry. Use backend/.env instead.\n")
        entered = getpass.getpass("Provider API key (hidden, used for this run): ").strip()
        if not entered:
            parser.exit(2, "No key entered.\n")
        os.environ["AI_API_KEY"] = entered
        if connection("/chat/completions")[0] == "https://api.groq.com/openai/v1":
            os.environ["GROQ_API_KEY"] = entered
    logging.info("Chat credential configured=%s", bool(connection("/chat/completions")[1]))
    if args.check_ai:
        try:
            reply = answer([{"role":"user","content":"Write one short greeting for someone opening HAKKU."}], "en", None)
        except Problem as exc:
            if not ENV_FILE.exists():
                logging.info("backend/.env is absent%s", " (found .env.txt; rename it to .env)" if ENV_FILE.with_name(".env.txt").exists() else "")
            parser.exit(1, f"Generation check failed [{exc.code}]: {exc}\n")
        print("Generation check passed. Model reply:", reply, flush=True)
        if not args.open and not args.serve:
            parser.exit(0)

    try:
        server = ThreadingHTTPServer((os.getenv("HOST", "127.0.0.1"), port), Handler)
    except OSError as exc:
        if exc.errno != errno.EADDRINUSE and getattr(exc, "winerror", None) != 10048:
            raise
        if not args.open:
            parser.exit(1, f"Port {port} is occupied. Run this server with --open or change PORT in backend/.env.\n")
        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    with server as http:
        url = f"http://127.0.0.1:{http.server_port}"
        logging.info("HAKKU chat-v3 is ready at %s", url)
        if args.open:
            webbrowser.open(url)
        http.serve_forever()
