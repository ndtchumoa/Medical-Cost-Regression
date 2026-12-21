import { Export, Formula } from '@/components/ResultTools'
import { useState } from 'react'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Waterfall } from '@/components/Waterfall'
import { CostDistribution } from '@/components/CostDistribution'
import { money, number } from '@/lib/format'
import type { Summary } from '@/services/api'

function GroupComparison({ data }: { data: Summary }) {
  const [median, setMedian] = useState(false)
  const metric = median ? 'median_charges' : 'mean_charges'
  const groups = [data.non_smokers, data.smokers]
  const maximum = Math.ceil(Math.max(...groups.flatMap(g => [g.mean_charges,g.median_charges])) / 10000) * 10000
  return <section className="panel flex flex-col">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2>Chi phí theo nhóm</h2>
      <div className="flex rounded-lg bg-muted p-1" role="group" aria-label="Thống kê chi phí">
        {['Trung bình', 'Trung vị'].map((name,i) =>
          <Button key={name} variant="ghost" size="sm" aria-pressed={median === Boolean(i)}
            className="aria-pressed:bg-card aria-pressed:shadow-sm" onClick={() => setMedian(Boolean(i))}>{name}</Button>)}
      </div>
    </div>
    <div className="my-auto space-y-6 py-5">
      {groups.map((group,i) => <div key={i}>
        <div className="mb-2 flex flex-wrap justify-between gap-1 text-sm">
          <span>{i ? 'Hút thuốc' : 'Không hút thuốc'}</span><strong>{money(group[metric])}</strong>
        </div>
        <div className="h-6 overflow-hidden rounded-md bg-muted">
          <div className={'h-full rounded-md motion-safe:transition-[width] ' + (i ? 'bg-smoker' : 'bg-primary')} style={{width: group[metric] / maximum * 100 + '%'}}/>
        </div>
        <p className="caption mt-1">{number(group.count)} hồ sơ · {number(group.count/data.total*100,2)}% mẫu</p>
      </div>)}
    </div>
    <div className="border-t pt-4" aria-live="polite">
      <p className="caption">Chênh lệch {median ? 'trung vị' : 'trung bình'} trước hiệu chỉnh</p>
      <strong className="text-2xl font-semibold text-primary sm:text-3xl">{money(data.smokers[metric]-data.non_smokers[metric])}</strong>
    </div>
    <Export name="chi-phi-nhom" rows={[['hut_thuoc','so_ho_so',metric],...groups.map((g,i)=>[i,g.count,g[metric]])]}/>
  </section>
}

export function Overview({ data }: { data: Summary }) {
  const [low, high] = data.confidence_interval
  const delta = data.smokers.mean_charges - data.non_smokers.mean_charges
  const change = data.main.smoke - delta
  const metrics = [
    ['Số hồ sơ', number(data.total), ''],
    ['Chi phí trung bình', number(data.mean_charges,2), 'USD'],
    ['BMI trung bình', number(data.mean_bmi,2), 'kg/m²'],
    ['Tỷ lệ hút thuốc', number(data.smokers.count/data.total*100,2), '%'],
  ]
  const results = [
    ['kiem-dinh', 'Chênh lệch trung bình có ý nghĩa thống kê không?',
      (low > 0 || high < 0 ? 'Có.' : 'Chưa đủ bằng chứng.') + ' Khoảng tin cậy 95% cho hiệu hai kỳ vọng là từ ' + number(low,2) + ' đến ' + money(high) + '.'],
    ['hoi-quy', 'Khi so sánh cùng tuổi và BMI, chênh lệch thay đổi thế nào?',
      'Chênh lệch ước lượng là ' + money(data.main.smoke) + ', ' + (change >= 0 ? 'cao' : 'thấp') + ' hơn mức trực tiếp ' + money(Math.abs(change)) + '. Mô hình ba biến giải thích ' + number(data.main.r2*100,2) + '% biến thiên chi phí trong mẫu.'],
    ['do-nhay', 'Thêm số người phụ thuộc có cải thiện độ phù hợp?',
      'R² hiệu chỉnh của mô hình chính là ' + number(data.main.adjusted_r2,4) + '. Khi thêm số người phụ thuộc, chỉ số này đạt ' + number(data.extended.adjusted_r2,4) + '.'],
  ]
  return <>
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1>Chi phí y tế cá nhân</h1>
        <p className="caption mt-2">Hồi quy tuyến tính bội theo tuổi, BMI và tình trạng hút thuốc trên dữ liệu mô phỏng.</p>
      </div>
      <Button asChild><a href="#kham-pha">Khám phá dữ liệu <ArrowRight/></a></Button>
    </div>
    <dl className="panel mt-6 grid grid-cols-1 gap-y-5 min-[23rem]:grid-cols-2 xl:grid-cols-4 xl:divide-x">
      {metrics.map(([label,value,unit]) => <div key={label} className="xl:px-6 xl:first:pl-0 xl:last:pr-0">
        <dt className="caption">{label==='Chi phí trung bình'?<Formula id="mean" label={String(label)}/>:label}</dt>
        <dd className="mt-1 text-xl font-semibold sm:text-2xl">{value} <span className="text-sm font-medium text-muted-foreground">{unit}</span></dd>
      </div>)}
    </dl>
    <div className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_1fr]">
      <CostDistribution bins={data.distribution}/>
      <GroupComparison data={data}/>
    </div>
    <p className="caption mt-3"><Formula id="median"/> toàn mẫu là {money(data.median_charges)}. Các khoản chi lớn kéo trung bình lên cao hơn trung vị {money(data.mean_charges-data.median_charges)}.</p>
    <Waterfall data={data}/>
    <section className="panel mt-5">
      <h2>Kết quả nghiên cứu</h2>
      <div className="mt-2 divide-y">
        {results.map(([route,title,body]) => <a key={route} href={'#'+route} className="group flex items-center justify-between gap-3 py-4 last:pb-0">
          <div><h3 className="font-medium group-hover:text-primary">{title}</h3><p className="caption mt-1">{body}</p></div>
          <ChevronRight aria-hidden className="shrink-0 text-primary"/>
        </a>)}
      </div>
    </section>
    <p className="caption mt-4">Nguồn dữ liệu · Medical Cost Personal Datasets (insurance.csv). Các mối liên hệ trong mẫu chưa đủ để kết luận quan hệ nhân quả.</p>
  </>
}
