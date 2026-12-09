"""Accept leads from Caddy and deliver them to the configured inbox and bot."""

import hashlib
import json
import logging
import os
import re
import smtplib
import sqlite3
import ssl
import threading
import time
from contextlib import closing
from email.message import EmailMessage
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import Request, urlopen
from uuid import UUID


CONSENT_VERSION = "lead-contact-v1"
DUAL_CONSENT_VERSION = "lead-dual-v2"
MAX_BODY_BYTES = 16_384
FIELDS = {"service": 160, "name": 100, "contact": 120, "text": 2000}


def parse_lead(body):
    supplied = json.loads(body)
    if not isinstance(supplied, dict):
        raise ValueError("Invalid lead")
    if supplied.get("consent") is not True or supplied.get("consentVersion") not in (CONSENT_VERSION, DUAL_CONSENT_VERSION):
        raise ValueError("Consent required")
    if not isinstance(supplied.get("id"), str):
        raise ValueError("Missing request ID")
    lead_id = str(UUID(supplied["id"]))
    delivery = supplied.get("delivery")
    if delivery not in ("email", "telegram", "both"):
        raise ValueError("Choose a delivery channel")
    if delivery == "both" and supplied.get("consentVersion") != DUAL_CONSENT_VERSION:
        raise ValueError("Dual delivery consent required")
    lead = {"consentVersion": supplied["consentVersion"], "delivery": delivery}
    for name, limit in FIELDS.items():
        field = supplied.get(name)
        if not isinstance(field, str) or len(field.encode("utf-16-le")) // 2 > limit:
            raise ValueError("Invalid field")
        field = field.strip()
        if name != "text" and not field:
            raise ValueError("Missing field")
        if name != "text" and any(mark in field for mark in "\r\n"):
            raise ValueError("Unexpected line break")
        lead[name] = field
    return lead_id, json.dumps(lead, ensure_ascii=False, sort_keys=True)


class Leads:
    def __init__(self, database):
        self.database = database
        with closing(self.connect()) as db, db:
            db.execute("PRAGMA journal_mode=WAL")
            db.execute("""CREATE TABLE IF NOT EXISTS leads (
                id TEXT PRIMARY KEY, digest TEXT NOT NULL, payload TEXT, accepted INTEGER NOT NULL,
                email_sent INTEGER NOT NULL DEFAULT 0, telegram_sent INTEGER NOT NULL DEFAULT 0,
                attempts INTEGER NOT NULL DEFAULT 0, retry_at INTEGER NOT NULL
            )""")

    def connect(self):
        db = sqlite3.connect(self.database)
        db.row_factory = sqlite3.Row
        return db

    def accept(self, lead_id, payload):
        digest = hashlib.sha256(payload.encode()).hexdigest()
        now = int(time.time())
        with closing(self.connect()) as db, db:
            db.execute("BEGIN IMMEDIATE")
            existing = db.execute("SELECT digest FROM leads WHERE id = ?", (lead_id,)).fetchone()
            if existing is not None:
                return 202 if existing["digest"] == digest else 409
            accepted = db.execute("SELECT count(*) FROM leads WHERE accepted > ?", (now - 600,)).fetchone()[0]
            if accepted >= 30:
                return 429
            db.execute(
                "INSERT INTO leads (id, digest, payload, accepted, retry_at) VALUES (?, ?, ?, ?, ?)",
                (lead_id, digest, payload, now, now),
            )
        return 202

    def deliver_pending(self, email_sender, telegram_sender):
        with closing(self.connect()) as db:
            row = db.execute(
                "SELECT * FROM leads WHERE payload IS NOT NULL AND retry_at <= ? ORDER BY retry_at LIMIT 1",
                (int(time.time()),),
            ).fetchone()
            if row is None:
                return False
            payload = json.loads(row["payload"])
            failed = False
            # Existing queued payloads without a choice retain their original two-channel delivery.
            channels = []
            if payload.get("delivery", "both") in ("email", "both"):
                channels.append(("email_sent", email_sender))
            if payload.get("delivery", "both") in ("telegram", "both"):
                channels.append(("telegram_sent", telegram_sender))
            for column, deliver in channels:
                if row[column]:
                    continue
                try:
                    deliver(row["id"], payload)
                except Exception as error:
                    # Exception details can contain credentials, recipient data or message content.
                    logging.warning("Delivery failed for %s: %s / %s", row["id"], column, type(error).__name__)
                    failed = True
                else:
                    with db:
                        db.execute(f"UPDATE leads SET {column} = 1 WHERE id = ?", (row["id"],))
            with db:
                if failed:
                    delay = min(3600, 30 * 2 ** min(row["attempts"], 7))
                    db.execute(
                        "UPDATE leads SET attempts = attempts + 1, retry_at = ? WHERE id = ?",
                        (int(time.time()) + delay, row["id"]),
                    )
                else:
                    db.execute("UPDATE leads SET payload = NULL WHERE id = ?", (row["id"],))
            return True


