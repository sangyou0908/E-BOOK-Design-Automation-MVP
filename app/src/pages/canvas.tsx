import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeftIcon, ChartColumnIcon, CheckIcon, ImageIcon, MessageSquarePlusIcon, MousePointer2Icon,
  PlusIcon, TableIcon, TypeIcon, Redo2Icon, Undo2Icon, TriangleAlertIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { DownloadConfirmDialog } from '@/components/app/download-confirm-dialog'
import { LabeledSelect } from '@/components/app/labeled-select'
import { PagePreview, TextLines } from '@/components/app/page-preview'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Toggle } from '@/components/ui/toggle'
import { chartRows, compareRows } from '@/lib/mock'

type Save = 'saved' | 'dirty' | 'saving' | 'failed'
const pages = [
  { n: 1, label: '표지' }, { n: 2, label: '목차' }, { n: 3, label: '' }, { n: 4, label: '핀 2' },
]
const tools = [
  { id: 'select', label: '선택', icon: MousePointer2Icon }, { id: 'text', label: '텍스트', icon: TypeIcon },
  { id: 'table', label: '표', icon: TableIcon }, { id: 'image', label: '이미지', icon: ImageIcon },
  { id: 'chart', label: '차트', icon: ChartColumnIcon },
]

// S-08 캔버스 (+ S-08a 차트 패널, S-08b 코멘트 패널) — 작업 허브
// 도형·레이어·그룹 등 고급 편집은 MVP 범위 밖. 페이지 추가·삭제 범위 Q-06, 차트 유형 Q-07, 저장 방식 Q-08, 페이지 규격 Q-11 미정.
export default function CanvasPage() {
  const { id = 'p1' } = useParams()
  const [page, setPage] = useState(1)
  const [tool, setTool] = useState('select')
  const [save, setSave] = useState<Save>('saved')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pinMode, setPinMode] = useState(false)
  const [text, setText] = useState('원고의 문구가 그대로 들어갑니다')
  const [rows, setRows] = useState(chartRows)
  const [comments, setComments] = useState([
    { id: 1, where: '1페이지 · 제목', body: '제목을 조금 줄여주세요.', image: false },
    { id: 2, where: '1페이지 · 차트', body: '참고 이미지처럼 배치', image: true },
  ])
  const [draft, setDraft] = useState('')
  const [draftFile, setDraftFile] = useState<File | null>(null)

  const dirty = () => setSave('dirty')
  const doSave = () => {
    setSave('saving')
    setTimeout(() => setSave('saved'), 600)
  }
  const saveLabel = { saved: '✓ 저장됨', dirty: '● 저장되지 않은 변경', saving: '저장 중…', failed: '⚠ 저장 실패' }[save]

  const canComment = draft.trim() !== '' || draftFile !== null // P-06: 텍스트 또는 이미지 필요
  const addComment = () => {
    setComments((c) => [...c, { id: Date.now(), where: `${page}페이지 · 선택 위치`, body: draft.trim(), image: !!draftFile }])
    setDraft(''); setDraftFile(null); setPinMode(false)
    toast.success('코멘트를 저장했습니다. (대조·PDF에서는 제외됩니다)')
    dirty()
  }
  const badValue = (v: string) => v.trim() === '' || Number.isNaN(Number(v))

  return (
    <div className="min-w-[1280px]">
      {/* 작업 툴바 */}
      <div className="sticky top-14 z-30 flex items-center gap-2 border-b bg-background px-6 py-2">
        <Button variant="ghost" render={<Link to="/" />} nativeButton={false} aria-label="프로젝트 목록으로 돌아가기">
          <ArrowLeftIcon data-icon="inline-start" aria-hidden="true" /> 목록
        </Button>
        <h1 className="flex min-w-0 flex-1 items-center gap-2 text-lg font-bold">
          <span className="truncate">2026 SaaS 가이드북</span> <Badge variant="outline">가이드북</Badge>
        </h1>
        <Badge variant={save === 'failed' ? 'destructive' : 'outline'} role="status" aria-live="polite" className="h-7 px-3 text-sm">{saveLabel}</Badge>
        {save === 'dirty' && <Button variant="outline" onClick={doSave}>저장</Button>}
        {save === 'failed' && <Button variant="outline" onClick={doSave}>다시 저장</Button>}
        <Button variant="outline" render={<Link to={`/projects/${id}/compare`} />} nativeButton={false}>내용 대조</Button>
        <Button variant="outline" render={<Link to={`/projects/${id}/service`} />} nativeButton={false}>디자이너 서비스</Button>
        <Button onClick={() => setConfirmOpen(true)}>PDF 다운로드</Button>
      </div>

      <div className="grid min-h-[calc(100dvh-112px)] grid-cols-[208px_minmax(0,1fr)_360px]">
        {/* 페이지 목록 */}
        <nav aria-label="페이지 목록" className="border-r bg-card p-3">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-bold">페이지 (30)</h2>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline" size="icon" aria-label="페이지 추가" />}>
                <PlusIcon aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>빈 페이지 추가</DropdownMenuItem>
                <DropdownMenuItem>현재 페이지 복제</DropdownMenuItem>
                <DropdownMenuItem variant="destructive">현재 페이지 삭제</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <ScrollArea className="h-[calc(100dvh-200px)]">
            <ol className="grid gap-2 pr-3">
              {pages.map((p) => (
                <li key={p.n}>
                  <button
                    type="button" onClick={() => setPage(p.n)} aria-current={page === p.n ? 'page' : undefined}
                    className={`w-full rounded-lg border p-2 text-left text-sm transition-colors hover:bg-muted ${page === p.n ? 'border-primary ring-2 ring-primary' : ''}`}
                  >
                    <PagePreview label={String(p.n)} className="mb-1 h-16" />
                    {p.n}{p.label === '표지' || p.label === '목차' ? ` · ${p.label}` : ''}{' '}
                    {p.label.startsWith('핀') && <Badge variant="outline">{p.label}</Badge>}
                  </button>
                </li>
              ))}
            </ol>
            <p className="mt-2 pr-3 text-xs text-muted-foreground">…이하 생략. 복제·삭제·이동은 ⋯ 메뉴(Q-06).</p>
          </ScrollArea>
        </nav>

        {/* 편집 영역 */}
        <section aria-labelledby="h-canvas" className="min-w-0 bg-muted p-6">
          <h2 id="h-canvas" className="sr-only">편집 영역 · {page}페이지</h2>
          <div className="mx-auto mb-3 flex max-w-[760px] items-center gap-2" role="toolbar" aria-label="요소 도구">
            {tools.map((t) => (
              <Toggle key={t.id} variant="outline" pressed={tool === t.id} onPressedChange={() => setTool(t.id)} aria-label={t.label} className="h-9 gap-1.5 bg-background px-3">
                <t.icon aria-hidden="true" /> {t.label}
              </Toggle>
            ))}
            <Toggle variant="outline" pressed={pinMode} onPressedChange={setPinMode} className="h-9 gap-1.5 bg-background px-3">
              <MessageSquarePlusIcon aria-hidden="true" /> 코멘트 추가
            </Toggle>
            <span className="ml-auto flex gap-1">
              <Button variant="outline" size="icon-lg" aria-label="실행 취소"><Undo2Icon aria-hidden="true" /></Button>
              <Button variant="outline" size="icon-lg" aria-label="다시 실행"><Redo2Icon aria-hidden="true" /></Button>
            </span>
          </div>

          <div
            className="relative mx-auto aspect-[4/3] w-full max-w-[760px] rounded-sm border bg-card shadow-sm"
            tabIndex={0}
            aria-label={`${page}페이지 캔버스. 요소는 Tab으로 이동, 화살표 키로 1px 이동, Shift+화살표로 10px 이동`}
          >
            <div className="absolute left-[6%] top-[8%] w-[50%] rounded-sm border-2 border-dashed border-primary p-2" aria-label="선택된 요소: 제목 텍스트">
              <div className="grid gap-2" aria-hidden="true"><span className="h-4 w-[90%] rounded bg-foreground/70" /><span className="h-4 w-[60%] rounded bg-foreground/70" /></div>
            </div>
            <div className="absolute left-[6%] top-[34%] w-[50%] p-2"><TextLines rows={4} /></div>
            <PagePreview label="차트" className="absolute right-[6%] top-[8%] h-[40%] w-[32%]" />
            <PagePreview label="이미지 / 표" className="absolute bottom-[8%] left-[6%] h-[28%] w-[88%]" />
            <button type="button" aria-label="코멘트 1번, 제목 위치" className="absolute left-[58%] top-[10%] grid size-7 place-items-center rounded-full bg-chart-1 text-xs font-bold text-primary-foreground">1</button>
            <button type="button" aria-label="코멘트 2번, 차트 아래" className="absolute right-[8%] top-[52%] grid size-7 place-items-center rounded-full bg-chart-1 text-xs font-bold text-primary-foreground">2</button>
          </div>
          <p className="mx-auto mt-2 max-w-[760px] text-sm text-muted-foreground">
            페이지 규격은 확정 후 반영합니다(Q-11). 핀(1,2)은 편집용 표시이며 PDF에는 출력되지 않습니다.
          </p>
          {save === 'failed' && (
            <Alert variant="destructive" className="mx-auto mt-3 max-w-[760px]" role="alert">
              <TriangleAlertIcon aria-hidden="true" />
              <AlertDescription>저장하지 못했습니다. 변경 내용은 이 화면에 남아 있습니다.</AlertDescription>
            </Alert>
          )}
        </section>

        {/* 편집 패널 */}
        <aside aria-label="편집 패널" className="min-w-0 border-l bg-card">
          <Tabs defaultValue="prop" className="gap-0">
            <TabsList className="m-3 grid w-[calc(100%-1.5rem)] grid-cols-4">
              <TabsTrigger value="prop">속성</TabsTrigger>
              <TabsTrigger value="chart">차트</TabsTrigger>
              <TabsTrigger value="cmt">코멘트 <Badge variant="secondary">{comments.length}</Badge></TabsTrigger>
              <TabsTrigger value="cmp">대조</TabsTrigger>
            </TabsList>

            <TabsContent value="prop" className="grid gap-4 p-4 pt-1">
              <h3 className="font-bold">제목 텍스트</h3>
              <div className="grid gap-1.5">
                <Label htmlFor="txt">내용</Label>
                <Textarea id="txt" value={text} onChange={(e) => { setText(e.target.value); dirty() }} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <LabeledSelect id="fs" label="크기" defaultValue="32" options={[{ value: '32', label: '32' }, { value: '24', label: '24' }]} />
                <LabeledSelect id="fw" label="굵기" defaultValue="bold" options={[{ value: 'bold', label: 'Bold' }, { value: 'reg', label: 'Regular' }]} />
              </div>
              <fieldset className="grid gap-2">
                <legend className="mb-1 text-sm font-medium">위치·크기 (숫자 입력)</legend>
                <div className="grid grid-cols-4 gap-2">
                  {[['px', 'X', '48'], ['py', 'Y', '64'], ['pw', '너비', '380'], ['ph', '높이', '90']].map(([i, l, v]) => (
                    <div key={i} className="grid gap-1"><Label htmlFor={i}>{l}</Label><Input id={i} inputMode="numeric" defaultValue={v} onChange={dirty} /></div>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">끌어서 이동·크기 조절하는 대신 숫자 입력이나 화살표 키를 쓸 수 있습니다.</p>
              </fieldset>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline">앞으로</Button><Button variant="outline">뒤로</Button>
                <Button variant="destructive">요소 삭제</Button>
              </div>
            </TabsContent>

            <TabsContent value="chart" className="grid gap-4 p-4 pt-1">
              <h3 className="font-bold">차트 만들기·수정</h3>
              <LabeledSelect id="src" label="데이터 출처" defaultValue="table" options={[{ value: 'table', label: '원고의 표 선택 (p.5 표 1)' }, { value: 'manual', label: '직접 입력' }]} />
              <LabeledSelect id="ctype" label="차트 유형 (지원 유형 Q-07)" defaultValue="bar" options={[{ value: 'bar', label: '막대' }, { value: 'line', label: '선' }, { value: 'pie', label: '원형' }]} />
              <Table>
                <TableHeader><TableRow><TableHead>항목</TableHead><TableHead>값</TableHead></TableRow></TableHeader>
                <TableBody>
                  {rows.map((r, i) => (
                    <TableRow key={i}>
                      <TableCell><Input aria-label={`항목 ${i + 1} 이름`} value={r.name} onChange={(e) => { setRows(rows.map((x, j) => j === i ? { ...x, name: e.target.value } : x)); dirty() }} /></TableCell>
                      <TableCell>
                        <Input aria-label={`항목 ${i + 1} 값`} inputMode="decimal" value={r.value} aria-invalid={badValue(r.value)}
                          onChange={(e) => { setRows(rows.map((x, j) => j === i ? { ...x, value: e.target.value } : x)); dirty() }} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {rows.some((r) => badValue(r.value)) && <p className="text-sm font-medium text-destructive" role="alert">⚠ 값은 숫자로 입력해 주세요.</p>}
              <div className="grid grid-cols-2 gap-3">
                <LabeledSelect id="cc" label="색상" defaultValue="main" options={[{ value: 'main', label: '브랜드 메인' }, { value: 'sub', label: '브랜드 서브' }]} />
                <LabeledSelect id="cl" label="레이블" defaultValue="value" options={[{ value: 'value', label: '값 표시' }, { value: 'none', label: '없음' }]} />
              </div>
              <Card size="sm"><CardContent>
                <PagePreview label="차트 미리보기" className="h-28" />
                <p className="mt-2 text-sm text-muted-foreground">색만으로 구분하지 않도록 범례·값 레이블을 함께 표시합니다. 원본 값·항목은 보존됩니다.</p>
              </CardContent></Card>
              <Button disabled={rows.some((r) => badValue(r.value))} onClick={() => { toast.success('차트를 갱신했습니다.'); dirty() }}>차트 생성 / 갱신</Button>
            </TabsContent>

            <TabsContent value="cmt" className="grid gap-4 p-4 pt-1">
              <h3 className="font-bold">위치 기반 코멘트</h3>
              <Badge variant="outline" className="w-fit">내용 대조·PDF에서 제외됩니다</Badge>
              <Button variant="outline" aria-pressed={pinMode} onClick={() => setPinMode((v) => !v)}>
                <MessageSquarePlusIcon data-icon="inline-start" aria-hidden="true" /> 코멘트 추가 (위치 지정)
              </Button>
              <p className="text-sm text-muted-foreground">캔버스를 클릭하거나, 요소를 선택하고 Enter 키로 위치를 지정할 수 있습니다.</p>
              <form className="grid gap-3 rounded-lg border p-3" aria-label="새 코멘트" onSubmit={(e) => { e.preventDefault(); if (canComment) addComment() }}>
                <div className="grid gap-1.5">
                  <Label htmlFor="ct">내용</Label>
                  <Textarea id="ct" value={draft} onChange={(e) => setDraft(e.target.value)} aria-describedby="ct-h" />
                  <p id="ct-h" className="text-sm text-muted-foreground">텍스트 또는 이미지 중 하나 이상이 필요합니다.</p>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="ci">이미지 첨부</Label>
                  <Input id="ci" type="file" accept="image/*" onChange={(e) => setDraftFile(e.target.files?.[0] ?? null)} />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" disabled={!canComment}><CheckIcon data-icon="inline-start" aria-hidden="true" /> 저장</Button>
                  <Button type="button" variant="outline" onClick={() => { setDraft(''); setDraftFile(null) }}>취소</Button>
                </div>
              </form>
              <ul className="grid gap-3">
                {comments.map((c) => (
                  <li key={c.id}>
                    <Card size="sm"><CardContent className="grid gap-1.5">
                      <p className="flex items-center gap-2 font-bold"><Badge>{c.id > 100 ? '새' : c.id}</Badge>{c.where}</p>
                      {c.image && <PagePreview label="첨부 이미지" className="h-16" />}
                      {c.body && <p className="text-sm">{c.body}</p>}
                    </CardContent></Card>
                  </li>
                ))}
              </ul>
            </TabsContent>

            <TabsContent value="cmp" className="grid gap-4 p-4 pt-1">
              <h3 className="font-bold">원고 대조 요약</h3>
              <ul className="grid gap-2">
                {([['달라진 내용', 'diff'], ['누락', 'missing'], ['미확인', 'unverified']] as const).map(([l, k]) => (
                  <li key={k}><Card size="sm"><CardContent className="flex justify-between"><span>{l}</span><strong>{compareRows.filter((r) => r.kind === k).length}건</strong></CardContent></Card></li>
                ))}
              </ul>
              <Button variant="outline" render={<Link to={`/projects/${id}/compare`} />} nativeButton={false}>자세히 보기</Button>
            </TabsContent>
          </Tabs>
        </aside>
      </div>

      <DownloadConfirmDialog open={confirmOpen} onOpenChange={setConfirmOpen} projectId={id} />
    </div>
  )
}
