import unittest
from Evidence.paymentwall import replay as paymentwall
from Evidence.civic import replay as civic
from Evidence.saleor import replay as saleor
from Evidence.shiphero import replay as shiphero
from Evidence.didit import replay as didit


class WorkflowDecisions(unittest.TestCase):
    def test_paymentwall(self):
        self.assertEqual(len(paymentwall.CASES), 6)
        for label, observation, expected in paymentwall.CASES:
            with self.subTest(label=label):
                self.assertEqual(paymentwall.review(observation), expected)

    def test_civic(self):
        self.assertEqual(len(civic.CASES), 7)
        for label, observation, expected in civic.CASES:
            with self.subTest(label=label):
                self.assertEqual(civic.review(observation), expected)

    def test_saleor(self):
        self.assertEqual(len(saleor.CASES), 6)
        for label, observation, expected in saleor.CASES:
            with self.subTest(label=label):
                self.assertEqual(saleor.review(observation), expected)

    def test_shiphero(self):
        self.assertEqual(len(shiphero.CASES), 6)
        for label, observation, expected in shiphero.CASES:
            with self.subTest(label=label):
                self.assertEqual(shiphero.review(observation), expected)

    def test_didit(self):
        self.assertEqual(len(didit.CASES), 6)
        for label, observation, expected in didit.CASES:
            with self.subTest(label=label):
                self.assertEqual(didit.review(observation), expected)
