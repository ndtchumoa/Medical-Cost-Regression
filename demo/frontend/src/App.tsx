import { useEffect, useState } from 'react'
import { Shell } from '@/components/layout/Shell'
import { Button } from '@/components/ui/button'
import { fetchOverview, type Summary } from '@/services/api'
import { Overview } from '@/pages/Overview'
import { Analysis } from '@/pages/Analysis'

export function App() {
  const [data, setData] = useState<Summary>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    fetchOverview(controller.signal)
      .then(setData)
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [attempt])

  return <Shell total={data?.total}>{page => {
    if (failed) return <div className="panel space-y-4" role="alert">
      <p>Chưa tải được dữ liệu. Hãy kiểm tra kết nối với FastAPI.</p>
      <Button onClick={() => { setFailed(false); setAttempt(attempt + 1) }}>Thử lại</Button>
    </div>
    if (!data) return <p role="status">Đang đọc dữ liệu…</p>
    return page === 'tong-quan' ? <Overview data={data}/> : <Analysis page={page} data={data}/>
  }}</Shell>
}
