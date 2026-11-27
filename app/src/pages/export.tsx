import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CheckIcon, DownloadIcon, TriangleAlertIcon } from 'lucide-react'
import { PagePreview } from '@/components/app/page-preview'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'

const steps = ['대조·확인', '요금 확인', 'PDF 생성', '제공']

// S-12 PDF 출력 상태 (F-014, F-015) — PDF 규격·폰트·이미지 품질 Q-11, 재다운로드 과금 Q-10
// 시연용: ?fail=1 은 출력 실패 상태. 다시 시도해도 같은 건 기준으로 무료 차감·결제가 중복되지 않는다.
export default function ExportPage() {
  const { id = 'p1' } = useParams()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const failed = params.get('fail') === '1'
  const [progress, setProgress] = useState(failed ? 40 : 0)
  const done = !failed && progress >= 100

  useEffect(() => {
    if (failed || done) return
    const t = setTimeout(() => setProgress((p) => Math.min(100, p + 20)), 400)
    return () => clearTimeout(t)
  }, [progress, failed, done])

  const current = failed ? 2 : done ? 3 : 2

  return (
    <div className="mx-auto max-w-[720px] px-6 py-6">
      <h1 className="mb-6 text-2xl font-bold">PDF 만들기</h1>

      <ol className="mb-6 flex flex-wrap gap-2" aria-label="출력 진행 단계">
        {steps.map((s, i) => (
          <li key={s} aria-current={i === current && !done ? 'step' : undefined}>
            <Badge variant={i === current ? 'default' : 'outline'} className="h-7 gap-1.5 px-3 text-sm">
              {i < current || (done && i === 3) ? <CheckIcon aria-hidden="true" /> : null}{s}
              {i < current && <span className="sr-only">(완료)</span>}
            </Badge>
          </li>
        ))}
      </ol>

      {failed && (
        <Alert variant="destructive" role="alert">
          <TriangleAlertIcon aria-hidden="true" />
          <AlertTitle>PDF를 만들지 못했습니다.</AlertTitle>
          <AlertDescription>
            다시 시도해도 무료 횟수가 다시 차감되지 않고, 이미 결제한 경우 추가로 청구되지 않습니다. 디자인은 그대로입니다.
            <span className="mt-2 flex gap-2">
              <Button onClick={() => navigate(`/projects/${id}/export`)}>다시 시도</Button>
              <Button variant="outline" render={<Link to={`/projects/${id}`} />} nativeButton={false}>캔버스로</Button>
            </span>
          </AlertDescription>
        </Alert>
      )}

      {!failed && !done && (
        <Card role="status" aria-live="polite">
          <CardContent>
            <Progress value={progress} aria-label="PDF 생성 진행률">
              <span className="font-bold">PDF를 만드는 중… {Math.round((progress / 100) * 30)} / 30 페이지</span>
            </Progress>
            <p className="mt-2 text-sm text-muted-foreground">완료되면 이 화면과 프로젝트 목록에서 받을 수 있습니다.</p>
          </CardContent>
        </Card>
      )}

      {done && (
        <Card>
          <CardHeader><CardTitle><h2>상태: 제공 가능</h2></CardTitle></CardHeader>
          <CardContent className="grid gap-3" role="status" aria-live="polite">
            <p>✓ PDF가 준비되었습니다.</p>
            <div className="flex items-center gap-3">
              <PagePreview label="PDF" className="h-16 w-12 shrink-0" />
              <div><p className="font-bold break-all">2026-SaaS-가이드북.pdf</p><p className="text-sm text-muted-foreground">30페이지</p></div>
            </div>
            <Button size="lg" className="w-fit" render={<a href="#" download />} nativeButton={false}>
              <DownloadIcon data-icon="inline-start" aria-hidden="true" /> PDF 받기
            </Button>
            <p className="text-sm text-muted-foreground">코멘트 핀·텍스트·첨부 이미지는 포함되지 않았습니다.</p>
            <div className="flex gap-2 border-t pt-3">
              <Button variant="outline" render={<Link to={`/projects/${id}`} />} nativeButton={false}>캔버스로 돌아가기</Button>
              <Button variant="ghost" render={<Link to="/" />} nativeButton={false}>프로젝트 목록</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
