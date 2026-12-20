from pathlib import Path
import numpy as np
import pandas as pd
from scipy import stats
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

root = Path(__file__).resolve().parent
d = pd.read_csv(root.parent/"data/insurance.csv")
d["smoke"] = d.smoker.eq("yes").astype(int)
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
pred,e = fit(d,cols)
fit(d,cols+["children"])
fit(d.drop_duplicates(),cols)
q,r = d.charges.quantile([.25,.75])
print(r+1.5*(r-q),(d.charges>r+1.5*(r-q)).sum())
labels = ["Không hút","Hút thuốc"]
colors = ["#146584","#c55324"]
def save(name):
    fig.tight_layout()
    fig.savefig(root/"figures"/(name+".png"),dpi=190)
    plt.close(fig)
fig,ax = plt.subplots(1,2,figsize=(9,3.5))
ax[0].hist(d.charges/1000,bins=25,color=colors[0],edgecolor="white")
ax[0].set(xlabel="Chi phí (nghìn USD)",ylabel="Số hồ sơ")
ax[1].boxplot([b/1000,a/1000])
ax[1].set(xticks=[1,2],xticklabels=labels,ylabel="Chi phí (nghìn USD)")
save("groups")
fig,axes = plt.subplots(1,2,figsize=(9,3.6))
for ax,x,name in zip(axes,cols,["Tuổi (năm)","BMI (kg/m²)"]):
    for i in range(2):
        g = d[d.smoke==i]
        ax.scatter(g[x],g.charges/1000,s=6,alpha=.6,color=colors[i],label=labels[i])
    ax.set(xlabel=name,ylabel="Chi phí (nghìn USD)")
    ax.legend(fontsize=8)
save("links")
fig,ax = plt.subplots(figsize=(6,4))
m = d[cols+["charges"]].corr().values
names = ["Tuổi","BMI","Hút thuốc","Chi phí"]
ax.imshow(m,vmin=-1,vmax=1,cmap="RdBu")
ax.set(xticks=range(4),yticks=range(4),xticklabels=names,yticklabels=names)
for i,j in np.ndindex(m.shape):
    ax.text(j,i,f"{m[i,j]:.3f}",ha="center",va="center",color="white" if m[i,j]>.6 else "black")
save("corr")
fig,ax = plt.subplots(1,2,figsize=(9,3.6))
for i in range(2):
    mask = d.smoke==i
    ax[0].scatter(pred[mask]/1000,e[mask]/1000,s=6,color=colors[i],label=labels[i])
ax[0].axhline(0,color="black",lw=.8)
ax[0].legend(fontsize=8)
ax[0].set(xlabel="Giá trị ước lượng (nghìn USD)",ylabel="Phần dư (nghìn USD)")
(x,y),(u,v,_) = stats.probplot(e/1000)
ax[1].scatter(x,y,s=5,color=colors[0])
ax[1].plot(x,u*x+v,color=colors[1])
ax[1].set(xlabel="Phân vị chuẩn",ylabel="Phân vị phần dư (nghìn USD)")
save("diag")
