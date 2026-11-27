import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { CircleCheckIcon, TriangleAlertIcon } from 'lucide-react'
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { compareRows, kindLabel, type CompareKind } from '@/lib/mock'

type Filter = 'all' | CompareKind
const kindMark: Record<CompareKind, string> = { diff: '△', missing: '✕', unverified: '?' }

// S-09 내용 대조 (F-013) — 비교 기준·검사 실패 정책은 Q-09 미정
// 시연용 상태: ?state=clean(차이 없음) / ?state=running(대조 중) / ?state=error(대조 실패)
export default function ComparePage() {
  const { id = 'p1' } = useParams()
  const [params] = useSearchParams()
  const state = params.get('state')
  const [filter, setFilter] = useState<Filter>('all')

  const rows = state === 'clean' ? [] : compareRows
  const shown = rows.filter((r) => filter === 'all' || r.kind === filter)
  const count = (k: CompareKind) => rows.filter((r) => r.kind === k).length
  const filters: { key: Filter; label: string; n: number }[] = [
    { key: 'all', label: '전체', n: rows.length },
    { key: 'diff', label: '달라진 내용', n: count('diff') },
    { key: 'missing', label: '누락', n: count('missing') },
    { key: 'unverified', label: '미확인', n: count('unverified') },
  ]

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-6">
      <Breadcrumb className="mb-2">
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink render={<Link to={`/projects/${id}`} />}>캔버스</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>내용 대조</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="mb-6 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">원고와 현재 디자인 대조</h1>
          <p className="text-muted-foreground">가져오기 시점의 원고를 기준으로 비교한 결과입니다. 코멘트는 검사하지 않습니다.</p>
        </div>
        <Button variant="outline">다시 대조하기</Button>
      </div>

      {state === 'running' && (
        <Card role="status" aria-live="polite"><CardContent><p className="font-bold">비교하는 중…</p></CardContent></Card>
      )}

      {state === 'error' && (
        <Alert variant="destructive" role="alert">
          <TriangleAlertIcon aria-hidden="true" />
          <AlertTitle>대조를 완료하지 못했습니다.</AlertTitle>
          <AlertDescription>‘차이 없음’으로 처리하지 않습니다. <Button variant="outline" className="ml-2">다시 시도</Button></AlertDescription>
        </Alert>
      )}

      {state === 'clean' && (
        <Alert role="status">
          <CircleCheckIcon aria-hidden="true" />
          <AlertTitle>가져온 원고와 같습니다.</AlertTitle>
          <AlertDescription>차이·누락·미확인 항목이 없습니다. 다운로드 시 추가 확인을 생략합니다.</AlertDescription>
        </Alert>
      )}

      {state !== 'running' && state !== 'error' && state !== 'clean' && (
        <>
          <h2 className="sr-only">요약</h2>
          <ul className="mb-6 grid grid-cols-3 gap-3" role="status">
            {([['달라진 내용', 'diff'], ['누락', 'missing'], ['미확인 (비교 불가)', 'unverified']] as const).map(([l, k]) => (
              <li key={k}>
                <Card><CardContent>
                  <p className="text-sm text-muted-foreground">{l}</p>
                  <p className="text-2xl font-bold">{count(k)}건</p>
                </CardContent></Card>
              </li>
            ))}
          </ul>

          <div className="mb-3 flex gap-2" role="group" aria-label="분류 필터">
            {filters.map((f) => (
              <Button key={f.key} variant={filter === f.key ? 'default' : 'outline'} aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>
                {f.label} {f.n}
              </Button>
            ))}
          </div>

          <Card className="p-0">
            <Table>
              <TableCaption className="sr-only">대조 결과 목록</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>분류</TableHead><TableHead>내용</TableHead><TableHead>기준 원고 위치</TableHead><TableHead>현재 위치</TableHead>
                  <TableHead><span className="sr-only">동작</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shown.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell><Badge variant={r.kind === 'missing' ? 'default' : 'outline'}>{kindMark[r.kind]} {kindLabel[r.kind]}</Badge></TableCell>
                    <TableCell>{r.text}</TableCell><TableCell>{r.base}</TableCell><TableCell>{r.now}</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" render={<Link to={`/projects/${id}`} />} nativeButton={false}>
                        캔버스에서 보기<span className="sr-only">: {r.text}</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          <p className="mt-2 text-sm text-muted-foreground">표를 같은 값·항목으로 차트로 바꾼 경우는 누락으로 표시하지 않습니다.</p>
        </>
      )}

      <div className="mt-6 flex justify-between">
        <Button variant="outline" size="lg" render={<Link to={`/projects/${id}`} />} nativeButton={false}>캔버스로 돌아가기</Button>
        <Button size="lg" render={<Link to={`/projects/${id}/payment`} />} nativeButton={false} disabled={state === 'error'}>PDF 다운로드</Button>
      </div>
    </div>
  )
}
