"""Offline regression checks; no Cloudflare credentials or real videos required."""
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest

spec = importlib.util.spec_from_file_location("publisher", Path(__file__).parents[1] / "scripts/publish-adventure-r2.py")
pub = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pub)


class FakeBucket:
    def __init__(self, existing=None):
        self.objects = dict(existing or {})
        self.puts = []

    def get_paginator(self, name):
        return self

    def paginate(self, **kwargs):
        return [{"Contents": [{"Key": k, "Size": len(v)} for k, v in self.objects.items()]}]

    def put_object(self, **kwargs):
        assert kwargs["IfNoneMatch"] == "*"
        assert kwargs["StorageClass"] == "STANDARD"
        assert kwargs["Key"] not in self.objects
        self.objects[kwargs["Key"]] = kwargs["Body"].read()
        self.puts.append(kwargs["Key"])


class PublisherTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        (self.root / "media").mkdir()
        for name, data in {"a.mp4": b"video", "b.mp4": b"video", "a.jpg": b"poster",
                           "crash.mp4": b"crash", "seq.mp4": b"sequence"}.items():
            (self.root / "media" / name).write_bytes(data)
        base = {"sport": "ski", "rank": 1, "purpose": "keep", "labelSource": "owner",
                "failure": False, "labels": ["park"], "best": True, "durationS": 2,
                "poster": "media/a.jpg", "note": "private"}
        self.doc = {"version": "klip-site-collection-v1", "sport": "ski", "labelSnapshot": "a"*64,
                    "taxonomy": {"version": "v1", "categories": ["park"], "failure": ["crash"]},
                    "outings": [], "clips": [
                        {**base, "id": "a", "video": "media/a.mp4", "sequence":
                         {"id": "seq", "parts": 2, "index": 1, "video": "media/seq.mp4"}},
                        {**base, "id": "b", "video": "media/b.mp4"},
                        {**base, "id": "crash", "video": "media/crash.mp4", "failure": True}]}
        self.save()

    def save(self):
        (self.root / "collection.json").write_text(json.dumps(self.doc))

    def plan(self, **kwargs):
        return pub.build_plan(self.root, inspect=lambda path: {"width": 1920}, **kwargs)

    def test_dedupe_privacy_stable_keys(self):
        plan = self.plan()
        self.assertEqual(len(plan["assets"]), 2)
        a, b = plan["manifest"]["clips"]
        self.assertEqual(a["video"], b["video"])
        self.assertNotIn("sequence", a)
        self.assertNotIn("note", a)
        self.assertEqual(pub.digest(plan), pub.digest(self.plan()))
        self.assertEqual(len(self.plan(include_sequences=True)["assets"]), 3)

    def test_changed_content_changes_url_and_digest(self):
        plan = self.plan()
        (self.root / "media/a.mp4").write_bytes(b"new video")
        new = self.plan()
        self.assertNotEqual(pub.digest(plan), pub.digest(new))
        self.assertNotEqual(plan["manifest"]["clips"][0]["video"], new["manifest"]["clips"][0]["video"])

    def test_missing_file_and_traversal_fail(self):
        self.doc["clips"][0]["video"] = "media/../a.mp4"
        self.save()
        with self.assertRaises(ValueError):
            self.plan()

    def test_budget_stops_upload(self):
        plan = self.plan()
        old = pub.BUDGET
        try:
            pub.BUDGET = 1
            bucket = FakeBucket()
            with self.assertRaises(ValueError):
                pub.apply(self.root, plan, bucket, verify=lambda a: None)
            self.assertEqual(bucket.puts, [])
        finally:
            pub.BUDGET = old

    def test_upload_and_retry_only_new_objects(self):
        plan = self.plan()
        bucket = FakeBucket()
        checked = []
        def verify(asset):
            self.assertEqual(pub.hash_stream(io.BytesIO(bucket.objects[asset["key"]])),
                             (asset["sha256"], asset["bytes"]))
            checked.append(asset["key"])
        pub.apply(self.root, plan, bucket, verify=verify)
        pub.apply(self.root, plan, bucket, verify=verify)
        self.assertEqual(len(bucket.puts), 2)
        self.assertEqual(len(checked), 4)

    def test_existing_size_mismatch(self):
        plan = self.plan()
        bucket = FakeBucket({plan["assets"][0]["key"]: b""})
        with self.assertRaises(ValueError):
            pub.apply(self.root, plan, bucket, verify=lambda a: None)
        self.assertEqual(bucket.puts, [])

    def test_changed_source_rejected(self):
        plan = self.plan()
        for asset in plan["assets"]:
            (self.root / asset["source"]).write_bytes(b"changed")
        with self.assertRaises(ValueError):
            pub.apply(self.root, plan, FakeBucket(), verify=lambda a: None)


if __name__ == "__main__":
    unittest.main()
