from dataclasses import dataclass

import numpy as np
import pandas as pd
from scipy import stats

from .data_processing import MAIN


@dataclass
class Fit:
    X: np.ndarray
    y: np.ndarray
    inverse: np.ndarray
    coefficients: pd.DataFrame
    anova: pd.DataFrame
    metrics: pd.Series
    fitted: pd.Series
    residuals: pd.Series

    @property
    def covariance(self):
        return self.metrics['s2'] * self.inverse


def fit_ols(df, features=MAIN):
    """OLS có hệ số chặn, sai số chuẩn cổ điển và khoảng tin cậy 95%."""
    X = np.column_stack([np.ones(len(df)), df[list(features)]])
    y = df.charges.to_numpy(dtype=float)
    n, p = X.shape
    beta, _, rank, _ = np.linalg.lstsq(X, y, rcond=None)
    if rank != p or n <= p or p < 2:
        raise ValueError('Cần X đủ hạng, ít nhất một biến và n > p')
    fitted = X @ beta
    e = y - fitted
    sse = e @ e
    sst = np.sum((y - y.mean()) ** 2)
    if sst == 0 or sse == 0:
        raise ValueError('Không thể suy luận cổ điển khi SST hoặc SSE bằng 0')
    ssr = sst - sse
    df_e = n - p
    s2 = sse / df_e
    inverse = np.linalg.inv(X.T @ X)
    se = np.sqrt(s2 * np.diag(inverse))
    t = beta / se
    margin = stats.t.isf(.025, df_e) * se
    coefs = pd.DataFrame({
        'beta': beta, 'se': se, 't': t, 'p_value': 2 * stats.t.sf(abs(t), df_e),
        'lower': beta - margin, 'upper': beta + margin
    }, index=['intercept', *features])
    msr = ssr / (p - 1)
    f = msr / s2
    anova = pd.DataFrame({
        'df': [p - 1, df_e, n - 1], 'SS': [ssr, sse, sst],
        'MS': [msr, s2, np.nan]
    }, index=['Hồi quy', 'Phần dư', 'Toàn phần'])
    metrics = pd.Series(dict(n=n, rank=rank, SSE=sse, R2=1 - sse / sst,
                             R2_adj=1 - s2 / (sst / (n - 1)), s2=s2, F=f,
                             p_F=stats.f.sf(f, p - 1, df_e)))
    return Fit(X, y, inverse, coefs, anova, metrics,
               pd.Series(fitted, index=df.index), pd.Series(e, index=df.index))
