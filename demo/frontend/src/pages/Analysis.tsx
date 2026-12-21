import { useState } from 'react'
import type { Page } from '@/components/layout/Shell'
import type { Summary } from '@/services/api'
import { money, number } from '@/lib/format'
import { AnalysisPage, Bars, Choices, Facts, Scatter, probability, signed } from '@/components/AnalysisTools'
import { Button } from '@/components/ui/button'

type Props = {data: Summary}
const grid = 'grid grid-cols-1 gap-5 xl:grid-cols-[1.45fr_1fr]'
const control = 'mb-4 flex flex-wrap items-center justify-between gap-3'

function Explore({data}:Props) {
  const [axis,setAxis]=useState(0)
  const [group,setGroup]=useState(0)
  const rows=data.observations.map((p,i)=>({...p,id:i+1,x:axis?p.bmi:p.age,y:p.charges}))
    .filter(p=>!group||p.smoke===group-1)
  const sorted=rows.map(p=>p.y).sort((a,b)=>a-b)
  const n=rows.length
  const mean=sorted.reduce((a,b)=>a+b,0)/n
  const median=(sorted[Math.floor(n/2)]+sorted[Math.floor((n-1)/2)])/2
  const sd=Math.sqrt(sorted.reduce((sum,v)=>sum+(v-mean)**2,0)/(n-1))
  const high=rows.filter(p=>p.y>data.upper_fence)
  return <AnalysisPage title="Khám phá dữ liệu" intro="Quan sát chi phí theo tuổi hoặc BMI và so sánh hai nhóm hút thuốc." next={['kiem-dinh','Kiểm định chênh lệch']}>
    <Choices label="Nhóm quan sát" items={['Tất cả','Không hút thuốc','Hút thuốc']} index={group} select={setGroup}/>
    <div className={grid}>
      <section className="panel">
        <div className={control}><h2>Chi phí theo {axis?'BMI':'tuổi'}</h2>
          <Choices label="Trục ngang" items={['Tuổi','BMI']} index={axis} select={setAxis}/></div>
        <Scatter key={group} points={rows} label={axis?'BMI (kg/m²)':'Tuổi (năm)'}/>
      </section>
      <section className="panel" aria-live="polite">
        <h2>Chi phí trong nhóm đã chọn</h2>
        <p className="mt-5 text-3xl font-semibold text-primary">{money(mean)}</p>
        <p className="caption">Trung bình của {number(n)} hồ sơ · {number(n/data.total*100,1)}% mẫu</p>
        <Facts rows={[['Trung vị',money(median)],['Độ lệch chuẩn mẫu',money(sd)],['Thấp nhất',money(sorted[0])],['Cao nhất',money(sorted[n-1])]]}/>
        <div className="mt-4 rounded-xl bg-secondary p-4 text-sm leading-6">
          <strong>{high.length} hồ sơ vượt {money(data.upper_fence)}</strong>
          <p className="mt-1">Ngưỡng trên được tính bằng Q₃ + 1,5 × IQR của toàn mẫu và giữ nguyên khi lọc nhóm.
          {!group && ' Trong đó, '+high.filter(p=>p.smoke).length+' hồ sơ thuộc nhóm hút thuốc.'}</p>
        </div>
      </section>
    </div>
    <p className="caption">Dữ liệu có {data.duplicate_ids.length} dòng trùng với dòng trước. Nhóm giữ nguyên mẫu vì chưa có bằng chứng về lỗi ghi nhận. Các khoản chi cao cũng được giữ lại.</p>
  </AnalysisPage>
}

