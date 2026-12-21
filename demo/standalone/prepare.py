"""Refresh the offline regression preview with python demo/standalone/prepare.py."""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1]))

from src.data_processing import load_data
from src.regression import fit_ols


def main():
    df = load_data()
    fit = fit_ols(df)
    data = dict(
        beta=fit.coefficients.beta.tolist(),
        r2=fit.metrics.R2,
        rows=df[['age', 'bmi', 'smoke', 'charges']].values.tolist(),
    )
    payload = json.dumps(data, allow_nan=False, separators=(',', ':'))
    (HERE / 'model.js').write_text(f'const model = {payload};\n', encoding='utf8')


if __name__ == '__main__':
    main()
