import { Export } from '@/components/ResultTools'
import { useState, type ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { money, number } from '@/lib/format'
import type { Observation } from '@/services/api'

export const signed = (value: number, digits = 2) => (value > 0 ? '+' : '') + number(value, digits)
export const probability = (p: number) => p < .001 ? '< 0,001' : '= ' + number(p, 4)

export function Choices({ label, items, index, select }: {
  label: string; items: string[]; index: number; select: (i: number) => void
}) {
  return <div className="flex w-fit flex-wrap rounded-lg bg-muted p-1" role="group" aria-label={label}>
    {items.map((name,i) => <Button key={name} variant="ghost" size="sm" aria-pressed={index === i}
      className="aria-pressed:bg-card aria-pressed:shadow-sm" onClick={() => select(i)}>{name}</Button>)}
  </div>
}

export function AnalysisPage({ title, intro, next, children }: {
  title: string; intro: string; next: [string,string]; children: ReactNode
}) {
  return <div className="grid min-w-0 grid-cols-1 gap-5">
    <div><h1>{title}</h1><p className="caption mt-2">{intro}</p></div>
    {children}
    <a className="flex items-center justify-end gap-2 text-sm font-semibold text-primary hover:underline"
      href={'#'+next[0]}>{next[1]} <ArrowRight size={17}/></a>
  </div>
}

export function Facts({ rows }: {rows: [string,string][]}) {
  return <dl className="mt-3 divide-y">{rows.map(([label,value]) =>
    <div key={label} className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-3 text-sm">
      <dt className="text-muted-foreground">{label}</dt><dd className="font-semibold">{value}</dd>
    </div>)}</dl>
}

export function Bars({ values, ceiling, labels }: {values: number[]; ceiling: number; labels?:string[]}) {
  const max = Math.max(1,ceiling,...values.map(Math.abs))
  return <div className="my-6 space-y-5">
    {values.map((v,i) => <div key={i}>
      <div className="mb-2 flex flex-wrap justify-between gap-1 text-sm">
        {labels?.[i] ?? (i ? 'Hút thuốc' : 'Không hút thuốc')}<strong>{money(v)}</strong>
      </div>
      <div className="h-5 overflow-hidden rounded-md bg-muted">
        {v > 0 && <div className={'h-full rounded-md motion-safe:transition-[width] '+(i ? 'bg-smoker':'bg-primary')}
          style={{width:100*v/max+'%'}}/>}
      </div>
    </div>)}
  </div>
}

export type Point = Observation & {x:number; y:number; id:number}
export function Scatter({points, label, residual = false, scale}: {points:Point[]; label:string; residual?:boolean; scale?:number}) {
  const [query,setQuery] = useState('')
  const [active,setActive] = useState(0)
  const at = Math.min(active,points.length-1)
  const selected = points[at]
  if (!selected) return <p>Không có hồ sơ phù hợp.</p>
  const xs = points.map(p=>p.x)
  const ys = points.map(p=>p.y)
  const step = residual ? 10000 : 5
  const left = Math.floor(Math.min(...xs)/step)*step
  const dx = Math.max(1,Math.ceil((Math.max(...xs)-left)/(5*step)))*step
  const bottom = Math.floor(Math.min(0,...ys)/10000)*10000
  const dy = Math.max(1,Math.ceil((Math.max(...ys)-bottom)/25000))*5000
  const x = (v:number) => 48+480*(v-left)/(dx*5)
  const y = (v:number) => 246-216*(v-bottom)/(dy*5)
  return <>
    <div className="my-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
      {['Không hút thuốc','Hút thuốc'].map((name,i) => <span key={name} className="flex items-center gap-2">
        <span className={'size-2.5 rounded-full '+(i?'bg-smoker':'bg-primary')}/>{name} ({number(points.filter(p=>p.smoke===i).length)})
      </span>)}
    </div>
    <svg className="w-full touch-pan-y" viewBox="0 0 560 298" role="img" aria-label={(residual?'Phần dư':'Chi phí')+' theo '+label}
      onPointerDown={e=>{
        const rect=e.currentTarget.getBoundingClientRect()
        const px=(e.clientX-rect.left)*560/rect.width
        const py=(e.clientY-rect.top)*298/rect.height
        const dist=(p:Point)=> (x(p.x)-px)**2+(y(p.y)-py)**2
        setQuery("")
        setActive(points.reduce((best,p,i)=>dist(p)<dist(points[best])?i:best,0))
      }}>
      <g fill="var(--color-muted-foreground)" className="text-[20px] sm:text-[15px]">
        <text x="4" y="15">{residual?'Phần dư':'Chi phí'} (nghìn USD)</text>
        {Array.from({length:6},(_,i)=><g key={i}>
          <line x1="48" x2="528" y1={y(bottom+i*dy)} y2={y(bottom+i*dy)}
            stroke={bottom+i*dy===0?'currentColor':'var(--color-border)'}/>
          <text x="39" y={y(bottom+i*dy)+5} textAnchor="end">{(bottom+i*dy)/1000}</text>
          <text x={x(left+i*dx)} y="268" textAnchor="middle">{(left+i*dx)/(residual?1000:1)}</text>
        </g>)}
        <text x="288" y="293" textAnchor="middle">{label}</text>
      </g>
      {points.map(p=><circle key={p.id} cx={x(p.x)} cy={y(p.y)} r="2.6" opacity=".58"
        fill={p.smoke?'var(--color-smoker)':'var(--color-primary)'}/>)}
      <circle cx={x(selected.x)} cy={y(selected.y)} r="6" stroke="currentColor" strokeWidth="2" fill="none"/>
    </svg>
    <div className="mt-4 rounded-xl bg-muted px-4 py-3 text-sm leading-6">
       {scale && <form className="mb-3 flex flex-wrap items-center gap-2" onSubmit={e=>{
        e.preventDefault()
        const i=points.findIndex(p=>p.id===Number(query))
        if(i>=0)setActive(i)
      }}>
        <label>Tìm theo số hồ sơ <input type="number" required min="1" className="w-24 rounded-md border bg-card px-2 py-1"
          value={query} onChange={e=>setQuery(e.target.value)}/></label>
        <Button size="sm" disabled={!points.some(p=>p.id===Number(query))}>Xem điểm</Button>
        {query && !points.some(p=>p.id===Number(query)) && <span>Không có trong bộ lọc này.</span>}
      </form>}
      <strong>Hồ sơ {selected.id}</strong> · {selected.age} tuổi · BMI {number(selected.bmi,3)} · {selected.smoke?'Hút thuốc':'Không hút thuốc'}
      <div>Chi phí {money(selected.charges)}{residual && ' · Ước lượng '+money(selected.x)+' · Phần dư '+money(selected.y)}</div>
       {scale && <p aria-live="polite">{selected.children} người phụ thuộc · eᵢ/s = {number(selected.y/scale,3)} ·
        {Math.abs(selected.y)>2*scale?' Phần dư lớn':' Trong ngưỡng ±2s'}. Mô hình ước lượng {selected.y>0?'thấp hơn':'cao hơn'} thực tế {money(Math.abs(selected.y))}.</p>}
      <input className="mt-2 w-full accent-primary" type="range" aria-label="Chọn hồ sơ" min="0" max={points.length-1}
        aria-valuetext={'Hồ sơ '+selected.id} value={at} onChange={e=>{setQuery("");setActive(e.target.valueAsNumber)}}/>
    </div>
    <p className="caption mt-2">Chọn một điểm hoặc kéo thanh trượt để xem từng hồ sơ.</p>
    <Export name={residual?'phan-du':'kham-pha'} rows={[
      ['ho_so','tuoi','bmi','hut_thuoc','so_nguoi_phu_thuoc','chi_phi',...(scale?['uoc_luong','phan_du','e_tren_s']:[])],
      ...points.map(p=>[p.id,p.age,p.bmi,p.smoke,p.children,p.charges,...(scale?[p.x,p.y,p.y/scale]:[])])
    ]}/>
  </>
}
