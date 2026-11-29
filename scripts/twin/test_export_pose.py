import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location("pose_export", Path(__file__).with_name("export-pose-landmarks.py"))
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


def fixture():
    points = [{"x": 0.1, "y": -0.2, "z": 0.3, "visibility": 0.95} for _ in range(33)]
    points[23] = {"x": -0.1, "y": 0, "z": 0, "visibility": 1}
    points[24] = {"x": 0.1, "y": 0, "z": 0, "visibility": 1}
    points[25]["visibility"] = 0.1
    return {"coordinateFrame": "mediapipe-world-m", "frames": [
        {"offsetMs": 0, "landmarks": points}, {"offsetMs": 100, "landmarks": None}
    ]}


class ExportTest(unittest.TestCase):
    def test_transform_and_missing(self):
        result = module.convert(fixture(), "session", "clip", "test-v1")
        joints = result["frames"][0]["joints"]
        self.assertEqual(joints["pelvis"], [0, 0, 0])
        self.assertEqual(joints["head"], [0.1, 0.2, -0.3])
        self.assertIsNone(joints["leftKnee"])
        self.assertEqual(result["frames"][1]["joints"], {})
        self.assertEqual(result["coordinateFrame"], "hip-relative-m")
        self.assertEqual(result["evidence"], "model-estimate")

    def test_reject_wrong_frame_and_times(self):
        payload = fixture()
        payload["coordinateFrame"] = "pixels"
        with self.assertRaises(ValueError):
            module.convert(payload, "session", "clip", "test-v1")
        payload = fixture()
        payload["frames"][1]["offsetMs"] = 0
        with self.assertRaises(ValueError):
            module.convert(payload, "session", "clip", "test-v1")

    def test_unknown_origin_and_bad_ids(self):
        payload = fixture()
        payload["frames"][0]["landmarks"][23]["visibility"] = 0
        with self.assertRaises(ValueError):
            module.convert(payload, "session", "clip", "test-v1")
        with self.assertRaises(ValueError):
            module.convert(fixture(), "../private", "clip", "test-v1")


if __name__ == "__main__":
    unittest.main()