function Testing({data}:Props) {
  const [index,setIndex]=useState(1)
  const {alpha,critical,ci:[low,high]}=data.tests[index]
  const delta=data.smokers.mean_charges-data.non_smokers.mean_charges
  const reject=Math.abs(data.z)>critical
  const min=Math.floor(Math.min(...data.tests.map(t=>t.ci[0]))/1000)*1000
  const max=Math.ceil(Math.max(...data.tests.map(t=>t.ci[1]))/1000)*1000
  const pos=(x:number)=>100*(x-min)/(max-min)+'%'
  return <AnalysisPage title="Kiểm định chênh lệch chi phí trung bình"
    intro="Kiểm định Z hai phía cho hai mẫu lớn độc lập. Hiệu được tính theo chiều nhóm hút thuốc trừ nhóm không hút thuốc."
    next={['hoi-quy','Hiệu chỉnh theo tuổi và BMI']}>
    <div className={grid}>
      <section className="panel">
        <div className={control}><h2>Mức ý nghĩa α</h2>
          <Choices label="Mức ý nghĩa" items={data.tests.map(t=>number(t.alpha*100)+'%')} index={index} select={setIndex}/></div>
        <div aria-live="polite">
          <p className="caption mt-7">Chênh lệch trung bình mẫu</p>
          <strong className="text-3xl text-primary">{money(delta)}</strong>
          <h3 className="mt-8 font-semibold">Khoảng tin cậy {number((1-alpha)*100)}%</h3>
          <p className="caption mt-1">Từ {number(low,2)} đến {money(high)}</p>
          <div aria-hidden className="my-6 px-4">
            <div className="relative h-8">
              <div className="absolute inset-x-0 top-4 h-px bg-input"/>
              <div className="absolute top-2 h-4 border-x-2 border-primary bg-primary/25 motion-safe:transition-all"
                style={{left:pos(low),right:pos(min+max-high)}}/>
              <span className="absolute top-2 size-4 -translate-x-1/2 rounded-full border-2 border-white bg-primary" style={{left:pos(delta)}}/>
            </div>
            <div className="-mx-4 flex justify-between text-xs text-muted-foreground">
              {[min,(min+max)/2,max].map(v=><span key={v}>{number(v)}</span>)}</div>
          </div>
          <div className="rounded-xl bg-secondary p-4 text-sm leading-6">
            <strong>{reject?'Bác bỏ H₀':'Chưa đủ cơ sở bác bỏ H₀'} ở mức {number(alpha*100)}%.</strong>
            <p>{low>0?'Cả hai cận đều dương. Nhóm hút thuốc có chi phí trung bình cao hơn trước khi hiệu chỉnh theo tuổi và BMI.':high<0?'Cả hai cận đều âm.':'Khoảng tin cậy chứa 0.'}</p>
          </div>
        </div>
      </section>
      <section className="panel">
        <h2>Quy tắc kiểm định</h2>
        <p className="mt-4 text-sm leading-7">H₀ · Hai kỳ vọng chi phí bằng nhau.<br/>H₁ · Hai kỳ vọng chi phí khác nhau.</p>
        <Facts rows={[['Sai số chuẩn',money(data.se)],['Giá trị quan sát z₀',number(data.z,4)],['Giá trị tới hạn','±'+number(critical,4)],['Giá trị p',probability(data.p_value)]]}/>
        <p className="caption mt-4">Bác bỏ H₀ khi |z₀| &gt; {number(critical,4)}. Khi giảm α, khoảng tin cậy rộng hơn vì giá trị tới hạn tăng.</p>
      </section>
    </div>
    <section className="panel">
      <h2>Số liệu dùng trong kiểm định</h2>
      <div className="grid gap-5 md:grid-cols-2">
        {[data.smokers,data.non_smokers].map((g,i)=><div className="mt-4" key={i}>
          <strong className={i?'text-primary':'text-smoker'}>{i?'Không hút thuốc':'Hút thuốc'} · {number(g.count)} hồ sơ</strong>
          <Facts rows={[['Trung bình',money(g.mean_charges)],['Độ lệch chuẩn mẫu',money(g.std_charges)]]}/>
        </div>)}
      </div>
    </section>
  </AnalysisPage>
}

