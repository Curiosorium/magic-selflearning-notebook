import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from mathnb_web import local_notes, tutor
from mathnb_web.service_errors import Conflict


class LocalNotesTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = Path(tmp.name)
        self.notes = local_notes.Notes()
        with patch.object(local_notes, "pick_directory", return_value=tmp.name):
            folder = self.notes.run("choose", {})
        self.data = dict(token=folder["token"], name="数值.md", body="# 求和", digest=None)

    def test_save_and_conflict(self):
        result = self.notes.run("save", self.data)
        self.assertEqual(self.notes.run("open", self.data)["body"], "# 求和")
        with self.assertRaises(Conflict):
            self.notes.run("save", self.data)
        self.data.update(result)
        self.data.update(body="new")
        self.data.update(self.notes.run("save", self.data))
        file = self.dir / "数值.md"
        self.assertEqual(file.read_text(), "new")
        file.write_text("external")
        with self.assertRaises(Conflict):
            self.notes.run("save", self.data)
        self.assertEqual(file.read_text(), "external")

    def test_restrict_paths(self):
        (self.dir / "link.md").symlink_to(self.dir / "other.md")
        for name in ("../other.md", "link.md", "script.py", ".hidden.md", "/tmp/test.md"):
            with self.assertRaises(ValueError):
                self.notes.run("save", dict(self.data, name=name))

    @patch.object(tutor, "PublicHTTPS")
    def test_web_api(self, conn):
        res = conn.return_value.getresponse.return_value
        res.status = 200
        res.read.return_value = b'{"choices":[{"message":{"content":"OK"}}]}'
        payload = dict(task="test", model="example", prompt="OK", key="mock-key")
        for suffix in ("/", "/chat/completions"):
            result = tutor.respond(dict(payload, base="https://example.com/v1"+suffix))
            self.assertEqual(result, {"answer":"OK"})
            call = conn.return_value.request.call_args
            self.assertEqual(call.args[1], "/v1/chat/completions")
            self.assertNotIn(b"mock-key", call.kwargs["body"])
        res.status = 401
        with self.assertRaisesRegex(ValueError, "401"):
            tutor.respond(dict(payload, base="https://example.com/v1"))

    def test_reject_local_endpoint(self):
        with self.assertRaises(ValueError):
            tutor.web_response("https://127.0.0.1", "mock-key", {})