class Delivery:
    def __init__(self):
        self.email = os.environ.get("LEAD_EMAIL", "zhurnatalia@mail.ru")
        self.password = os.environ["LEAD_SMTP_PASSWORD"]
        self.token = os.environ["LEAD_TELEGRAM_TOKEN"]
        self.chat = os.environ["LEAD_TELEGRAM_CHAT_ID"]
        if not self.password or not re.fullmatch(r"\d+:[A-Za-z0-9_-]+", self.token):
            raise SystemExit("Missing or invalid delivery configuration")
        if not re.fullmatch(r"-?[0-9]+", self.chat):
            raise SystemExit("Telegram requires a numeric chat ID")

    def send_email(self, lead_id, lead):
        message = EmailMessage()
        message["From"] = self.email
        message["To"] = self.email
        message["Subject"] = "Новая заявка с zhuna77.ru"
        message["Message-ID"] = f"<lead-{lead_id}@zhuna77.ru>"
        message.set_content(
            f"Заявка {lead_id}\nУслуга: {lead['service']}\nИмя: {lead['name']}\n"
            f"Контакт: {lead['contact']}\nЗадача: {lead['text'] or 'не указана'}\n"
            f"Согласие: {lead['consentVersion']}"
        )
        with smtplib.SMTP_SSL("smtp.mail.ru", 465, timeout=10, context=ssl.create_default_context()) as smtp:
            smtp.login(self.email, self.password)
            smtp.send_message(message)

    def send_telegram(self, lead_id, lead):
        request = Request(
            f"https://api.telegram.org/bot{self.token}/sendMessage",
            data=json.dumps({
                "chat_id": self.chat,
                "text": (
                    f"Новая заявка с zhuna77.ru\nНомер: {lead_id}\n"
                    f"Услуга: {lead['service']}\nИмя: {lead['name']}\n"
                    f"Контакт: {lead['contact']}\nЗадача: {lead['text'] or 'не указана'}\n"
                    f"Согласие: {lead['consentVersion']}"
                ),
            }).encode(),
            headers={"Content-Type": "application/json"},
        )
        with urlopen(request, timeout=10) as response:
            if not json.load(response).get("ok"):
                raise RuntimeError("Telegram rejected the message")


class Handler(BaseHTTPRequestHandler):
    def respond(self, status, data):
        body = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        origin = self.headers.get("Origin")
        self.send_header("Vary", "Origin")
        if origin in self.server.origins:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        if self.path != "/api/leads":
            return self.respond(404, {"accepted": False})
        if self.headers.get("Origin") not in self.server.origins:
            return self.respond(403, {"accepted": False})
        if self.headers.get("Access-Control-Request-Method") != "POST":
            return self.respond(405, {"accepted": False})
        return self.respond(200, {"allowed": True})

    def do_POST(self):
        if self.path != "/api/leads":
            return self.respond(404, {"accepted": False})
        if self.headers.get("Origin") not in self.server.origins:
            return self.respond(403, {"accepted": False})
        if self.headers.get_content_type() != "application/json":
            return self.respond(415, {"accepted": False})
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= MAX_BODY_BYTES:
                return self.respond(413, {"accepted": False})
            self.connection.settimeout(10)
            lead_id, payload = parse_lead(self.rfile.read(size))
        except (ValueError, OSError):
            return self.respond(400, {"accepted": False})
        status = self.server.leads.accept(lead_id, payload)
        return self.respond(status, {"accepted": status == 202})

    def log_message(self, *_args):
        pass


def main():
    logging.basicConfig(level=logging.INFO)
    delivery = Delivery()
    leads = Leads(Path(os.environ.get("LEAD_DB", "/var/lib/vibe-leads/leads.sqlite3")))

    def worker():
        while True:
            try:
                if leads.deliver_pending(delivery.send_email, delivery.send_telegram):
                    continue
            except sqlite3.Error:
                logging.error("Could not update the delivery queue")
            time.sleep(2)

    with ThreadingHTTPServer(("127.0.0.1", 8765), Handler) as server:
        server.origins = set(os.environ.get("LEAD_ORIGINS", os.environ.get("LEAD_ORIGIN", "https://zhuna77.ru")).split())
        server.leads = leads
        threading.Thread(target=worker, daemon=True).start()
        server.serve_forever()


if __name__ == "__main__":
    main()
