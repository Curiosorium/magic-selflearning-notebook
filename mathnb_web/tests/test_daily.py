from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase

from mathnb_web.academy import AcademyService


class DailyCourseTest(TestCase):
    def test_install_reopen_and_archive(self):
        with TemporaryDirectory() as root:
            db = AcademyService(Path(root))
            old = db.create_course({"title":"old","days":[{"title":"existing"}]})
            course = db.ensure_daily_course()
            self.assertEqual(len(course["days"]), 96)
            self.assertEqual(db.list_courses()[0]["id"], course["id"])
            self.assertIn("2k−1", course["days"][0]["assignment"])
            self.assertIn(r"\sum", course["days"][0]["reading"])
            self.assertIn("交卷", course["days"][92]["topics"])
            course["days"][0].update(status="completed", notes="保留")
            db.update_course(course)
            self.assertEqual(db.ensure_daily_course()["days"][0]["notes"],"保留")
            self.assertEqual(db.get_course(old["id"]),old)
            db.archive_course(course["id"])
            self.assertEqual(db.ensure_daily_course()["status"],"archived")
            self.assertEqual(len(db.list_courses()),2)
