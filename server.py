#!/usr/bin/env python3
"""
MindEase - Local Python Server with SQLite Database API
Serves static web files and provides REST API endpoints for persistent storage.
Uses only Python Standard Library (no external dependencies required).
"""

import http.server
import socketserver
import json
import sqlite3
import os
import sys
import urllib.parse
from datetime import datetime

PORT = 8000
DB_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mindease.db")
WEB_DIR = os.path.dirname(os.path.abspath(__file__))


def init_db():
    """Initialize SQLite tables for MindEase persistence."""
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    # Mood Logs Table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS mood_logs (
            id TEXT PRIMARY KEY,
            date TEXT,
            timestamp TEXT,
            mood TEXT,
            mood_label TEXT,
            mood_emoji TEXT,
            sleep_hours REAL,
            energy_level INTEGER,
            focus_level INTEGER,
            tags TEXT,
            notes TEXT
        )
    """)

    # Stress Assessments Table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS assessments (
            id TEXT PRIMARY KEY,
            date TEXT,
            timestamp TEXT,
            score INTEGER,
            max_score INTEGER,
            level TEXT,
            summary TEXT,
            category_scores TEXT
        )
    """)

    # Activity Logs Table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS activity_logs (
            id TEXT PRIMARY KEY,
            date TEXT,
            timestamp TEXT,
            type TEXT,
            duration_minutes INTEGER,
            feedback TEXT
        )
    """)

    conn.commit()
    conn.close()
    print(f"[*] SQLite database ready at: {DB_FILE}")


class MindEaseRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WEB_DIR, **kwargs)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)

        if parsed.path.startswith("/api/"):
            self.handle_api_get(parsed.path, urllib.parse.parse_qs(parsed.query))
        else:
            super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)

        if parsed.path.startswith("/api/"):
            content_length = int(self.headers.get("Content-Length", 0))
            body_data = self.rfile.read(content_length).decode("utf-8")
            try:
                payload = json.loads(body_data) if body_data else {}
            except json.JSONDecodeError:
                payload = {}
            self.handle_api_post(parsed.path, payload)
        else:
            self.send_error(404, "Endpoint Not Found")

    def send_json(self, data, status=200):
        response_bytes = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(response_bytes)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(response_bytes)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    # --- API GET Router ---
    def handle_api_get(self, path, query):
        conn = sqlite3.connect(DB_FILE)
        cursor = conn.cursor()

        if path == "/api/status":
            self.send_json({
                "status": "online",
                "app": "MindEase",
                "version": "1.0.0",
                "database": "SQLite",
                "time": datetime.now().isoformat()
            })

        elif path == "/api/logs":
            cursor.execute("SELECT * FROM mood_logs ORDER BY timestamp DESC")
            rows = cursor.fetchall()
            logs = []
            for r in rows:
                logs.append({
                    "id": r[0],
                    "date": r[1],
                    "timestamp": r[2],
                    "mood": r[3],
                    "moodLabel": r[4],
                    "moodEmoji": r[5],
                    "sleepHours": r[6],
                    "energyLevel": r[7],
                    "focusLevel": r[8],
                    "tags": json.loads(r[9]) if r[9] else [],
                    "notes": r[10]
                })
            self.send_json({"logs": logs})

        elif path == "/api/assessments":
            cursor.execute("SELECT * FROM assessments ORDER BY timestamp DESC")
            rows = cursor.fetchall()
            assessments = []
            for r in rows:
                assessments.append({
                    "id": r[0],
                    "date": r[1],
                    "timestamp": r[2],
                    "score": r[3],
                    "maxScore": r[4],
                    "level": r[5],
                    "summary": r[6],
                    "categoryScores": json.loads(r[7]) if r[7] else {}
                })
            self.send_json({"assessments": assessments})

        elif path == "/api/export":
            cursor.execute("SELECT * FROM mood_logs ORDER BY timestamp DESC")
            logs = cursor.fetchall()
            cursor.execute("SELECT * FROM assessments ORDER BY timestamp DESC")
            assessments = cursor.fetchall()
            cursor.execute("SELECT * FROM activity_logs ORDER BY timestamp DESC")
            activities = cursor.fetchall()

            self.send_json({
                "exportedAt": datetime.now().isoformat(),
                "logsCount": len(logs),
                "assessmentsCount": len(assessments),
                "activitiesCount": len(activities)
            })

        else:
            self.send_error(404, f"Unknown API endpoint: {path}")

        conn.close()

    # --- API POST Router ---
    def handle_api_post(self, path, payload):
        conn = sqlite3.connect(DB_FILE)
        cursor = conn.cursor()

        if path == "/api/logs":
            log_id = payload.get("id", f"log_{int(datetime.now().timestamp() * 1000)}")
            cursor.execute("""
                INSERT OR REPLACE INTO mood_logs 
                (id, date, timestamp, mood, mood_label, mood_emoji, sleep_hours, energy_level, focus_level, tags, notes)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                log_id,
                payload.get("date", datetime.now().strftime("%Y-%m-%d")),
                payload.get("timestamp", datetime.now().isoformat()),
                payload.get("mood", "calm"),
                payload.get("moodLabel", "Calm"),
                payload.get("moodEmoji", "😌"),
                payload.get("sleepHours", 7.5),
                payload.get("energyLevel", 6),
                payload.get("focusLevel", 6),
                json.dumps(payload.get("tags", [])),
                payload.get("notes", "")
            ))
            conn.commit()
            self.send_json({"success": True, "id": log_id})

        elif path == "/api/assessments":
            assess_id = payload.get("id", f"assess_{int(datetime.now().timestamp() * 1000)}")
            cursor.execute("""
                INSERT OR REPLACE INTO assessments
                (id, date, timestamp, score, max_score, level, summary, category_scores)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                assess_id,
                payload.get("date", datetime.now().strftime("%Y-%m-%d")),
                payload.get("timestamp", datetime.now().isoformat()),
                payload.get("score", 0),
                payload.get("maxScore", 40),
                payload.get("level", "Low Stress"),
                payload.get("summary", ""),
                json.dumps(payload.get("categoryScores", {}))
            ))
            conn.commit()
            self.send_json({"success": True, "id": assess_id})

        else:
            self.send_error(404, f"Unknown API POST endpoint: {path}")

        conn.close()


def main():
    init_db()

    # Check if test mode flag is present
    if "--test" in sys.argv:
        print("[OK] MindEase server and SQLite database initialized successfully in test mode.")
        return

    # Allow port override
    port = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else PORT

    print("\n=======================================================")
    print("  MindEase Wellness Platform Local Server")
    print(f"  Running at: http://localhost:{port}")
    print(f"  SQLite DB:  {DB_FILE}")
    print("  Press Ctrl+C to stop the server.")
    print("=======================================================\n")

    # Start multi-threaded server
    class ThreadedServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
        daemon_threads = True
        allow_reuse_address = True

    try:
        with ThreadedServer(("", port), MindEaseRequestHandler) as httpd:
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down MindEase server...")


if __name__ == "__main__":
    main()
