import { Export } from '@/components/ResultTools'
import { useState } from 'react'
import type { Summary } from '@/services/api'
import { money, number } from '@/lib/format'
import { signed } from './AnalysisTools'

export function Waterfall({data}:{data:Summary}) {
  const [step,setStep]=useState(1)
  const raw=data.smokers.mean_charges-data.non_smokers.mean_charges
  const mean=(field:'age'|'bmi', group:number)=>{
    const rows=data.observations.filter(p=>p.smoke===group)
    return rows.reduce((s,p)=>s+p[field],0)/rows.length
  }
  // Subtract the composition terms in the OLS group-mean identity.
  const terms=(['age','bmi'] as const).map(key=>{
    const gap=mean(key,0)-mean(key,1)
    const beta=data.main.coefficients[key].beta
    return {value:gap*beta, formula:number(beta,4)+' × ('+number(gap,5)+')'}
  })
  const mid=raw+terms[0].value
  const end=data.main.smoke
  const floor=Math.floor(Math.min(raw,mid,end)/100)*100
  const span=Math.ceil(Math.max(raw,mid,end)/100)*100-floor
  const pos=(x:number)=>100*(x-floor)/span+'%'
  const rows=[
    {title:'Trước hiệu chỉnh',a:floor,b:raw,text:number(raw,2),note:'Trung bình nhóm hút thuốc trừ trung bình nhóm không hút thuốc.'},
    {title:'Hiệu chỉnh tuổi',a:raw,b:mid,text:signed(terms[0].value),note:'Nhóm hút thuốc trẻ hơn. Đưa hai nhóm về cùng tuổi làm chênh lệch tăng.'},
    {title:'Hiệu chỉnh BMI',a:mid,b:end,text:signed(terms[1].value),note:'BMI trung bình của nhóm hút thuốc cao hơn một chút. Hiệu chỉnh BMI làm chênh lệch giảm.'},
    {title:'Sau hiệu chỉnh',a:floor,b:end,text:number(end,2),note:'Hệ số hút thuốc trong mô hình ba biến khi giữ tuổi và BMI không đổi.'},
  ]
  return <section className="panel mt-5">
    <h2>Vì sao chênh lệch tăng {money(end-raw)}?</h2>
    <p className="caption mt-2">Chênh lệch chi phí trung bình giữa hai nhóm · USD. Trục bắt đầu tại {money(floor)} để thấy rõ từng bước.</p>
    <div className="mt-4 grid items-center gap-5 xl:grid-cols-[1.8fr_1fr]">
      <div>{rows.map(({title,a,b,text},i)=><button key={title} aria-pressed={step===i}
        onFocus={()=>setStep(i)} onMouseEnter={()=>setStep(i)} onClick={()=>setStep(i)}
        className="grid w-full grid-cols-2 items-center rounded-md px-2 py-2 text-left text-sm aria-pressed:bg-secondary sm:grid-cols-[9rem_1fr_8rem] sm:gap-4 sm:py-4">
        {title}
        <span className="relative col-span-2 row-start-2 mt-2 h-4 bg-muted sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:mt-0">
          <span className={'absolute inset-y-0 rounded-sm '+(b<a?'bg-smoker':'bg-primary')}
            style={{left:pos(Math.min(a,b)),width:100*Math.abs(b-a)/span+'%'}}/>
          {i<3 && <span className="absolute top-full hidden h-8 border-l border-dashed border-muted-foreground sm:block" style={{left:pos(b)}}/>}
        </span>
        <strong className="text-right">{text}</strong>
      </button>)}
      <div className="caption mx-2 mt-2 flex justify-between sm:ml-[10.5rem] sm:mr-[9.5rem]">
        {[floor,floor+span/2,floor+span].map(v=><span key={v}>{number(v)}</span>)}
      </div></div>
      <div className="rounded-xl bg-secondary p-5 text-sm leading-6" aria-live="polite">
        <strong>{rows[step].title}</strong>
        <p className="my-2">{rows[step].note}</p>
        {terms[step-1] && <p className="font-semibold text-primary">{terms[step-1].formula} ≈ {rows[step].text} USD</p>}
        <p className="caption mt-2">Chênh lệch ở bước này · {money(rows[step].b)}</p>
      </div>
    </div>
    <Export name="hieu-chinh" rows={[['buoc','gia_tri_usd','chenh_lech_usd'],...rows.map((v,i)=>[v.title,i===1||i===2?v.b-v.a:v.b,v.b])]}/>
  </section>
}
