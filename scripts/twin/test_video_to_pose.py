from fractions import Fraction
import unittest
from types import SimpleNamespace
from video_to_pose import select_frames, processing_identity


def frames(times):
    return [SimpleNamespace(pts=t, time_base=Fraction(1, 1000)) for t in times]


class SamplingTest(unittest.TestCase):
    def test_variable_rate_preserves_pts(self):
        result = list(select_frames(frames([100, 133, 180, 207, 290, 310, 450]), 0, 300, 10))
        self.assertEqual([t for t, _ in result], [0, 107, 210])

    def test_window_offset_and_gaps(self):
        result = list(select_frames(frames([500, 600, 900, 1000, 1500]), 150, 800, 10))
        self.assertEqual([t for t, _ in result], [400, 500])

    def test_processing_identity_tracks_configuration(self):
        base = ("model", "mp1", "av1", 10, .6, ["extractor", "converter"])
        expected = processing_identity(*base)
        self.assertEqual(expected, processing_identity(*base))
        for i, change in enumerate(("model2", "mp2", "av2", 20, .7, ["new", "converter"])):
            variant = list(base)
            variant[i] = change
            self.assertNotEqual(expected, processing_identity(*variant))

    def test_reject_missing_and_bad_timestamps(self):
        for bad in (frames([0, 0]), frames([0, -1]), frames([None])):
            with self.assertRaises(ValueError):
                list(select_frames(bad, 0, 1000, 10))
        with self.assertRaises(ValueError):
            list(select_frames(frames([0]), 0, 300001, 10))


if __name__ == "__main__":
    unittest.main()
