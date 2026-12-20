import matplotlib.pyplot as plt
import numpy as np
from scipy import stats

from .data_processing import MAIN

COLORS = ['#146584', '#c55324']
LABELS = ['Không hút', 'Hút thuốc']


def exploration(df):
    fig, ax = plt.subplots(1, 2, figsize=(10, 3.6), layout='constrained')
    ax[0].hist(df.charges / 1000, bins=25, color=COLORS[0], edgecolor='white')
    ax[0].set(xlabel='Chi phí (nghìn USD)', ylabel='Số hồ sơ')
    ax[1].boxplot([df.loc[df.smoke == i, 'charges'] / 1000 for i in (0, 1)],
                  tick_labels=LABELS)
    ax[1].set_ylabel('Chi phí (nghìn USD)')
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
    ax.set(xticks=[-c, 0, c], xlabel='Giá trị Z dưới giả thuyết không', ylabel='Mật độ')
    if abs(z) <= 4:
        ax.axvline(z, color='black')
    else:
        ax.set_title(f'z quan sát = {z:.2f}, nằm ngoài khung đồ thị [−4, 4]')
    ax.legend()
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
