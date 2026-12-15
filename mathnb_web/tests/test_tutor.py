import io
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase, mock

from mathnb_web import tutor
from mathnb_web.academy import AcademyService


class TutorTests(TestCase):
    def test_local_lessons_and_history(self):
        with TemporaryDirectory() as tmp:
            store = AcademyService(Path(tmp))
            course = store.create_course({"title": "Trial", "days": [{"title": "A"}]*96})
            self.assertEqual(len(course["days"]), 96)
            day = course["days"][0]["id"]
            entry = dict(question="?", answer="!", task="ask", model="a", provider="b", time="t")
            store.tutor_history(course["id"], day, entry)
            reopened = AcademyService(Path(tmp))
            self.assertEqual(reopened.tutor_history(course["id"], day)[0]["answer"], "!")
            self.assertFalse(reopened.tutor_history(course["id"], course["days"][1]["id"]))
            with self.assertRaises(ValueError):
                store.tutor_history(course["id"], "../escape")

    def test_validate_draft(self):
        item = dict(title="1", topics="2", reading="3", assignment="4", notes="ignore")
        data = dict(version=1, days=[item]*4)
        self.assertNotIn("notes", tutor.validate_plan(json.dumps(data))[0])
        data["days"].pop()
        with self.assertRaises(ValueError):
            tutor.validate_plan(json.dumps(data))

    @mock.patch.dict(os.environ, {"MATHNB_OPENAI_KEY":"test-only-token"}, clear=True)
    @mock.patch("mathnb_web.tutor.request.build_opener")
    def test_gateway(self, opener):
        payload = dict(provider="OPENAI", task="lesson", model="test", prompt="sum")
        self.assertNotIn("test-only-token", str(tutor.providers()))
        transport = opener.return_value.open
        transport.return_value = io.BytesIO(b'{"choices":[{"message":{"content":"answer"}}]}')
        self.assertEqual(tutor.respond(payload), {"answer":"answer"})
        req = transport.call_args.args[0]
        self.assertEqual(req.get_header("Authorization"), "Bearer test-only-token")
        self.assertNotIn(b"test-only-token", req.data)
        transport.side_effect = OSError("test-only-token")
        with self.assertRaises(ValueError) as err:
            tutor.respond(payload)
        self.assertNotIn("test-only-token", str(err.exception))
        with self.assertRaises(ValueError):
            tutor.respond(dict(payload, provider="CUSTOM"))
