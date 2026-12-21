"""Compare the live HTTP response with the source CSV and notebook calculations."""
import json
import os
import unittest
from urllib.request import urlopen

import numpy as np

from src.data_processing import EXTENDED, load_data
from src.diagnostics import diagnostics
from src.hypothesis_testing import compare_groups
from src.regression import fit_ols


class DemoAPI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        origin = os.getenv("DEMO_URL", "http://127.0.0.1:8080")
        with urlopen(origin + "/api/health", timeout=10) as response:
            assert json.load(response)["status"] == "ok"
        with urlopen(origin + "/api/overview", timeout=10) as response:
            cls.data = json.load(response)
        cls.df = load_data()

    def test_sample(self):
        data = self.data
        self.assertEqual(data["total"], len(self.df))
        self.assertEqual(data["duplicate_ids"], [582])
        columns = ["age", "bmi", "smoke", "children", "charges"]
        self.assertEqual(data["observations"], self.df[columns].to_dict("records"))
        high = self.df.charges > data["upper_fence"]
        self.assertEqual(high.sum(), 139)
        self.assertEqual(self.df.loc[high, "smoke"].sum(), 136)
        bins = data["distribution"]
        edges = [b["lower"] for b in bins] + [bins[-1]["upper"]]
        for key, name in enumerate(("non_smokers", "smokers")):
            costs = self.df.loc[self.df.smoke == key, "charges"]
            self.assertEqual(data[name]["count"], len(costs))
            self.assertAlmostEqual(data[name]["mean_charges"], costs.mean())
            np.testing.assert_array_equal([b[name] for b in bins], np.histogram(costs, edges)[0])

    def test_inference(self):
        self.assertEqual([t["alpha"] for t in self.data["tests"]], [.1, .05, .01])
        for test in self.data["tests"]:
            expected = compare_groups(self.df, test["alpha"])
            np.testing.assert_allclose(test["ci"], expected["ci"])
            self.assertAlmostEqual(test["critical"], expected["critical"])
            self.assertAlmostEqual(self.data["z"], expected["z"])
        self.assertEqual(self.data["confidence_interval"], self.data["tests"][1]["ci"])

    def test_models(self):
        main = fit_ols(self.df)
        for name, fit in (("main", main), ("extended", fit_ols(self.df, EXTENDED)),
                          ("deduplicated", fit_ols(self.df.drop_duplicates()))):
            result = self.data[name]
            self.assertEqual(result["n"], len(fit.y))
            self.assertAlmostEqual(result["smoke"], fit.coefficients.at["smoke", "beta"])
            self.assertAlmostEqual(result["adjusted_r2"], fit.metrics.R2_adj)
            for term, row in fit.coefficients.iterrows():
                self.assertEqual(result["coefficients"][term], row.to_dict())
        d = diagnostics(main)
        self.assertEqual(d.large.sum(), 72)
        self.assertEqual(d.negative.sum(), 16)


if __name__ == "__main__":
    unittest.main()
