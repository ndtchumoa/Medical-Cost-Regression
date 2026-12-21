import { useState } from 'react'
import { FileDown, ImageDown, BookOpen } from 'lucide-react'
import { Button } from './ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from './ui/sheet'

type Rows=(string|number)[][]
function download(name:string, blob:Blob) {
  const a=document.createElement('a')
  a.download=name
  a.href=URL.createObjectURL(blob)
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}

export function Export({name,rows}:{name:string;rows:Rows}) {
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState(false)
  function csv(){
    const content=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
    download(name+'.csv',new Blob(['\uFEFF',content],{type:'text/csv;charset=utf-8'}))
  }
  async function png(section:HTMLElement){
    setBusy(true)
    setError(false)
    try{
      const {toBlob}=await import('html-to-image')
      await document.fonts.ready
      const blob=await toBlob(section,{
        pixelRatio:2,preferredFontFormat:'woff2',
        backgroundColor:getComputedStyle(section).backgroundColor,
        filter:node=>!(node instanceof Element && node.hasAttribute('data-no-export')),
      })
      if(!blob)throw new Error()
      download(name+'.png',blob)
    }catch{
      setError(true)
    }finally{setBusy(false)}
  }
  return <div data-no-export="" className="mt-3 flex flex-wrap items-center justify-end gap-1 text-primary">
    {error&&<span role="alert" className="text-sm">Không tạo được ảnh. Vui lòng thử lại.</span>}
    <Button variant="ghost" size="sm" aria-label={'Xuất PNG '+name} disabled={busy}
      onClick={e=>png(e.currentTarget.closest('section')!)}><ImageDown/>{busy?'Đang tạo…':'PNG'}</Button>
    <Button variant="ghost" size="sm" aria-label={'Xuất CSV '+name} onClick={csv}><FileDown/>CSV</Button>
  </div>
}

const formulas={
  mean:['Trung bình mẫu','x̄ = Σ xᵢ / n','Cộng chi phí của các hồ sơ rồi chia cho số hồ sơ. Những khoản chi lớn có thể kéo trung bình lên cao hơn trung vị.'],
  median:['Trung vị','Q₂ = phân vị 50%','Sắp xếp chi phí từ thấp đến cao. Với số quan sát chẵn, lấy trung bình hai giá trị ở giữa.'],
  iqr:['Ngưỡng trên của biểu đồ hộp','Q₃ + 1,5 × (Q₃ − Q₁)','Q₁ và Q₃ là phân vị 25% và 75%. Vượt ngưỡng là dấu hiệu cần xem xét, chưa đủ để loại hồ sơ.'],
  z:['Kiểm định hai kỳ vọng','z₀ = (x̄₁ − x̄₂) / SE','Giả thuyết không đặt chênh lệch bằng 0. Nhóm 1 hút thuốc, nhóm 2 không hút thuốc. Với hai mẫu độc lập đủ lớn, so sánh |z₀| với phân vị chuẩn zα/₂.'],
  se:['Sai số chuẩn','SE = √(s₁²/n₁ + s₂²/n₂)','Mỗi nhóm có phương sai mẫu s² và cỡ mẫu n riêng. Sai số chuẩn đo độ biến động của hiệu trung bình khi lấy mẫu lặp lại.'],
  ci:['Khoảng tin cậy','(x̄₁ − x̄₂) ± zα/₂ × SE','Ở mức tin cậy 95%, zα/₂ xấp xỉ 1,96. Khoảng này ước lượng hiệu hai kỳ vọng chi phí, không dự báo cho hai cá nhân.'],
  r2:['Hệ số xác định','R² = 1 − SSE / SST','SSE là tổng bình phương phần dư, SST là tổng bình phương độ lệch của chi phí so với trung bình. R² mô tả phần biến thiên được giải thích trong mẫu.'],
  adj:['R² hiệu chỉnh','1 − (1 − R²) × (n − 1) / (n − k − 1)','n là số hồ sơ, k là số biến giải thích. Chỉ số này tính đến số biến khi so sánh các mô hình trên cùng mẫu.'],
  residual:['Phần dư','eᵢ = yᵢ − ŷᵢ','Phần dư dương khi chi phí thực tế cao hơn ước lượng. Nhóm đánh dấu |eᵢ| > 2s, với s = √(SSE / (n − k − 1)).'],
  change:['Thay đổi hệ số','100 × (β̂ mới − β̂ chính) / |β̂ chính|','Dấu cho biết chiều thay đổi so với mô hình ba biến. Chỉ tính tỷ lệ khi hệ số gốc khác 0.'],
}
export function Formula({id,label}:{id:keyof typeof formulas;label?:string}){
  const [title,expression,note]=formulas[id]
  return <Sheet>
    <SheetTrigger asChild><button className="inline-flex items-center gap-1 text-left underline decoration-dotted underline-offset-4 hover:text-primary"
      aria-label={'Công thức '+title}>{label??title}<BookOpen data-no-export="" size={14}/></button></SheetTrigger>
    <SheetContent className="overflow-y-auto p-6 pt-14">
      <SheetTitle>{title}</SheetTitle>
      <p className="rounded-xl bg-secondary p-4 text-lg font-semibold text-primary">{expression}</p>
      <SheetDescription className="leading-6">{note}</SheetDescription>
    </SheetContent>
  </Sheet>
}
