import { Export } from '@/components/ResultTools'
import { useState } from 'react'
import type { Summary, ModelSummary } from '@/services/api'
import { money, number } from '@/lib/format'
import { Button } from './ui/button'
import { Bars, Choices, signed } from './AnalysisTools'
import { predict } from './Planes'

const defaults=[0,1].map(smoke=>({age:'40',bmi:'30',smoke,children:'0'}))
const fields=[
  {key:'age',name:'Tuổi',step:1},
  {key:'bmi',name:'BMI (kg/m²)',step:.01},
  {key:'children',name:'Số người phụ thuộc',step:1}
] as const

export function Profiles({data,model}:{data:Summary;model:ModelSummary}) {
  const [independent,setIndependent]=useState(0)
  const [profiles,setProfiles]=useState(defaults)
  const c=model.coefficients
  const inputs=fields.filter(f=>c[f.key]).map(f=>{
    const values=data.observations.map(o=>o[f.key])
    return {...f,min:Math.min(...values),max:Math.max(...values)}
  })
  const pair=independent?profiles:[{...profiles[0],smoke:0},{...profiles[0],smoke:1}]
  const values=pair.map(p=>predict(c,+p.age,+p.bmi,p.smoke,+p.children))
  const invalid=pair.some(p=>inputs.some(f=>p[f.key]===''||+p[f.key]<f.min||+p[f.key]>f.max||
    (f.step===1&&!Number.isInteger(+p[f.key]))))
  const valid=!invalid && values.every(v=>v>=0)
  const controls=(i:number)=>{
    const p=profiles[i]
    const update=(change:Partial<typeof p>)=>setProfiles(current=>current.map((q,j)=>i===j?{...q,...change}:q))
    return <fieldset className="min-w-0" key={i}>
      {independent===1 && <><legend className="mb-2 font-semibold">Hồ sơ {i?'B':'A'}</legend>
        <Choices label={'Hút thuốc '+(i?'B':'A')} items={['Không hút thuốc','Hút thuốc']} index={p.smoke} select={smoke=>update({smoke})}/></>}
      {inputs.map(({key,name,min,max,step})=>{
        const change=(value:string)=>update({[key]:value})
        return <div key={key} className="mt-4">
          <label className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium">{name}
            <input className="w-24 rounded-lg border border-input px-3 py-2 text-right" type="number"
              step={step===1?1:'any'} min={min} max={max} value={p[key]} onChange={e=>change(e.target.value)}/></label>
          <input type="range" className="mt-2 w-full accent-primary" aria-label={'Điều chỉnh '+name}
            min={min} max={max} step={step} value={p[key]||min} onChange={e=>change(e.target.value)}/>
          <p className="caption">Trong mẫu từ {number(min,step===1?0:2)} đến {number(max,step===1?0:2)}</p>
        </div>
      })}
    </fieldset>
  }
  return <section className="panel">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <Choices label="Cách so sánh" items={['Cùng đặc điểm','Hai hồ sơ riêng']} index={independent} select={setIndependent}/>
      <Button variant="outline" size="sm" onClick={()=>setProfiles(defaults)}>Đặt lại</Button>
    </div>
    <div className={'grid gap-6 '+(independent?'md:grid-cols-2 xl:grid-cols-3':'md:grid-cols-2')}>
      {controls(0)}{independent===1&&controls(1)}
      <div className={'rounded-xl bg-secondary p-4 '+(independent?'md:col-span-2 xl:col-span-1':'')} aria-live="polite">
        <h2>Chi phí ước lượng</h2>
        {valid?<><Bars ceiling={50000} values={values} labels={independent?['Hồ sơ A','Hồ sơ B']:undefined}/>
          <p className="caption">{independent?'Chênh lệch B − A':'Hút thuốc − Không hút thuốc'}</p>
          <strong className="text-2xl text-primary">{independent?signed(values[1]-values[0])+' USD':money(model.smoke)}</strong>
          <p className="caption mt-2">{independent?'Chênh lệch phản ánh tất cả đặc điểm khác nhau giữa hai hồ sơ.':'Vì mô hình không có tương tác nên chênh lệch bằng hệ số hút thuốc.'}</p>
        </>:<p role="alert" className="mt-4 text-sm text-smoker">{invalid?'Nhập giá trị trong phạm vi mẫu. Tuổi và số người phụ thuộc phải là số nguyên.':'Mô hình cho ước lượng âm. Không thể diễn giải giá trị này như chi phí thực tế.'}</p>}
      </div>
    </div>
    {valid&&<Export name="so-sanh" rows={[
      ['ho_so','tuoi','bmi','hut_thuoc',...(c.children?['so_nguoi_phu_thuoc']:[]),'uoc_luong'],
      ...pair.map((p,i)=>[i?'B':'A',+p.age,+p.bmi,p.smoke,...(c.children?[+p.children]:[]),values[i]])
    ]}/>}
  </section>
}
