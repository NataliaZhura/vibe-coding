import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch
from uuid import uuid4

from lead_server import CONSENT_VERSION, Delivery, Leads, parse_lead


def sample(**changes):
    return dict(id=str(uuid4()), name="Тест", contact="test@example.com", text="Описание задачи",
                service="Консультация", consent=True, consentVersion=CONSENT_VERSION,
                delivery="email", **changes)


class LeadDeliveryTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.queue = Leads(Path(self.temp.name) / "queue.sqlite3")

    def enqueue(self, data):
        request_id, payload = parse_lead(json.dumps(data).encode())
        self.assertEqual(self.queue.accept(request_id, payload), 202)
        return request_id

    def test_only_selected_destination_receives_full_lead(self):
        for destination in ("email", "telegram"):
            with self.subTest(destination=destination):
                data = sample()
                data["delivery"] = destination
                request_id = self.enqueue(data)
                email, telegram = Mock(), Mock()
                self.queue.deliver_pending(email, telegram)
                selected, other = (email, telegram) if destination == "email" else (telegram, email)
                selected.assert_called_once()
                other.assert_not_called()
                self.assertEqual(selected.call_args.args[1]["text"], data["text"])
                with self.queue.connect() as db:
                    self.assertIsNone(db.execute("SELECT payload FROM leads WHERE id=?", (request_id,)).fetchone()[0])

    def test_failed_selected_destination_is_retried_without_fallback(self):
        data = sample()
        data["delivery"] = "telegram"
        request_id = self.enqueue(data)
        email, telegram = Mock(), Mock(side_effect=TimeoutError)
        self.queue.deliver_pending(email, telegram)
        email.assert_not_called()
        with self.queue.connect() as db:
            self.assertIsNotNone(db.execute("SELECT payload FROM leads WHERE id=?", (request_id,)).fetchone()[0])
            db.execute("UPDATE leads SET retry_at=0 WHERE id=?", (request_id,))
        telegram.side_effect = None
        self.queue.deliver_pending(email, telegram)
        self.assertEqual(telegram.call_count, 2)
        email.assert_not_called()

    def test_duplicate_and_changed_destination(self):
        data = sample()
        request_id = self.enqueue(data)
        _, payload = parse_lead(json.dumps(data))
        self.assertEqual(self.queue.accept(request_id, payload), 202)
        data["delivery"] = "telegram"
        _, changed = parse_lead(json.dumps(data))
        self.assertEqual(self.queue.accept(request_id, changed), 409)

    def test_reject_missing_invalid_channel_and_consent(self):
        for field, value in (("delivery", None), ("delivery", "both"), ("delivery", "public-channel"), ("consent", False)):
            with self.subTest(field=field, value=value):
                data = sample()
                data[field] = value
                with self.assertRaises(ValueError):
                    parse_lead(json.dumps(data))

    def test_client_cannot_override_recipient(self):
        data = sample()
        data.update(chat_id="other-chat", email="other@example.com")
        _, payload = parse_lead(json.dumps(data))
        self.assertNotIn("chat_id", json.loads(payload))
        self.assertNotIn("email", json.loads(payload))

    def test_telegram_body_is_plain_text_and_uses_only_server_recipient(self):
        sender = Delivery.__new__(Delivery)
        sender.token = "123:test"
        sender.chat = "123456"
        data = sample()
        data["delivery"] = "telegram"
        data["text"] = "<b>Текст клиента</b>"
        response = Mock()
        response.read.return_value = b'{"ok":true}'
        response.__enter__ = Mock(return_value=response)
        response.__exit__ = Mock(return_value=False)
        with patch("lead_server.urlopen", return_value=response) as http:
            sender.send_telegram(data["id"], data)
        body = json.loads(http.call_args.args[0].data)
        self.assertEqual(body["chat_id"], "123456")
        for field in ("name", "contact", "text", "service"):
            self.assertIn(data[field], body["text"])
        self.assertNotIn("parse_mode", body)

    def test_utf16_limits_match_browser_and_fit_telegram(self):
        data = sample()
        data["text"] = "🙂" * 1001
        with self.assertRaises(ValueError):
            parse_lead(json.dumps(data))
        data["text"] = "🙂" * 1000
        parse_lead(json.dumps(data))


if __name__ == "__main__":
    unittest.main()
