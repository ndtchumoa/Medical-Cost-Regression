import numpy as np
from fastapi import APIRouter

from src.data_processing import EXTENDED, group_summary, load_data
from src.hypothesis_testing import compare_groups
from src.regression import Fit, fit_ols

from ..schemas import CostBin, Group, ModelSummary, Overview

router = APIRouter()


def model_summary(fit: Fit) -> ModelSummary:
    return ModelSummary(
        n=len(fit.y),
        coefficients=fit.coefficients.to_dict(orient="index"),
        f=fit.metrics.F, p_f=fit.metrics.p_F,
        r2=fit.metrics.R2,
        adjusted_r2=fit.metrics.R2_adj,
        smoke=fit.coefficients.at["smoke", "beta"],
    )


@router.get("/overview")
def overview() -> Overview:
    df = load_data()
    groups = group_summary(df)
    tests = {alpha: compare_groups(df, alpha) for alpha in (.1, .05, .01)}
    test = tests[.05]
    q1, q3 = df.charges.quantile([.25, .75])
    # Include the largest charge even if it falls exactly on a bin boundary.
    step = 2500
    edges = np.arange(int(df.charges.max() // step) + 2) * step
    counts = [np.histogram(df.loc[df.smoke == key, "charges"], bins=edges)[0]
              for key in (0, 1)]

    def summarize(key: str) -> Group:
        return Group(
            count=groups.at[key, "size"],
            mean_charges=groups.at[key, "mean"],
            median_charges=groups.at[key, "median"],
            std_charges=groups.at[key, "std"],
        )

    return Overview(
        total=len(df), smokers=summarize("yes"), non_smokers=summarize("no"),
        observations=df[["age", "bmi", "smoke", "children", "charges"]].to_dict("records"),
        duplicate_ids=df.index[df.duplicated()].tolist(),
        upper_fence=q3 + 1.5 * (q3 - q1),
        se=test["se"], p_value=test["p_value"],
        tests=[dict(alpha=a, critical=t["critical"], ci=t["ci"]) for a, t in tests.items()],
        mean_bmi=df.bmi.mean(),
        mean_charges=df.charges.mean(),
        median_charges=df.charges.median(),
        distribution=[
            CostBin(lower=lo, upper=hi, non_smokers=n, smokers=s)
            for lo, hi, n, s in zip(edges[:-1], edges[1:], *counts, strict=True)
        ],
        confidence_interval=test["ci"], z=test["z"],
        main=model_summary(fit_ols(df)),
        extended=model_summary(fit_ols(df, EXTENDED)),
        deduplicated=model_summary(fit_ols(df.drop_duplicates())),
    )
