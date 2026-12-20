import matplotlib.pyplot as plt
import numpy as np
from scipy import stats

from .data_processing import MAIN, ROOT

COLORS = ['#146584', '#c55324']
LABELS = ['Không hút', 'Hút thuốc']


def save_figure(fig, name):
    """Save the displayed figure for XeLaTeX, independent of the working directory."""
    directory = ROOT / 'report' / 'figures'
    directory.mkdir(parents=True, exist_ok=True)
    fig.savefig(directory / f'{name}.png', dpi=300, facecolor='white')


def _histogram_with_kde(ax, values, bins, *, start=None):
    _, edges, _ = ax.hist(values, bins=bins, color=COLORS[0], edgecolor='white')
    if values.nunique() > 1:
        x = np.linspace(edges[0] if start is None else start, edges[-1], 500)
        # Scale the density to the histogram's count per equal-width bin.
        counts = stats.gaussian_kde(values)(x) * len(values) * (edges[1] - edges[0])
        ax.plot(x, counts, color='#D4A017', linewidth=2.2)


def sample_distributions(df):
    """Show counts for numeric variables and sample shares for categories."""
    fig, axes = plt.subplots(2, 3, figsize=(12, 6), layout='constrained')
    age, bmi, children = axes[0]
    age.hist(df.age, bins=np.arange(df.age.min(), df.age.max() + 2) - .5,
             color=COLORS[0], edgecolor='white', linewidth=.5)
    age.set_xticks([18, 25, 35, 45, 55, 64])
    _histogram_with_kde(bmi, df.bmi, 20)
    counts = df.children.value_counts().sort_index()
    bars = children.bar(counts.index, counts, width=.7, color=COLORS[0])
    children.bar_label(bars, padding=3, fontsize=9)
    children.set_xticks(counts.index)
    children.margins(y=.16)

    categories = [
        ('sex', ['male', 'female'], ['Nam', 'Nữ']),
        ('smoker', ['no', 'yes'], LABELS),
        ('region', ['northeast', 'northwest', 'southeast', 'southwest'],
         ['Đông Bắc', 'Tây Bắc', 'Đông Nam', 'Tây Nam']),
    ]
    for ax, (col, keys, labels) in zip(axes[1], categories):
        shares = df[col].value_counts().reindex(keys, fill_value=0) * 100 / len(df)
        bars = ax.bar(labels, shares, width=.6, color=COLORS if col == 'smoker' else COLORS[0])
        ax.bar_label(bars, labels=[f'{v:.2f}%'.replace('.', ',') for v in shares],
                     padding=3, fontsize=9)
        ax.set_ylim(0, 100)
    axes[0, 0].set_ylabel('Số hồ sơ')
    axes[1, 0].set_ylabel('Tỷ lệ (%)')
    titles = ['Tuổi (năm)', 'BMI (kg/m²)', 'Số người phụ thuộc',
              'Giới tính', 'Tình trạng hút thuốc', 'Khu vực cư trú']
    for ax, title in zip(axes.flat, titles):
        ax.set_title(title, fontsize=12, pad=10)
        ax.spines[['top', 'right']].set_visible(False)
        ax.tick_params(labelsize=9)
        ax.set_axisbelow(True)
        ax.grid(axis='y', color='#e6ebef')
    return fig


def exploration(df, *, upper_limit=None):
    fig, ax = plt.subplots(1, 2, figsize=(10, 3.6), layout='constrained')
    _histogram_with_kde(ax[0], df.charges / 1000, 25, start=0)
    ax[0].set(xlabel='Chi phí (nghìn USD)', ylabel='Số hồ sơ')
    ax[1].boxplot([df.loc[df.smoke == i, 'charges'] / 1000 for i in (0, 1)],
                  tick_labels=LABELS)
    ax[1].set_ylabel('Chi phí (nghìn USD)')
    if upper_limit is not None:
        style = dict(color='red', linestyle='--', linewidth=1.2)
        ax[0].axvline(upper_limit / 1000, **style)
        ax[1].axhline(upper_limit / 1000, zorder=1, **style)
    return fig


