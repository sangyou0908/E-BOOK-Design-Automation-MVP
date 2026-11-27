import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FlowSteps } from '@/components/app/flow-steps'
import { PagePreview } from '@/components/app/page-preview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { importIssues } from '@/lib/mock'

// S-06 가져오기 결과 확인 [제안] — 부분 실패 후 진행 허용 여부는 Q-03, 페이지 구분 불명확 시 생성 보류(P-02)
export default function ImportResultPage() {
  const navigate = useNavigate()
  const hasIssues = importIssues.length > 0
  const [ack, setAck] = useState(false)
  const canGo = !hasIssues || ack

  return (
    <div className="mx-auto max-w-[1100px] px-6 py-6">
      <FlowSteps current={3} />
      <h1 className="mb-1 text-2xl font-bold">가져오기 결과</h1>
      <p className="mb-6" role="status">
        <strong>30페이지</strong>를 원고 순서 그대로 불러왔습니다. <strong>가져오지 못한 항목 {importIssues.length}건</strong>이 있습니다.
      </p>

      <div className="grid grid-cols-[1fr_360px] gap-6">
        <div className="grid content-start gap-6">
          <section aria-labelledby="h-issues">
            <h2 id="h-issues" className="mb-2 text-lg font-bold">가져오지 못한 항목</h2>
            <Card className="p-0">
              <Table>
                <TableCaption className="sr-only">가져오지 못한 항목의 위치와 사유</TableCaption>
                <TableHeader>
                  <TableRow><TableHead>위치</TableHead><TableHead>항목</TableHead><TableHead>사유</TableHead><TableHead>영향</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {importIssues.map((i) => (
                    <TableRow key={i.where}>
                      <TableCell className="font-medium">{i.where}</TableCell><TableCell>{i.item}</TableCell>
                      <TableCell>{i.reason}</TableCell><TableCell>{i.effect}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
            <p className="mt-2 text-sm text-muted-foreground">이 항목들은 정상으로 처리되지 않으며, 이후 내용 대조에서 ‘미확인’으로 안내됩니다.</p>
          </section>

          <section aria-labelledby="h-pages">
            <h2 id="h-pages" className="mb-2 text-lg font-bold">페이지 대응 (원고 → 캔버스 1:1)</h2>
            <ul className="grid grid-cols-5 gap-3">
              {[['1', '표지'], ['2', '목차'], ['3', ''], ['7', '항목 1'], ['18', '항목 1']].map(([n, note]) => (
                <li key={n}>
                  <Card size="sm">
                    <CardContent className="grid gap-1">
                      <PagePreview label={n} className="h-20" />
                      <p className="text-sm">{n}{note === '표지' || note === '목차' ? ` · ${note}` : ''} {note.startsWith('항목') && <Badge variant="outline">{note}</Badge>}</p>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-muted-foreground">…나머지 페이지 생략. 목록이 길면 가상화/더보기로 처리합니다.</p>
          </section>
        </div>

        <aside aria-labelledby="h-next" className="sticky top-20 self-start">
          <Card>
            <CardHeader>
              <CardTitle><h2 id="h-next">다음 단계</h2></CardTitle>
              <CardDescription>표지와 내지 1~2페이지만 먼저 샘플 시안으로 디자인합니다. 나머지 페이지는 승인 후 적용됩니다.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {hasIssues && (
                <div className="flex items-start gap-3">
                  <Checkbox id="ack" checked={ack} onCheckedChange={(v) => setAck(!!v)} className="mt-0.5" />
                  <Label htmlFor="ack" className="font-normal leading-snug">
                    가져오지 못한 항목이 있음을 확인했고, 이대로 진행합니다. <Badge variant="outline">Q-03 확정 시</Badge>
                  </Label>
                </div>
              )}
              <Button size="lg" disabled={!canGo} onClick={() => navigate('/new/sample')}>샘플 시안 만들기</Button>
              <Button variant="outline" size="lg" render={<Link to="/new/import" />} nativeButton={false}>원고 다시 가져오기</Button>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
