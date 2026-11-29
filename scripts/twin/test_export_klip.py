import importlib.util
from pathlib import Path
import sqlite3
import unittest

spec = importlib.util.spec_from_file_location("export_klip", Path(__file__).with_name("export-klip-observations.py"))
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class ExportTest(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.db.executescript("""
          CREATE TABLE assets (id TEXT PRIMARY KEY, duration REAL, activity TEXT);
          CREATE TABLE events (id TEXT PRIMARY KEY, asset_id TEXT, start_ms INTEGER, end_ms INTEGER, origin TEXT);
          INSERT INTO assets VALUES ('private-asset', 12.0, 'snorkeling');
          INSERT INTO events VALUES ('manual1','private-asset',100,500,'manual');
          INSERT INTO events VALUES ('model1','private-asset',100,500,'flow');
          INSERT INTO events VALUES ('bad1','private-asset',100,15000,'manual');
        """)

    def tearDown(self):
        self.db.close()

    def test_manual_only(self):
        result = module.export_selected(self.db, ["manual1"])
        event = result["observations"][0]
        self.assertEqual(event["activity"], "snorkel")
        self.assertEqual(event["assetDurationMs"], 12000)
        self.assertNotIn("private-asset", str(result))
        self.assertEqual(event["visibility"], "private-local")

    def test_reject(self):
        for ids in ([], ["model1"], ["bad1"], ["manual1", "manual1"], ["missing"]):
            with self.assertRaises(ValueError):
                module.export_selected(self.db, ids)


if __name__ == "__main__":
    unittest.main()
