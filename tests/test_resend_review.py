import unittest
from Evidence.resend.replay import FIRST, CASES, review


class ResendReview(unittest.TestCase):
    def test_retry_decisions(self):
        self.assertEqual(len(CASES), 11)
        for attempt, elapsed, receipt, expected in CASES:
            with self.subTest(attempt=attempt, elapsed=elapsed, receipt=receipt):
                self.assertEqual(review(FIRST, attempt, elapsed, receipt), expected)
