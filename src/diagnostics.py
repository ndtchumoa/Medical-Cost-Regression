import numpy as np
import pandas as pd


def diagnostics(fit):
    """Chuẩn hóa theo e_i/s như trong slide, không tự loại quan sát."""
    d = fit.residuals / np.sqrt(fit.metrics['s2'])
    return pd.DataFrame({'y': fit.y, 'y_hat': fit.fitted, 'e': fit.residuals,
                         'd': d, 'large': d.abs() > 2, 'negative': fit.fitted < 0})


def compare_models(base, alternative):
    def summary(model):
        return pd.concat([model.coefficients.beta,
                          model.metrics[['n', 'SSE', 'R2', 'R2_adj']]])
    table = pd.DataFrame({'Gốc': summary(base), 'So sánh': summary(alternative)})
    table['Thay đổi'] = table['So sánh'] - table['Gốc']
    return table
