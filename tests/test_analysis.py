import unittest

import numpy as np

from src.data_processing import load_data, EXTENDED
from src.diagnostics import diagnostics
from src.hypothesis_testing import compare_groups
from src.regression import fit_ols


class AnalysisTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.df = load_data()

    def test_groups(self):
        result = compare_groups(self.df)
        self.assertEqual(self.df.smoke.sum(), 274)
        self.assertAlmostEqual(result['z'], 32.7519, places=4)
        np.testing.assert_allclose(result['ci'], [22202.72, 25029.21], atol=.005, rtol=0)
        self.assertGreater(result['p_value'], 0)
        self.assertLess(result['p_value'], .001)

    def test_main(self):
        m = fit_ols(self.df)
        np.testing.assert_allclose(m.coefficients.beta,
                                   [-11676.83, 259.55, 322.62, 23823.68], atol=.005, rtol=0)
        self.assertAlmostEqual(m.metrics.R2, .7475, places=4)
        self.assertAlmostEqual(m.metrics.F, 1316.23, places=2)
        np.testing.assert_allclose(m.X.T @ m.residuals, 0, atol=.0001)
        d = diagnostics(m)
        self.assertEqual(d.negative.sum(), 16)
        self.assertEqual(d.large.sum(), 72)

    def test_sensitivity(self):
        extra = fit_ols(self.df, EXTENDED)
        self.assertAlmostEqual(extra.coefficients.loc['children','p_value'], .000608, places=6)
        self.assertAlmostEqual(extra.coefficients.loc['smoke','beta'], 23811.40, places=2)
        reduced = fit_ols(self.df.drop_duplicates())
        self.assertEqual(len(reduced.y), 1337)
        self.assertAlmostEqual(reduced.coefficients.loc['smoke','beta'], 23822.18, places=2)

    def test_invalid_inputs(self):
        with self.assertRaises(ValueError):
            fit_ols(self.df, ['age', 'age'])
        with self.assertRaises(ValueError):
            compare_groups(self.df, alpha=0)
