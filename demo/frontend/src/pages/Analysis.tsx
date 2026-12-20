import type { Page } from '@/components/layout/Shell'
import type { Summary } from '@/services/api'
import { money, number } from '@/lib/format'

export function Analysis({ page, data }: { page: Exclude<Page,'tong-quan'>; data: Summary }) {
  const [low, high] = data.confidence_interval
  const {smokers, non_smokers, main, extended, deduplicated} = data
  const difference = smokers.mean_charges - non_smokers.mean_charges
  const models = [main, extended, deduplicated]
  const content = {
    'kham-pha': {
      title: 'Phân bố chi phí theo nhóm',
      rows: [non_smokers, smokers].map((group,i) => [
        i ? 'Hút thuốc' : 'Không hút thuốc',
        ['Trung bình', money(group.mean_charges)],
        ['Trung vị', money(group.median_charges)],
        ['Độ lệch chuẩn mẫu', money(group.std_charges)],
      ] as const),
      note: 'Các đặc trưng được tính riêng cho từng nhóm trên toàn bộ mẫu mô phỏng.',
    },
    'kiem-dinh': {
      title: 'Kiểm định chênh lệch chi phí trung bình',
      rows: [['Kiểm định hai phía · α = 5%',
        ['Hiệu trung bình mẫu', money(difference)],
        ['Giá trị quan sát z₀', number(data.z,4)],
        ['Khoảng tin cậy 95%', number(low,2) + ' – ' + money(high)],
      ] as const],
      note: 'Nhóm hút thuốc trừ nhóm không hút thuốc. Theo xấp xỉ chuẩn cho hai mẫu lớn độc lập, ' +
        (low > 0 || high < 0 ? 'khoảng tin cậy không chứa 0 nên bác bỏ giả thuyết hai kỳ vọng bằng nhau.' : 'chưa đủ cơ sở bác bỏ giả thuyết hai kỳ vọng bằng nhau.'),
    },
    'hoi-quy': {
      title: 'Hồi quy tuyến tính bội',
      rows: [['Tuổi, BMI và tình trạng hút thuốc',
        ['Chênh lệch trực tiếp', money(difference)],
        ['Chênh lệch khi giữ nguyên tuổi và BMI', money(main.smoke)],
        ['R² hiệu chỉnh', number(main.adjusted_r2,4)],
      ] as const],
      note: 'Hệ số hút thuốc mô tả chênh lệch ước lượng giữa hai nhóm cùng tuổi và BMI.',
    },
    'do-nhay': {
      title: 'Độ nhạy của mô hình',
      rows: models.map((model,i) => [
        ['Mô hình chính', 'Thêm số người phụ thuộc', 'Loại dòng trùng'][i],
        ['Số hồ sơ', number(model.n)],
        ['Hệ số hút thuốc', money(model.smoke)],
        ['R² hiệu chỉnh', number(model.adjusted_r2,4)],
      ] as const),
      note: 'Hai phương án được so sánh riêng với mô hình chính. Khi bỏ dòng trùng, mô hình vẫn dùng ba biến ban đầu.',
    },
  }[page]
  return <>
    <h1>{content.title}</h1>
    <p className="caption mt-3">{content.note}</p>
    <div className="mt-7 grid gap-5">
      {content.rows.map(([label,...values]) => <section key={label} className="panel">
        <h2>{label}</h2>
        <dl className="mt-4 divide-y">
          {values.map(([key,value]) => <div key={key} className="flex flex-wrap justify-between gap-2 py-4">
            <dt>{key}</dt><dd className="font-semibold text-primary">{value}</dd>
          </div>)}
        </dl>
      </section>)}
    </div>
  </>
}
