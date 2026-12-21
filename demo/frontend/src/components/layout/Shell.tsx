import { useEffect, useState, type ReactNode } from 'react'
import { LayoutDashboard, ChartScatter, Sigma, ChartNoAxesCombined, GitCompareArrows, PanelLeft, Menu, Database, ChevronRight, Info, Maximize, Minimize, Moon, Sun, ChevronLeft } from 'lucide-react'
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
  const [dark,setDark]=useState(()=>localStorage.getItem('medical-cost:theme')==='dark')
  const position=pages.findIndex(([id])=>id===page)
  useEffect(()=>{
    document.documentElement.dataset.theme=dark?'dark':'light'
    localStorage.setItem('medical-cost:theme',dark?'dark':'light')
  },[dark])
  useEffect(()=>{
    if(!full)return
    const key=(e:KeyboardEvent)=>{
      if(e.defaultPrevented || document.querySelector('[role="dialog"]') || e.altKey || e.metaKey || e.ctrlKey)return
      if(e.key==='Escape'){setFull(false);return}
      if((e.target as HTMLElement).closest('input,select,textarea,[contenteditable]'))return
      const delta=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
      if(delta && pages[position+delta])location.hash=pages[position+delta][0]
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  },[full,position])
  async function present(){
    if(full){
      setFull(false)
      if(document.fullscreenElement)await document.exitFullscreen()
    }else{
      setFull(true)
      // Keep the enlarged layout when the browser blocks native fullscreen.
      if(document.fullscreenEnabled)await document.documentElement.requestFullscreen().catch(()=>{})
    }
  }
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
  const screen = full ? 'Thoát thuyết trình' : 'Thuyết trình'
  return <TooltipProvider delayDuration={200}>
    <div className={full?"presenting flex min-h-dvh":"flex min-h-dvh"}>
      {!full && <aside className={cn('sticky top-0 hidden h-dvh shrink-0 lg:block', compact ? 'w-20' : 'w-64')}>
        <Sidebar page={page} compact={compact}/>
      </aside>}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-2 border-b bg-card px-3 sm:gap-4 sm:px-6">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild><Button variant="ghost" size="icon" className={full?"":"lg:hidden"} aria-label="Mở điều hướng"><Menu/></Button></SheetTrigger>
            <SheetContent side="left" className="w-72 border-none bg-sidebar p-0 text-white">
              <SheetTitle className="sr-only">Điều hướng</SheetTitle>
              <SheetDescription className="sr-only">Chọn mục phân tích</SheetDescription>
              <Sidebar page={page} close={() => setOpen(false)}/>
            </SheetContent>
          </Sheet>
          <Button variant="ghost" size="icon" className={full?"hidden":"hidden lg:inline-flex"} title={toggle} aria-label={toggle}
            onClick={() => { localStorage.setItem('medical-cost:compact', compact ? '0':'1'); setCompact(!compact) }}><PanelLeft/></Button>
          <span className="hidden items-center gap-3 text-sm text-muted-foreground sm:flex">Phân tích <ChevronRight size={14}/></span>
          <span aria-live="polite" className="mr-auto truncate text-sm font-semibold">{title}</span>
          <Sheet>
            <SheetTrigger asChild><Button variant="ghost" className={full?"hidden md:flex":""} aria-label="Thông tin dữ liệu"><Database/><span className="hidden md:inline">Dữ liệu mẫu</span></Button></SheetTrigger>
            <SheetContent className="gap-4 p-6 pt-12">
              <SheetTitle>Thông tin dữ liệu</SheetTitle>
              <SheetDescription>Medical Cost Personal Datasets · insurance.csv</SheetDescription>
              <Separator/>
              <p>{total ? total.toLocaleString('vi-VN') + ' hồ sơ mô phỏng' : 'Chưa có số liệu'}. Chi phí được ghi bằng USD. Tệp nguồn không nêu thời gian tích lũy chi phí.</p>
              <p className="flex gap-2 text-sm text-muted-foreground"><Info className="shrink-0" size={18}/>Các so sánh mô tả mối liên hệ trong mẫu, chưa đủ để xác lập quan hệ nhân quả.</p>
            </SheetContent>
          </Sheet>
          {full && <div className="flex items-center">
            <Button variant="ghost" size="icon" aria-label="Trang trước" disabled={!position} onClick={()=>location.hash=pages[position-1][0]}><ChevronLeft/></Button>
            <span className="text-sm">{position+1}/{pages.length}</span>
            <Button variant="ghost" size="icon" aria-label="Trang tiếp" disabled={position===pages.length-1} onClick={()=>location.hash=pages[position+1][0]}><ChevronRight/></Button>
          </div>}
          <Button size="icon" variant="ghost" aria-label={dark?'Giao diện sáng':'Giao diện tối'} title={dark?'Giao diện sáng':'Giao diện tối'}
            onClick={()=>setDark(!dark)}>{dark?<Sun/>:<Moon/>}</Button>
          <Button size="icon" variant="ghost" title={screen} aria-label={screen}
            onClick={present}>{full ? <Minimize/> : <Maximize/>}</Button>
        </header>
        <main id={page} className="mx-auto max-w-7xl scroll-mt-16 p-4 py-7 sm:p-8 xl:p-11">{children(page)}</main>
      </div>
    </div>
  </TooltipProvider>
}
