import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { TriangleAlertIcon } from 'lucide-react'
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PagePreview } from '@/components/app/page-preview'

// S-11 다운로드·결제 (F-015)
// 최초 2회 무료, 3회차부터 단건 결제. 집계 단위·단건 가격·재다운로드 과금·차감 시점은 Q-10 미정이라 금액·횟수는 자리표시.
// 시연용 상태: ?plan=paid 는 무료 소진 상태, ?fail=1 은 결제 실패.
export default function PaymentPage() {
  const { id = 'p1' } = useParams()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [plan, setPlan] = useState(params.get('plan') === 'paid' ? 'paid' : 'free')
  const [agree, setAgree] = useState(false)
  const [paying, setPaying] = useState(false)
  const [failed, setFailed] = useState(params.get('fail') === '1')
  const to = `/projects/${id}/export`

  useEffect(() => {
    if (!paying) return
    const t = setTimeout(() => navigate(to), 900)
    return () => clearTimeout(t)
  }, [paying, navigate, to])

  const startPay = () => { if (!paying) { setFailed(false); setPaying(true) } } // 중복 제출 방지 (P-01)

  return (
    <div className="mx-auto max-w-[1000px] px-6 py-6">
      <Breadcrumb className="mb-2">
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink render={<Link to={`/projects/${id}`} />}>캔버스</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>PDF 다운로드</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <h1 className="mb-1 text-2xl font-bold">PDF 다운로드</h1>
      <p className="mb-6 text-muted-foreground">다운로드 전에 무료 잔여 횟수 또는 결제 금액을 확인하세요.</p>

      <Card className="mb-6">
        <CardHeader><CardTitle><h2>다운로드 대상</h2></CardTitle></CardHeader>
        <CardContent>
          <dl className="grid grid-cols-[140px_1fr] gap-1 text-sm">
            <dt className="font-bold">프로젝트</dt><dd>2026 SaaS 가이드북</dd>
            <dt className="font-bold">페이지 수</dt><dd>30페이지</dd>
            <dt className="font-bold">원고 대조</dt>
            <dd>달라짐 3 · 누락 1 · 미확인 3 — 확인하고 진행함 <Link className="underline" to={`/projects/${id}/compare`}>다시 보기</Link></dd>
            <dt className="font-bold">포함 내용</dt><dd>코멘트(핀·텍스트·첨부 이미지)는 PDF에 포함되지 않습니다.</dd>
          </dl>
        </CardContent>
      </Card>

      {failed && (
        <Alert variant="destructive" className="mb-4" role="alert">
          <TriangleAlertIcon aria-hidden="true" />
          <AlertTitle>결제가 완료되지 않았습니다.</AlertTitle>
          <AlertDescription>디자인은 그대로 유지됩니다. 청구되지 않았습니다.</AlertDescription>
        </Alert>
      )}

      <Tabs value={plan} onValueChange={(v) => setPlan(v as string)}>
        <div className="mb-3 flex items-center gap-3">
          <p className="text-sm text-muted-foreground">상태 미리보기</p>
          <TabsList>
            <TabsTrigger value="free">A. 무료 이용 가능</TabsTrigger>
            <TabsTrigger value="paid">B. 무료 횟수 소진</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="free">
          <Card>
            <CardHeader>
              <CardTitle><h2>무료로 다운로드</h2></CardTitle>
              <CardDescription>
                무료 다운로드 <strong>잔여 2회 중 1회</strong>를 사용합니다. <Badge variant="outline">집계 단위 Q-10</Badge>
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <p className="text-sm text-muted-foreground">출력에 실패해 다시 시도해도 횟수가 중복 차감되지 않습니다.</p>
              <Button size="lg" className="w-fit" onClick={() => navigate(to)}>무료로 PDF 만들기</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="paid">
          <Card>
            <CardHeader>
              <CardTitle><h2>단건 결제 (3회차부터)</h2></CardTitle>
              <CardDescription>이번 다운로드는 단건 결제가 필요합니다. 구독은 없습니다.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <dl className="flex justify-between border-y py-3">
                <dt>PDF 1건</dt><dd className="font-bold">금액 <Badge variant="outline">Q-10 미정</Badge></dd>
              </dl>
              <PagePreview label="결제 수단 입력 영역(외부 결제 UI)" className="h-24" />
              <div className="flex items-start gap-3">
                <Checkbox id="agree" checked={agree} onCheckedChange={(v) => setAgree(!!v)} className="mt-0.5" />
                <Label htmlFor="agree" className="font-normal">결제 금액과 환불 조건을 확인했습니다. <Badge variant="outline">정책 Q-10</Badge></Label>
              </div>
              <Button size="lg" className="w-fit" disabled={!agree || paying} aria-busy={paying} onClick={startPay}>
                {paying ? '결제를 처리하는 중…' : '결제하고 PDF 만들기'}
              </Button>
              <p className="text-sm text-muted-foreground">이 다운로드 건에 대해서만 결제되며, 완료 후 PDF가 제공됩니다.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="mt-6">
        <Button variant="outline" size="lg" render={<Link to={`/projects/${id}`} />} nativeButton={false}>취소하고 캔버스로</Button>
      </div>
    </div>
  )
}
