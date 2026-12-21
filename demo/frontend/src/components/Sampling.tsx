import { useMemo, useState } from 'react'
import type { Summary } from '@/services/api'
import { money, number } from '@/lib/format'
import { Button } from './ui/button'
import { Export, Formula } from './ResultTools'

function simulate(data:Summary,n:number,seed:number) {
  const pools=[1,0].map(g=>data.observations.filter(p=>p.smoke===g).map(p=>p.charges))
  // Repeatable draws with replacement. Changing alpha keeps the samples fixed.
  function sample(pool:number[]) {
    let mean=0,ss=0
    for(let i=1;i<=n;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const x=pool[Math.floor(seed/4294967296*pool.length)]
      const d=x-mean
      mean+=d/i
      ss+=d*(x-mean)
    }
    return {mean,variance:ss/(n-1)}
  }
  return Array.from({length:40},()=>{
    const a=sample(pools[0]), b=sample(pools[1])
    return {a:a.mean,b:b.mean,gap:a.mean-b.mean,se:Math.sqrt((a.variance+b.variance)/n)}
  })
}

export function Sampling({data,index}:{data:Summary;index:number}){
  const [size,setSize]=useState(100)
  const [seed,setSeed]=useState(3031)
  const [active,setActive]=useState(0)
  const {alpha,critical}=data.tests[index]
  const target=data.smokers.mean_charges-data.non_smokers.mean_charges
  const draws=useMemo(()=>simulate(data,size,seed),[data,size,seed])
  const results=draws.map(d=>({...d,low:d.gap-critical*d.se,high:d.gap+critical*d.se,
    covers:Math.abs(d.gap-target)<=critical*d.se}))
  const selected=results[active]
  const span=Math.max(12000,Math.ceil(Math.max(...results.map(d=>Math.abs(d.gap-target)+critical*d.se))/1000)*1000)
  const y=(v:number)=>50-48*(v-target)/span+'%'
  const width=results.reduce((sum,d)=>sum+d.high-d.low,0)/results.length
  return <section className="panel">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2>Mô phỏng lấy mẫu</h2>
      <Button variant="outline" size="sm" onClick={()=>setSeed(s=>s+1)}>Lấy 40 mẫu mới</Button>
    </div>
    <p className="caption mt-2">Mỗi lần, lấy ngẫu nhiên có hoàn lại {size} hồ sơ từ mỗi nhóm. Mỗi đoạn đứng là một khoảng tin cậy {number((1-alpha)*100)}% cho hiệu hai trung bình. Mức tin cậy theo lựa chọn α ở trên.</p>
    <div className="mt-5 grid gap-6 lg:grid-cols-[1.7fr_1fr]">
      <div className="min-w-0">
        <label className="block text-sm font-medium">Cỡ mẫu mỗi nhóm · {size}
          <input type="range" min="30" max="500" step="10" value={size} aria-label="Cỡ mẫu mỗi nhóm" className="mt-3 block w-full accent-primary"
            onChange={e=>setSize(+e.target.value)}/>
        </label>
        <p className="caption mt-4">Chênh lệch (USD)</p>
        <div className="relative my-4 ml-16 flex h-52 border-y border-l">
          {[target+span,target,target-span].map(v=><span className="absolute right-full mr-2 -translate-y-1/2 text-xs" key={v} style={{top:y(v)}}>{number(v)}</span>)}
          <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-muted-foreground"/>
          {results.map((d,i)=><button key={i} aria-label={'Mẫu '+(i+1)+', '+money(d.gap)} aria-pressed={active===i}
            className="relative h-full flex-1 hover:bg-muted aria-pressed:bg-primary/15" onClick={()=>setActive(i)} onFocus={()=>setActive(i)}>
            <span className={'absolute left-1/2 w-0.5 -translate-x-1/2 '+(d.covers?'bg-primary':'bg-smoker')}
              style={{top:y(d.high),bottom:y(2*target-d.low)}}/>
            <span className={'absolute left-1/2 size-1.5 -translate-1/2 rounded-full '+(d.covers?'bg-primary':'bg-smoker')} style={{top:y(d.gap)}}/>
          </button>)}
        </div>
        <p className="caption"><strong className="text-primary">{results.filter(d=>d.covers).length}/40</strong> khoảng chứa mức chênh lệch gốc {money(target)} (đường đứt). <span className="text-smoker">Màu cam</span> đánh dấu các khoảng còn lại.</p>
      </div>
      <div className="rounded-xl bg-secondary p-4 text-sm leading-7" aria-live="polite">
        <h3 className="font-semibold">Mẫu {active+1} · {2*size} lượt rút</h3>
        <p>Hút thuốc · {money(selected.a)}</p>
        <p>Không hút thuốc · {money(selected.b)}</p>
        <p className="my-2 text-lg font-semibold text-primary">Hiệu · {money(selected.gap)}</p>
        <Formula id="ci" label={'Khoảng tin cậy '+number((1-alpha)*100)+'%'}/>
        <p>{money(selected.low)} đến {money(selected.high)}</p>
        <p className="mt-3 border-t pt-3">Độ rộng trung bình của 40 khoảng<br/><b>{money(width)}</b></p>
      </div>
    </div>
    <p className="caption mt-4">Thử tăng cỡ mẫu để xem khoảng ước lượng thường hẹp lại. Mô phỏng dùng phân phối thực nghiệm của hai nhóm và không thay đổi kiểm định trên {number(data.total)} hồ sơ.</p>
    <Export name="mo-phong" rows={[[ 'lan','co_mau_moi_nhom','alpha','hut_thuoc','khong_hut','hieu','can_duoi','can_tren','moc_goc','seed'],
      ...results.map((d,i)=>[i+1,size,alpha,d.a,d.b,d.gap,d.low,d.high,target,seed])]}/>
  </section>
}
