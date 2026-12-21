import { Export } from '@/components/ResultTools'
import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { number } from '@/lib/format'
import type { CostBin } from '@/services/api'

const count = (bin: CostBin) => bin.non_smokers + bin.smokers

export function CostDistribution({ bins }: { bins: CostBin[] }) {
  const [index, setIndex] = useState(() => bins.reduce((best, bin, i) =>
    count(bin) > count(bins[best]) ? i : best, 0))
  const selected = bins[index]
  const top = Math.ceil(Math.max(...bins.map(count)) / 50) * 50
  const end = bins[bins.length - 1].upper / 1000
  const ticks = Array.from({ length: Math.floor(end / 10) + 1 }, (_, i) => i * 10)
  const description = number(selected.lower) + ' đến dưới ' + number(selected.upper) + ' USD'

  return <section className="panel">
    <h2>Phân phối chi phí</h2>
    <div className="caption mt-2 flex flex-wrap gap-x-5">
      <span><i className="mr-2 inline-block size-2.5 rounded-sm bg-primary"/>Không hút thuốc</span>
      <span><i className="mr-2 inline-block size-2.5 rounded-sm bg-smoker"/>Hút thuốc</span>
    </div>
    <p className="caption mt-5">Số hồ sơ</p>
    <div className="relative mt-3 mr-2 ml-9 h-44 text-xs text-muted-foreground focus-within:outline-2 focus-within:outline-primary">
      {Array.from({length: top / 50 + 1}, (_,i) =>
        <div key={i} className="absolute w-full border-t" style={{bottom: 5000 * i / top + '%'}}>
          <span className="absolute right-full mr-2 -translate-y-1/2">{50*i}</span>
        </div>)}
      <div className="absolute inset-0 flex" aria-hidden>
        {bins.map((bin,i) => <div key={bin.lower}
          className={'flex flex-1 flex-col justify-end gap-0 px-px ' + (index === i ? 'bg-secondary' : '')}>
          <div className="bg-smoker" style={{height: 100 * bin.smokers / top + '%'}}/>
          <div className="bg-primary" style={{height: 100 * bin.non_smokers / top + '%'}}/>
        </div>)}
      </div>
      <input type="range" aria-label="Khoảng chi phí" aria-valuetext={description}
        className="absolute inset-0 size-full cursor-crosshair opacity-0" min={0} max={bins.length-1}
        value={index} onChange={e => setIndex(e.target.valueAsNumber)}
        onPointerMove={e => {
          if (e.pointerType !== 'mouse') return
          const rect = e.currentTarget.getBoundingClientRect()
          setIndex(Math.min(bins.length-1, Math.max(0, Math.floor((e.clientX-rect.left)/rect.width*bins.length))))
        }}/>
      <div className="pointer-events-none absolute inset-0 border-b border-primary/40"/>
      {ticks.map(x => <span key={x} className="absolute top-full mt-2 -translate-x-1/2" style={{left: x/end*100+'%'}}>{x}</span>)}
    </div>
    <p className="caption mt-7 text-center">Chi phí (nghìn USD)</p>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-1 border-t pt-3">
      <p className="text-sm font-medium">{description}</p>
      <div className="flex">
        <Button variant="ghost" size="icon" disabled={index===0} aria-label="Khoảng trước" onClick={()=>setIndex(index-1)}><ChevronLeft/></Button>
        <Button variant="ghost" size="icon" disabled={index===bins.length-1} aria-label="Khoảng sau" onClick={()=>setIndex(index+1)}><ChevronRight/></Button>
      </div>
    </div>
    <p className="caption" aria-live="polite">{count(selected)} hồ sơ · {selected.non_smokers} không hút thuốc · {selected.smokers} hút thuốc</p>
    <Export name="phan-phoi" rows={[['tu','duoi','khong_hut','hut_thuoc'],...bins.map(b=>[b.lower,b.upper,b.non_smokers,b.smokers])]}/>
  </section>
}