const terms: Record<string,string>={intercept:'Hệ số chặn',age:'Tuổi',bmi:'BMI',smoke:'Hút thuốc',children:'Số người phụ thuộc'}
function Residuals({ data }: Props) {
  const [filter, setFilter] = useState(0)
  const { coefficients: c } = data.main
  const points = data.observations.map((p, i) => {
    const x = c.intercept.beta + c.age.beta*p.age + c.bmi.beta*p.bmi + c.smoke.beta*p.smoke
    return { ...p, id: i+1, x, y: p.charges-x }
  })
  // Same e_i / s convention as src.diagnostics, including the intercept in p.
  const df = points.length - Object.keys(c).length
  const s = Math.sqrt(points.reduce((sum,p) => sum+p.y**2, 0) / df)
  const groups = [points, points.filter(p => Math.abs(p.y) > 2*s), points.filter(p => p.x < 0)]
  const labels = ['Tất cả', 'Phần dư lớn', 'Ước lượng âm']
  return <div className="mx-auto max-w-3xl">
    <Choices label="Lọc phần dư" index={filter} select={setFilter}
      items={labels.map((name,i) => name+' ('+number(groups[i].length)+')')}/>
    <p className="caption mt-3" aria-live="polite">
      {filter === 2
        ? 'Các ước lượng dưới 0 cho thấy giới hạn của mô hình tuyến tính khi chi phí thực tế luôn dương.'
        : 'Phần dư bằng chi phí quan sát trừ chi phí ước lượng. Nhóm đánh dấu các hồ sơ có |eᵢ| > 2s, tương ứng với ngưỡng '+money(2*s)+'.'}
      {' '}Bộ lọc chỉ thay đổi biểu đồ, mô hình vẫn dùng đủ {number(points.length)} hồ sơ.
    </p>
    <Scatter key={filter} residual label="Chi phí ước lượng (nghìn USD)" points={groups[filter]}/>
  </div>
}

function Regression({data}:Props) {
  const [age,setAge]=useState('40')
  const [bmi,setBmi]=useState('30')
  const [detail,setDetail]=useState(0)
  const model=data.main
  const c=model.coefficients
  const estimate=(a:number,b:number)=>c.intercept.beta+c.age.beta*a+c.bmi.beta*b
  const base=estimate(+age,+bmi)
  const valid=age!=='' && bmi!=='' && Number.isInteger(+age) && +age>0 && +bmi>0 && Number.isFinite(base)
  const fields=[
    {name:'Tuổi',value:age,set:setAge,step:1,values:data.observations.map(o=>o.age)},
    {name:'BMI (kg/m²)',value:bmi,set:setBmi,step:.01,values:data.observations.map(o=>o.bmi)},
  ].map(f=>({...f,min:Math.min(...f.values),max:Math.max(...f.values)}))
  const ceiling = Math.ceil((estimate(fields[0].max,fields[1].max)+model.smoke)/5000)*5000
  const outside=fields.some(f=>+f.value<f.min||+f.value>f.max)
  const delta=model.smoke-(data.smokers.mean_charges-data.non_smokers.mean_charges)
  return <AnalysisPage title="Hồi quy tuyến tính bội" intro="So sánh chi phí trung bình ước lượng của hai nhóm khi giữ nguyên tuổi và BMI." next={['do-nhay','Kiểm tra độ nhạy']}>
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_1.3fr]">
      <section className="panel">
        <div className={control}><h2>Hồ sơ so sánh</h2>
          <Button variant="outline" size="sm" onClick={()=>{setAge('40');setBmi('30')}}>Đặt lại</Button></div>
        {fields.map(f=><div key={f.name} className="mt-5">
          <label className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium">{f.name}
            <input className="w-24 rounded-lg border border-input px-3 py-2 text-right" type="number"
              step={f.step===1?1:'any'} min={f.min} max={f.max} value={f.value} onChange={e=>f.set(e.target.value)}/></label>
          <input type="range" className="mt-3 w-full accent-primary" aria-label={'Điều chỉnh '+f.name}
            min={f.min} max={f.max} step={f.step} value={f.value||f.min} onChange={e=>f.set(e.target.value)}/>
          <p className="caption">Trong mẫu từ {number(f.min,f.step===1?0:2)} đến {number(f.max,f.step===1?0:2)}</p>
        </div>)}
        {(!valid||outside||base<0) && <p role="alert" className="mt-3 text-sm text-smoker">
          {!valid?'Nhập tuổi nguyên dương và BMI lớn hơn 0.':outside?'Ngoài phạm vi dữ liệu. Mô hình chưa được kiểm chứng cho giá trị này.':'Mô hình cho ước lượng âm. Không thể diễn giải giá trị này như chi phí thực tế.'}</p>}
      </section>
      <section className="panel" aria-live="polite">
        <h2>Chi phí ước lượng</h2>
        {valid&&!outside&&base>=0?<Bars ceiling={ceiling} values={[base,base+model.smoke]}/>:<p className="caption my-6">Hãy chọn hồ sơ khác để so sánh hai mức chi phí.</p>}
        <div className="border-t pt-4">
          <p className="caption">Hệ số hút thuốc của mô hình</p>
          <strong className="text-2xl text-primary">{money(model.smoke)}</strong>
          <p className="caption mt-2">Mức này {delta>=0?'cao':'thấp'} hơn chênh lệch trực tiếp {money(Math.abs(delta))}. Vì mô hình không có tương tác nên hiệu giữa hai nhóm giữ nguyên khi đổi tuổi hoặc BMI.</p>
        </div>
      </section>
    </div>
    <section className="panel">
      <div className={control}><h2>Đánh giá mô hình</h2>
        <Choices label="Kết quả hồi quy" items={['Hệ số','Phần dư']} index={detail} select={setDetail}/></div>
      {!detail?<><div className="rounded-xl bg-secondary p-4 font-medium leading-7">
        Ŷ = {number(c.intercept.beta,2)} + {number(c.age.beta,2)} × Tuổi + {number(c.bmi.beta,2)} × BMI + {number(model.smoke,2)} × Hút thuốc
        <p className="caption">Hút thuốc nhận giá trị 1 nếu có hút thuốc và 0 nếu không.</p></div>
        <div className="mt-4 grid gap-x-8 md:grid-cols-2">
          <Facts rows={[['R²',number(model.r2,4)],['R² hiệu chỉnh',number(model.adjusted_r2,4)],['Kiểm định F',number(model.f,2)+' · p '+probability(model.p_f)]]}/>
          <Facts rows={Object.entries(c).map(([key,v])=>[terms[key]+' · KTC 95%',number(v.lower,2)+' đến '+money(v.upper)])}/>
        </div>
        <details className="mt-4 border-t pt-4">
          <summary className="text-sm font-semibold text-primary">Kiểm định t cho từng hệ số</summary>
          <Facts rows={Object.entries(c).map(([key,v])=>[terms[key],'t = '+number(v.t,3)+' · p '+probability(v.p_value)])}/>
        </details>
      </>:<Residuals data={data}/>}
      <p className="caption mt-4">Phần dư phân tán rộng hơn ở nhóm hút thuốc. Cần thận trọng với kiểm định và khoảng tin cậy cổ điển dựa trên giả thiết phương sai không đổi. Kết quả mô tả dữ liệu mô phỏng, chưa cho phép suy luận nhân quả.</p>
    </section>
  </AnalysisPage>
}

