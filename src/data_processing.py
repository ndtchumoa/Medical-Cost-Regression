from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data' / 'insurance.csv'
MAIN = ('age', 'bmi', 'smoke')
EXTENDED = (*MAIN, 'children')


def load_data(path=DATA):
    """Giữ nguyên thứ tự, đánh số hồ sơ từ 1, không tự xóa dòng trùng."""
    df = pd.read_csv(path)
    df.index = pd.RangeIndex(1, len(df) + 1, name='Hồ sơ')
    required = ['age', 'sex', 'bmi', 'children', 'smoker', 'region', 'charges']
    if df[required].isna().any().any():
        raise ValueError('Có ô trống. Kiểm tra dữ liệu trước khi phân tích.')
    if not df.smoker.isin(['yes', 'no']).all():
        raise ValueError('smoker phải là yes hoặc no')
    df['smoke'] = df.smoker.map({'yes': 1, 'no': 0})
    return df


def group_summary(df):
    return df.groupby('smoker').charges.agg(
        ['size', 'mean', 'median', 'std']
    ).loc[['yes', 'no']]