def relationships(df):
    fig, axes = plt.subplots(1, 2, figsize=(10, 3.6), layout='constrained')
    for ax, col, label in zip(axes, MAIN[:2], ['Tuổi (năm)', 'BMI (kg/m²)']):
        for i in (0, 1):
            g = df[df.smoke == i]
            ax.scatter(g[col], g.charges / 1000, s=8, alpha=.6,
                       color=COLORS[i], label=LABELS[i])
        ax.set(xlabel=label, ylabel='Chi phí (nghìn USD)')
        ax.legend()
    return fig


def correlation(df):
    fig, ax = plt.subplots(figsize=(6, 4), layout='constrained')
    m = df[[*MAIN, 'charges']].corr().to_numpy()
    labels = ['Tuổi', 'BMI', 'Hút thuốc', 'Chi phí']
    ax.imshow(m, vmin=-1, vmax=1, cmap='RdBu')
    ax.set(xticks=range(4), yticks=range(4), xticklabels=labels, yticklabels=labels)
    for i, j in np.ndindex(m.shape):
        ax.text(j, i, f'{m[i,j]:.3f}', ha='center', va='center',
                color='white' if abs(m[i,j]) > .6 else 'black')
    return fig


def rejection(result):
    fig, ax = plt.subplots(figsize=(9, 3), layout='constrained')
    c, z = result['critical'], result['z']
    x = np.linspace(-4, 4, 1201)
    y = stats.norm.pdf(x)
    ax.plot(x, y, color=COLORS[0])
    ax.fill_between(x, y, where=abs(x) >= c, color=COLORS[1], label='Miền bác bỏ')
    for bound in [-c, c]:
        ax.axvline(bound, color=COLORS[1], ls='--')
    ax.set(xlabel='Giá trị Z dưới giả thuyết không', ylabel='Mật độ')
    if abs(z) <= 4:
        ax.axvline(z, color='black')
    else:
        ax.set_title(f'z₀ = {z:.2f} nằm ngoài khung đồ thị [−4; 4]'.replace('.', ','))
    ax.set_ylim(bottom=0)
    ax.set_xticks([-c, 0, c], [f'−{c:.2f}'.replace('.', ','), '0', f'{c:.2f}'.replace('.', ',')])
    ax.legend()
    return fig


def difference_interval(result, alpha):
    """Show the unadjusted mean difference and its confidence limits in USD."""
    low, high = result['ci']
    diff = result['diff']
    fig, ax = plt.subplots(figsize=(9, 2.6), layout='constrained')
    ax.errorbar(diff, 0, xerr=[[diff - low], [high - diff]], fmt='o',
                color=COLORS[0], capsize=8, linewidth=2, markersize=8)
    for value, label, offset in [(low, 'Cận dưới', -30), (diff, 'Ước lượng', 12),
                                 (high, 'Cận trên', -30)]:
        amount = f'{value:,.2f}'.translate(str.maketrans(',.', '.,'))
        ax.annotate(f'{label}\n{amount}', (value, 0), xytext=(0, offset),
                    textcoords='offset points', ha='center', color=COLORS[0])
    ax.set(ylim=(-1, 1), yticks=[], xticks=[], xlabel='Chênh lệch chi phí trung bình (USD)',
           title=f'Khoảng tin cậy {1-alpha:.0%} cho hiệu hai kỳ vọng')
    ax.margins(x=.16)
    ax.spines[:].set_visible(False)
    return fig


def residual_plot(df, fit):
    fig, axes = plt.subplots(1, 2, figsize=(10, 3.6), layout='constrained')
    for i in (0, 1):
        mask = df.smoke == i
        axes[0].scatter(fit.fitted[mask] / 1000, fit.residuals[mask] / 1000,
                        color=COLORS[i], s=8, alpha=.65, label=LABELS[i])
    axes[0].axhline(0, color='black', lw=.8)
    axes[0].legend()
    axes[0].set(xlabel='Ước lượng (nghìn USD)', ylabel='Phần dư (nghìn USD)')
    (x, y), (u, v, _) = stats.probplot(fit.residuals / 1000)
    axes[1].scatter(x, y, s=6, color=COLORS[0])
    axes[1].plot(x, u*x + v, color=COLORS[1])
    axes[1].set(xlabel='Phân vị chuẩn', ylabel='Phân vị phần dư (nghìn USD)')
    return fig
