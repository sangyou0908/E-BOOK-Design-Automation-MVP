import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckIcon, InfoIcon } from 'lucide-react'
import { PagePreview, TextLines } from '@/components/app/page-preview'
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableRow, TableHead } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'

const conditions = ['가격', '작업 범위', '수정 횟수', '납기', 'PDF 비용 포함 여부']
const steps = ['신청·결제', '담당자 배정', '검수·자문', '수정 반영', '결과 확인']

// S-13 디자이너 서비스 (F-016, F-018) — 가격·범위·수정 횟수·납기·취소/환불·결과 전달 방식은 Q-12 미정
// 선택형 서비스: 미신청이어도 편집·PDF 다운로드는 그대로 가능하고, 서비스 결제는 PDF 결제로 간주하지 않는다.
export default function ServicePage() {
  const { id = 'p1' } = useParams()
  const [tab, setTab] = useState('apply')
  const [agree, setAgree] = useState(false)
  const [request, setRequest] = useState('')
  const ready = agree && request.trim() !== ''

  return (
    <div className="mx-auto max-w-[1000px] px-6 py-6">
      <Breadcrumb className="mb-2">
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink render={<Link to={`/projects/${id}`} />}>캔버스</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>디자이너 서비스</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <h1 className="mb-1 text-2xl font-bold">디자이너 검수·자문</h1>
      <p className="mb-4 text-muted-foreground">자동 디자인이 마음에 들지 않거나 전문가 확인을 원할 때 신청할 수 있는 선택 서비스입니다.</p>
      <Alert className="mb-6" role="note">
        <InfoIcon aria-hidden="true" />
        <AlertDescription><strong>필수 구매가 아닙니다.</strong> 서비스를 신청하지 않아도 편집과 PDF 다운로드를 그대로 이용할 수 있습니다.</AlertDescription>
      </Alert>

      <Tabs value={tab} onValueChange={(v) => setTab(v as string)}>
        <TabsList>
          <TabsTrigger value="apply">신청</TabsTrigger>
          <TabsTrigger value="status">진행·결과</TabsTrigger>
        </TabsList>

        <TabsContent value="apply" className="grid grid-cols-[1fr_320px] gap-6">
          <div className="grid content-start gap-5">
            <section aria-labelledby="h-cond">
              <h2 id="h-cond" className="mb-2 font-bold">서비스 조건 (신청 전 확인)</h2>
              <Card className="p-0">
                <Table>
                  <TableBody>
                    {conditions.map((c) => (
                      <TableRow key={c}>
                        <TableHead scope="row" className="w-40">{c}</TableHead>
                        <TableCell>미정 <Badge variant="outline">Q-12</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </section>

            <form
              className="grid gap-4"
              aria-label="서비스 신청"
              onSubmit={(e) => { e.preventDefault(); if (ready) setTab('status') }}
            >
              <div className="grid gap-1.5">
                <Label htmlFor="tgt">대상 프로젝트</Label>
                <Input id="tgt" value="2026 SaaS 가이드북" readOnly aria-readonly="true" />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="req">요청 내용 <span aria-hidden="true">*</span></Label>
                <Textarea id="req" required aria-required="true" aria-describedby="req-h" value={request} onChange={(e) => setRequest(e.target.value)} />
                <p id="req-h" className="text-sm text-muted-foreground">검토받고 싶은 페이지·고민을 적어 주세요. 이미 입력한 프로젝트 정보는 다시 묻지 않습니다.</p>
              </div>
              <div className="flex items-start gap-3">
                <Checkbox id="agree" checked={agree} onCheckedChange={(v) => setAgree(!!v)} className="mt-0.5" />
                <Label htmlFor="agree" className="font-normal">조건(가격·범위·수정 횟수·납기)과 취소·환불 정책을 확인했습니다.</Label>
              </div>
              <p className="text-sm text-muted-foreground">신청하면 담당 디자이너 한 명에게만 이 프로젝트 자료가 공개됩니다.</p>
              <div className="flex gap-2">
                <Button type="submit" size="lg" disabled={!ready}>신청하고 결제</Button>
                <Button variant="outline" size="lg" render={<Link to={`/projects/${id}`} />} nativeButton={false}>캔버스로 돌아가기</Button>
              </div>
            </form>
          </div>

          <aside aria-label="접근 안내">
            <Card size="sm">
              <CardHeader><CardTitle><h2>자료 접근 안내</h2></CardTitle></CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                프로젝트 자료는 접근 권한이 있는 사용자와 신청한 서비스의 담당 디자이너에게만 제공됩니다. 서비스 종료 후 접근 처리는 확정 후 안내합니다. <Badge variant="outline">Q-01</Badge>
              </CardContent>
            </Card>
          </aside>
        </TabsContent>

        <TabsContent value="status" className="grid gap-5">
          <h2 className="font-bold">진행 상태</h2>
          <ol className="flex flex-wrap gap-2" aria-label="서비스 진행 단계">
            {steps.map((s, i) => (
              <li key={s} aria-current={i === 2 ? 'step' : undefined}>
                <Badge variant={i === 2 ? 'default' : 'outline'} className="h-7 gap-1.5 px-3 text-sm">
                  {i < 2 && <CheckIcon aria-hidden="true" />}{s}{i < 2 && <span className="sr-only">(완료)</span>}
                </Badge>
              </li>
            ))}
          </ol>
          <p className="text-sm text-muted-foreground">예상 납기: 미정 <Badge variant="outline">Q-12</Badge></p>

          <Card>
            <CardHeader><CardTitle><h3>결과 (완료 시 표시)</h3></CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div><p className="mb-2 font-bold">자문 내용</p><TextLines rows={3} /></div>
              <div><p className="mb-2 font-bold">합의한 수정 반영</p><PagePreview label="수정 전/후 요약" className="h-24" /></div>
              <div className="col-span-2">
                <Button size="lg" render={<Link to={`/projects/${id}`} />} nativeButton={false}>캔버스에서 수정본 확인</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
