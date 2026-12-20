import { useEffect, useState, type ReactNode } from 'react'
import { LayoutDashboard, ChartScatter, Sigma, ChartNoAxesCombined, GitCompareArrows, PanelLeft, Menu, Database, ChevronRight, Info, Maximize, Minimize } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

const pages = [
  ['tong-quan', 'Tổng quan', LayoutDashboard],
  ['kham-pha', 'Khám phá dữ liệu', ChartScatter],
  ['kiem-dinh', 'Kiểm định giả thuyết', Sigma],
  ['hoi-quy', 'Hồi quy tuyến tính bội', ChartNoAxesCombined],
  ['do-nhay', 'Phân tích độ nhạy', GitCompareArrows],
] as const

export type Page = typeof pages[number][0]
const current = () => pages.find(([key]) => location.hash === '#' + key) ?? pages[0]

function Sidebar({ page, compact = false, close }: { page: Page; compact?: boolean; close?: () => void }) {
  return <div className="flex h-full flex-col overflow-y-auto bg-sidebar px-3 text-sidebar-foreground">
    {!compact && <>
      <div className="flex h-16 shrink-0 items-center px-3 text-base font-semibold">Chi phí y tế cá nhân</div>
      <Separator className="bg-white/15"/>
    </>}
    <nav aria-label="Phân tích" className="mt-4 space-y-2">
      {pages.map(([key, title, Icon]) => {
        const link = <a href={'#'+key} onClick={close} aria-label={title}
          aria-current={page === key ? 'page' : undefined}
          className={cn('flex min-h-12 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors hover:bg-white/10',
            compact && 'justify-center', page === key ? 'bg-sidebar-accent text-white hover:bg-sidebar-accent' : 'text-slate-200')}>
          <Icon size={19} aria-hidden/>{!compact && title}
        </a>
        return <Tooltip key={key}><TooltipTrigger asChild>{link}</TooltipTrigger>
          {compact && <TooltipContent side="right">{title}</TooltipContent>}
        </Tooltip>
      })}
    </nav>
  </div>
}

export function Shell({ children, total }: { children: (page: Page) => ReactNode; total?: number }) {
  const [[page, title], setPage] = useState(current)
  const [compact, setCompact] = useState(() => localStorage.getItem('medical-cost:compact') === '1')
  const [open, setOpen] = useState(false)
  const [full, setFull] = useState(false)
  useEffect(() => {
    const navigate = () => { setPage(current()); setOpen(false); window.scrollTo(0, 0) }
    const resize = () => setFull(Boolean(document.fullscreenElement))
    window.addEventListener('hashchange', navigate)
    document.addEventListener('fullscreenchange', resize)
    return () => {
      window.removeEventListener('hashchange', navigate)
      document.removeEventListener('fullscreenchange', resize)
    }
  }, [])
  useEffect(() => { document.title = title + ' · Chi phí y tế cá nhân' }, [title])
  const toggle = compact ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'
  const screen = full ? 'Thoát toàn màn hình' : 'Toàn màn hình'
  return <TooltipProvider delayDuration={200}>
    <div className="flex min-h-dvh">
      <aside className={cn('sticky top-0 hidden h-dvh shrink-0 lg:block', compact ? 'w-20' : 'w-64')}>
        <Sidebar page={page} compact={compact}/>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-2 border-b bg-card px-3 sm:gap-4 sm:px-6">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild><Button variant="ghost" size="icon" className="lg:hidden" aria-label="Mở điều hướng"><Menu/></Button></SheetTrigger>
            <SheetContent side="left" className="w-72 border-none bg-sidebar p-0 text-white">
              <SheetTitle className="sr-only">Điều hướng</SheetTitle>
              <SheetDescription className="sr-only">Chọn mục phân tích</SheetDescription>
              <Sidebar page={page} close={() => setOpen(false)}/>
            </SheetContent>
          </Sheet>
          <Button variant="ghost" size="icon" className="hidden lg:inline-flex" title={toggle} aria-label={toggle}
            onClick={() => { localStorage.setItem('medical-cost:compact', compact ? '0':'1'); setCompact(!compact) }}><PanelLeft/></Button>
          <span className="hidden items-center gap-3 text-sm text-muted-foreground sm:flex">Phân tích <ChevronRight size={14}/></span>
          <span aria-live="polite" className="mr-auto truncate text-sm font-semibold">{title}</span>
          <Sheet>
            <SheetTrigger asChild><Button variant="ghost" aria-label="Thông tin dữ liệu"><Database/><span className="hidden md:inline">Dữ liệu mẫu</span></Button></SheetTrigger>
            <SheetContent className="gap-4 p-6 pt-12">
              <SheetTitle>Thông tin dữ liệu</SheetTitle>
              <SheetDescription>Medical Cost Personal Datasets · insurance.csv</SheetDescription>
              <Separator/>
              <p>{total ? total.toLocaleString('vi-VN') + ' hồ sơ mô phỏng' : 'Chưa có số liệu'}. Chi phí được ghi bằng USD. Tệp nguồn không nêu thời gian tích lũy chi phí.</p>
              <p className="flex gap-2 text-sm text-muted-foreground"><Info className="shrink-0" size={18}/>Các so sánh mô tả mối liên hệ trong mẫu, chưa đủ để xác lập quan hệ nhân quả.</p>
            </SheetContent>
          </Sheet>
          {document.fullscreenEnabled && <Button size="icon" variant="ghost" title={screen} aria-label={screen}
            onClick={() => full ? document.exitFullscreen() : document.documentElement.requestFullscreen()}>{full ? <Minimize/> : <Maximize/>}</Button>}
        </header>
        <main id={page} className="mx-auto max-w-7xl scroll-mt-16 p-4 py-7 sm:p-8 xl:p-11">{children(page)}</main>
      </div>
    </div>
  </TooltipProvider>
}
