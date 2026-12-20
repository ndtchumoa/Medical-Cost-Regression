import numpy as np
from scipy import stats

from .data_processing import group_summary


def compare_groups(df, alpha=0.05, delta0=0):
    """MI3031 mục 3.3.2. Nhóm hút thuốc trừ nhóm không hút thuốc."""
    groups = group_summary(df)
    if groups['size'].min() < 30 or not 0 < alpha < 1:
        raise ValueError('Cần hai mẫu lớn và 0 < alpha < 1')
    diff = groups['mean'].iloc[0] - groups['mean'].iloc[1]
    se = np.sqrt((groups['std'] ** 2 / groups['size']).sum())
    if se == 0:
        raise ValueError('Sai số chuẩn bằng 0')
    z = (diff - delta0) / se
    critical = stats.norm.isf(alpha / 2)
    return dict(diff=diff, se=se, z=z, critical=critical,
                p_value=2 * stats.norm.sf(abs(z)),
                ci=(diff - critical * se, diff + critical * se))
