from pathlib import Path
import sys
import numpy as np
import pandas as pd
from scipy import stats
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

root = Path(__file__).resolve().parent
sys.path.insert(0, str(root.parent))
from src import visualization as viz
from src.data_processing import load_data, EXTENDED
from src.regression import fit_ols
from src.hypothesis_testing import compare_groups

d = load_data()
print(d.duplicated().sum(), d.isna().sum().sum(), d.describe().round(2))
a,b = [d.charges[d.smoke==i] for i in (1,0)]
print(d.groupby("smoker").charges.describe().round(2))
delta = a.mean()-b.mean()
se = np.sqrt(a.var()/len(a)+b.var()/len(b))
print(delta,se,delta/se,delta+np.array([-1,1])*stats.norm.ppf(.975)*se)
print(d.corr(numeric_only=True).round(3))
cols = ["age","bmi","smoke"]
def fit(data, names):
    X = np.column_stack([np.ones(len(data)),data[names]])
    y = data.charges.to_numpy()
    n,p = X.shape
    beta,_,rank,_ = np.linalg.lstsq(X,y,rcond=None)
    pred = X@beta
    e = y-pred
    sse = e@e
    ssr = ((pred-y.mean())**2).sum()
    s2 = sse/(n-p)
    err = np.sqrt(s2*np.linalg.inv(X.T@X).diagonal())
    t = beta/err
    margin = stats.t.ppf(.975,n-p)*err
    print(rank, np.column_stack([beta,err,t,2*stats.t.sf(abs(t),n-p),
                                  beta-margin,beta+margin]).round(4))
    print(ssr,sse,ssr/(p-1)/s2,1-sse/(ssr+sse),1-s2/y.var(ddof=1),np.sqrt(s2))
    print(pd.Series(e).groupby(data.smoke.to_numpy()).std())
    print("p-values",2*stats.t.sf(abs(t),n-p))
    print("critical t, large residuals",stats.t.ppf(.975,n-p),sum(abs(e)>2*np.sqrt(s2)))
    if n==len(d) and p==4:
        print(data[data.duplicated(keep=False)])
        print("group counts",data.sex.value_counts(),data.region.value_counts())
        print("examples",np.argsort(abs(e))[-3:]+1, e[np.argsort(abs(e))[-3:]])
        print("first and last",X[[0,1,-1]],y[[0,1,-1]],"s2",s2)
        print("cross products",X.T@X,X.T@y)
        print("inverse",np.linalg.inv(X.T@X),"cov",s2*np.linalg.inv(X.T@X))
    return pred,e
fit(d,cols)
fit(d,cols+["children"])
fit(d.drop_duplicates(),cols)
q,r = d.charges.quantile([.25,.75])
print(r+1.5*(r-q),(d.charges>r+1.5*(r-q)).sum())

# Use the same figures and thresholds as notebooks 01–04.
alpha = 0.05
result = compare_groups(d, alpha)
for name, draw in [
    ('sample_distributions', lambda: viz.sample_distributions(d)),
    ('groups', lambda: viz.exploration(d, upper_limit=r + 1.5 * (r - q))),
    ('links', lambda: viz.relationships(d)),
    ('corr', lambda: viz.correlation(d)),
    ('rejection', lambda: viz.rejection(result)),
    ('difference_interval', lambda: viz.difference_interval(result, alpha)),
    ('diag', lambda: viz.residual_plot(d, fit_ols(d))),
    ('diag_extended', lambda: viz.residual_plot(d, fit_ols(d, EXTENDED))),
]:
    fig = draw()
    viz.save_figure(fig, name)
    plt.close(fig)