function Sensitivity({data}:Props) {
  const [mode,setMode]=useState(0)
  const a=data.main
  const b=mode?data.deduplicated:data.extended
  const diff=b.smoke-a.smoke
  const child=data.extended.coefficients.children
  const changes=['age','bmi','smoke'].map(key=>({
    key,percent:100*(b.coefficients[key].beta-a.coefficients[key].beta)/Math.abs(a.coefficients[key].beta)
  }))
  const scale=Math.max(1,...changes.map(x=>Math.abs(x.percent)))
  const rows:[string,number,number,number][]=[
    ['Số hồ sơ',a.n,b.n,0],
    ...Object.keys(a.coefficients).map((key):[string,number,number,number]=>[terms[key]+' (USD)',a.coefficients[key].beta,b.coefficients[key].beta,2]),
    ['R²',a.r2,b.r2,4],['R² hiệu chỉnh',a.adjusted_r2,b.adjusted_r2,4]
  ]
  return <AnalysisPage title="Phân tích độ nhạy" intro="Mỗi phương án chỉ thay đổi một yếu tố so với mô hình chính gồm tuổi, BMI và tình trạng hút thuốc." next={['tong-quan','Trở về tổng quan']}>
    <Choices label="Phương án so sánh" items={['Thêm người phụ thuộc','Bỏ dòng trùng']} index={mode} select={setMode}/>
    <div className={grid}>
      <section className="panel">
        <h2>Thay đổi của các hệ số góc</h2>
        <p className="caption mt-1">Tỷ lệ thay đổi so với mô hình chính</p>
        {changes.map(({key,percent})=><div key={key} className="my-5">
          <div className="mb-2 flex justify-between text-sm">{terms[key]}<strong>{signed(percent,3)}%</strong></div>
          <div className="relative h-5 rounded-md bg-muted">
            <div className="absolute inset-y-0 left-1/2 border-l border-muted-foreground"/>
            <div className="absolute inset-y-0 rounded-sm bg-primary motion-safe:transition-all"
              style={{left:50+Math.min(0,percent)*50/scale+'%',width:Math.abs(percent)*50/scale+'%'}}/>
          </div>
        </div>)}
        <div className="caption flex justify-between"><span>−{number(scale,1)}%</span><span>0</span><span>+{number(scale,1)}%</span></div>
      </section>
      <section className="panel" aria-live="polite">
        <h2>Hệ số hút thuốc</h2>
        <p className="mt-5 text-3xl font-semibold text-primary">{money(b.smoke)}</p>
        <p className="caption mt-2">{signed(diff)} USD so với mô hình chính</p>
        <div className="my-4 border-t pt-4 text-sm leading-6">
          {mode?'Bỏ hồ sơ '+data.duplicate_ids.join(', ')+' và giữ ba biến ban đầu. Mẫu còn '+number(b.n)+' hồ sơ. Nhóm giữ mẫu gốc trong phân tích chính vì chưa xác nhận được lỗi nhập liệu.':
          'Khi giữ các biến còn lại cố định, hệ số của số người phụ thuộc là '+money(child.beta)+' (p '+probability(child.p_value)+' theo kiểm định t cổ điển).'}
        </div>
        <p className="caption">R² hiệu chỉnh thay đổi {signed((b.adjusted_r2-a.adjusted_r2)*100,3)} điểm phần trăm. {mode?'Hai mô hình dùng hai mẫu khác nhau.':'Mức cải thiện trong mẫu còn nhỏ. Chưa đánh giá dự báo trên dữ liệu mới.'}</p>
      </section>
    </div>
    <section className="panel">
      <h2>Đối chiếu kết quả</h2>
      <div className="mt-4 hidden overflow-x-auto md:block" role="region" aria-label="Bảng so sánh mô hình" tabIndex={0}>
        <table className="w-full min-w-[540px] text-right text-sm">
          <thead className="bg-muted"><tr>{['Đại lượng','Mô hình chính',mode?'Bỏ dòng trùng':'Thêm người phụ thuộc','Chênh lệch'].map(h=>
            <th key={h} className="p-3 font-medium first:text-left">{h}</th>)}</tr></thead>
          <tbody>{rows.map(([label,x,y,d])=><tr className="border-b last:border-0" key={label}>
            <th className="p-3 text-left font-medium">{label}</th><td className="p-3">{number(x,d)}</td>
            <td className="p-3">{number(y,d)}</td><td className="p-3 font-semibold text-primary">{signed(y-x,d)}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <div className="mt-3 divide-y md:hidden">
        {rows.map(([label,x,y,d])=><div key={label} className="py-3 text-sm">
          <div className="flex flex-wrap justify-between gap-2 font-semibold">
            {label}<span className="text-primary">Δ {signed(y-x,d)}</span>
          </div>
          <div className="mt-2 flex justify-between gap-2 text-muted-foreground">Mô hình chính<span>{number(x,d)}</span></div>
          <div className="mt-1 flex flex-wrap justify-between gap-2">{mode?'Bỏ dòng trùng':'Thêm người phụ thuộc'}<span>{number(y,d)}</span></div>
        </div>)}
      </div>
      <p className="caption mt-3">Chênh lệch được tính trước khi làm tròn, lấy phương án đang chọn trừ mô hình chính.</p>
    </section>
  </AnalysisPage>
}

const views = {'kham-pha':Explore,'kiem-dinh':Testing,'hoi-quy':Regression,'do-nhay':Sensitivity}
export function Analysis({page,data}: Props & {page:Exclude<Page,'tong-quan'>}) {
  const View=views[page]
  return <View data={data}/>
}
