import { Export } from '@/components/ResultTools'
import { useRef, useState } from 'react'
import type { ModelSummary, Summary } from '@/services/api'
import { money, number } from '@/lib/format'
import { Button } from './ui/button'

export function predict(c:ModelSummary['coefficients'], age:number, bmi:number, smoke:number, children:number) {
  return c.intercept.beta+c.age.beta*age+c.bmi.beta*bmi+c.smoke.beta*smoke+(c.children?.beta??0)*children
}

type XYZ=[number,number,number]
const initial={angle:-34, tilt:19, zoom:100}
export function Planes({data,model}:{data:Summary;model:ModelSummary}) {
  const [view,setView]=useState(initial)
  const [dots,setDots]=useState(true)
  const [planes,setPlanes]=useState(true)
  const [children,setChildren]=useState(0)
  const drag=useRef<{x:number;y:number;start:typeof initial}|null>(null)
  const c=model.coefficients
  const rows=data.observations.filter(p=>!c.children||p.children===children)
  const angle=view.angle*Math.PI/180, tilt=view.tilt*Math.PI/180
  const cos=Math.cos(angle),sin=Math.sin(angle)
  // Orthographic projection of age, BMI and cost, with costs in thousands.
  function project([age,bmi,z]:XYZ) {
    const x=(age-41)*7, y=(bmi-36)*7
    return {x:350+(x*cos-y*sin),y:244+(x*sin+y*cos)*Math.sin(tilt)-(z-28)*4.25*Math.cos(tilt)}
  }
  const line=(a:XYZ,b:XYZ)=>{
    const p=project(a),q=project(b)
    return <line x1={p.x} y1={p.y} x2={q.x} y2={q.y}/>
  }
  const label=(a:XYZ,text:string,dy=0)=><text {...project(a)} dy={dy} dx={a[2]===65?14:0} textAnchor="middle"
    stroke="var(--color-card)" strokeWidth="4" paintOrder="stroke" fill="currentColor">{text}</text>
  const color=(g:number)=>g?'var(--color-smoker)':'var(--color-primary)'
  const point=(a:number,b:number,g:number):XYZ=>[a,b,predict(c,a,b,g,children)/1000]
  const corners=[[18,16],[64,16],[64,56],[18,56]] as const
  const ticks=[0,1,2,3,4,5]
  const floor=-5
  const leftX=cos>=0?18:64, leftY=sin>=0?56:16
  const axisX=sin>0?64:18, axisY=cos>0?56:16
  return <div>
    <div className="flex flex-wrap items-center gap-4 text-sm">
      <strong className="text-primary">Không hút thuốc</strong><strong className="text-smoker">Hút thuốc</strong>
      <label><input type="checkbox" checked={dots} disabled={!planes} onChange={()=>setDots(!dots)}/> Điểm quan sát ({number(rows.length)})</label>
      <label><input type="checkbox" checked={planes} disabled={!dots} onChange={()=>setPlanes(!planes)}/> Mặt phẳng</label>
      {c.children && <label>Giữ số người phụ thuộc ở mức <select className="rounded border p-1" value={children} onChange={e=>setChildren(+e.target.value)}>
        {ticks.map(t=><option key={t}>{t}</option>)}</select></label>}
    </div>
    <div className="grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_14rem]">
      <svg viewBox="0 0 700 500" role="img" aria-label="Hai mặt phẳng hồi quy theo tuổi và BMI" className="w-full cursor-grab touch-none select-none active:cursor-grabbing"
        onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,start:view}}}
        onLostPointerCapture={()=>{drag.current=null}}
        onPointerMove={e=>{
          if(!drag.current)return
          const {start,x,y}=drag.current
          setView({...start,angle:((start.angle+Math.round(e.clientX-x)+180)%360+360)%360-180,
            tilt:Math.max(5,Math.min(65,start.tilt+Math.round((e.clientY-y)/2)))})
        }}>
        <g transform={'translate(350 250) scale('+view.zoom/100+') translate(-350 -250)'}>
          <g stroke="#c2d2dc">{ticks.map(i=><g key={i}>
            {line([18+i*9.2,16,floor],[18+i*9.2,56,floor])}
            {line([18,16+i*8,floor],[64,16+i*8,floor])}
          </g>)}
          {line([leftX,leftY,floor],[leftX,leftY,65])}
          {[0,20,40,60].map(z=><g key={z}>{line([leftX,leftY,z],[leftX+(cos>=0?1:-1),leftY,z])}</g>)}</g>
          {planes && [0,1].map(g=><g key={g} stroke={color(g)}>
            <polygon fill={color(g)} fillOpacity=".16" strokeWidth="2" points={corners.map(([a,b])=>{
              const p=project(point(a,b,g));return p.x+','+p.y
            }).join(' ')}/>
            {ticks.map(i=><g key={i} opacity=".5">
              {line(point(18+i*9.2,16,g),point(18+i*9.2,56,g))}
              {line(point(18,16+i*8,g),point(64,16+i*8,g))}
            </g>)}
          </g>)}
          {dots && rows.map((p,i)=>{
            const q=project([p.age,p.bmi,p.charges/1000])
            return <circle key={i} cx={q.x} cy={q.y} r="2.6" fill={color(p.smoke)} opacity=".53"/>
          })}
          <g className="text-[24px] sm:text-[17px]" fontWeight="500">
            {label([41,axisY,floor],cos>=0?'Tuổi 18 → 64':'Tuổi 64 ← 18',30)}
            {label([axisX,36,floor],sin<=0?'BMI 16 → 56':'BMI 56 ← 16',30)}
            {label([leftX,leftY,65],'Nghìn USD',-14)}
            {[0,20,40,60].map(z=><g key={z}>{label([leftX,leftY,z],String(z))}</g>)}
          </g>
        </g>
      </svg>
      <div className="space-y-4 text-sm">
        <p className="caption">Kéo đồ thị để xoay hoặc dùng các thanh trượt.</p>
        {(['angle','tilt','zoom'] as const).map((key,i)=><label key={key} className="block">
          {['Xoay','Nghiêng','Thu phóng'][i]} · {view[key]}{i===2?'%':'°'}
          <input className="block w-full accent-primary" type="range" min={[-180,5,60][i]} max={[180,65,180][i]}
            value={view[key]} onChange={e=>setView({...view,[key]:+e.target.value})}/>
        </label>)}
        <Button variant="outline" onClick={()=>setView(initial)}>Góc nhìn ban đầu</Button>
        <p className="caption">Tại cùng tuổi và BMI{c.children?' và cùng số người phụ thuộc':''}, hai mặt phẳng cách nhau <strong>{money(model.smoke)}</strong> theo trục chi phí.</p>
      </div>
    </div>
    <Export name="hoi-quy-3d" rows={[
      ['tuoi','bmi','hut_thuoc','so_nguoi_phu_thuoc','chi_phi','uoc_luong'],
      ...rows.map(p=>[p.age,p.bmi,p.smoke,p.children,p.charges,predict(c,p.age,p.bmi,p.smoke,p.children)])
    ]}/>
  </div>
}
