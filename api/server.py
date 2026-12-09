#!/usr/bin/env python3
"""Minimal zero-dependency persistent counter API for unicornthu.com."""
import json
import sqlite3
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DB_PATH = Path("/opt/unicorn-api/stats.db")
LOCK = threading.Lock()
VISIT_COOLDOWN = {}  # ip -> last_ts
CLASH_WINDOW = {}    # ip -> [timestamps]

def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.execute("CREATE TABLE IF NOT EXISTS counters (key TEXT PRIMARY KEY, val INTEGER NOT NULL)")
    defaults = [("advent", 342), ("resist", 218), ("visitors", 385)]
    for k, v in defaults:
        conn.execute("INSERT OR IGNORE INTO counters (key, val) VALUES (?, ?)", (k, v))
    conn.commit()
    conn.close()

def read_stats():
    conn = sqlite3.connect(DB_PATH)
    rows = dict(conn.execute("SELECT key, val FROM counters").fetchall())
    conn.close()
    return {
        "advent": int(rows.get("advent", 342)),
        "resist": int(rows.get("resist", 218)),
        "visitors": int(rows.get("visitors", 385)),
    }

def bump(key):
    with LOCK:
        conn = sqlite3.connect(DB_PATH)
        conn.execute("UPDATE counters SET val = val + 1 WHERE key = ?", (key,))
        conn.commit()
        rows = dict(conn.execute("SELECT key, val FROM counters").fetchall())
        conn.close()
    return {
        "advent": int(rows.get("advent", 342)),
        "resist": int(rows.get("resist", 218)),
        "visitors": int(rows.get("visitors", 385)),
    }

class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def _client_ip(self):
        return self.headers.get("X-Real-IP") or self.headers.get("X-Forwarded-For", "").split(",")[0].strip() or self.client_address[0]

    def _send_json(self, data, code=200):
        body = json.dumps(data).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.split("?")[0] == "/api/stats":
            self._send_json(read_stats())
        else:
            self._send_json({"error": "not found"}, 404)

    def do_POST(self):
        path = self.path.split("?")[0]
        ip = self._client_ip()
        now = time.time()
        if path == "/api/visit":
            last = VISIT_COOLDOWN.get(ip, 0)
            if now - last > 1800:
                VISIT_COOLDOWN[ip] = now
                self._send_json(bump("visitors"))
            else:
                self._send_json(read_stats())
            return
        if path == "/api/clash":
            length = int(self.headers.get("Content-Length", "0") or "0")
            raw = self.rfile.read(min(length, 1024)) if length > 0 else b"{}"
            try:
                payload = json.loads(raw.decode("utf-8"))
            except Exception:
                payload = {}
            side = payload.get("side")
            if side not in ("advent", "resist"):
                self._send_json({"error": "invalid side"}, 400)
                return
            recent = [t for t in CLASH_WINDOW.get(ip, []) if now - t < 60]
            if len(recent) >= 15:
                self._send_json(read_stats(), 429)
                return
            recent.append(now)
            CLASH_WINDOW[ip] = recent
            self._send_json(bump(side))
            return
        self._send_json({"error": "not found"}, 404)

if __name__ == "__main__":
    init_db()
    ThreadingHTTPServer(("127.0.0.1", 8787), Handler).serve_forever()
