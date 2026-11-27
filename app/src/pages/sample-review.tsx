import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeftIcon } from 'lucide-react'
import { FlowSteps } from '@/components/app/flow-steps'
import { PagePreview } from '@/components/app/page-preview'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'

type Phase = 'review' | 'regenerating' | 'applying'

// S-07 샘플 시안 검토 (F-006~F-008)
// 승인 전에는 샘플 외 페이지를 디자인하지 않는다. 다시 생성하기 ≠ 승인. (표지/내지 선택·재생성 제한 Q-05)
export default function SampleReviewPage() {
  const navigate = useNavigate()
  const [version, setVersion] = useState(1)
  const [phase, setPhase] = useState<Phase>('review')
  const [applied, setApplied] = useState(0)

  useEffect(() => {
    if (phase === 'regenerating') {
      const t = setTimeout(() => { setVersion((v) => v + 1); setPhase('review') }, 900)
      return () => clearTimeout(t)
    }
    if (phase === 'applying') {
      if (applied >= 28) { navigate('/projects/p1'); return }
      const t = setTimeout(() => setApplied((n) => Math.min(28, n + 7)), 350)
      return () => clearTimeout(t)
    }
  }, [phase, applied, navigate])

  const busy = phase !== 'review'

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-6">
      <FlowSteps current={4} />
      <div className="mb-6 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">샘플 시안을 확인하세요</h1>
          <p className="text-muted-foreground">표지와 내지 2페이지만 먼저 디자인했습니다. 원고의 문구·수치·표·이미지는 그대로 유지됩니다.</p>
        </div>
        <Badge variant="outline" role="status" className="h-7 px-3 text-sm">시안 #{version} · 나머지 28페이지 미생성</Badge>
      </div>

      {phase === 'regenerating' ? (
        <Card role="status" aria-live="polite" className="mb-6">
          <CardContent><p className="font-bold">시안을 만드는 중…</p></CardContent>
        </Card>
      ) : (
        <>
          <h2 className="sr-only">샘플 페이지</h2>
          <ul className="grid grid-cols-3 gap-4">
            {[
              ['표지 (원고 1페이지)', `표지 시안 #${version}`, false],
              ['내지 (원고 3페이지)', `내지 시안 A #${version}`, false],
              ['내지 (원고 7페이지)', `내지 시안 B #${version}`, true],
            ].map(([title, label, issue]) => (
              <li key={title as string}>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">{title as string} {issue && <Badge variant="outline">배치 문제 1</Badge>}</CardTitle>
                  </CardHeader>
                  <CardContent><PagePreview label={label as string} className="aspect-[4/3]" /></CardContent>
                </Card>
              </li>
            ))}
          </ul>

          <Alert className="mt-6">
            <AlertTitle>배치 문제</AlertTitle>
            <AlertDescription>
              원고 7페이지 · 표 1개: 지정 영역에 배치하기 어렵습니다. 원고를 수정하지 않고 그대로 두었으며, 캔버스에서 직접 조정할 수 있습니다.
            </AlertDescription>
          </Alert>
        </>
      )}

      {phase === 'applying' && (
        <Card className="mt-6" role="status" aria-live="polite">
          <CardContent>
            <Progress value={(applied / 28) * 100} aria-label="나머지 페이지 적용 진행률">
              <span className="font-bold">나머지 페이지 적용 중… {applied} / 28</span>
            </Progress>
          </CardContent>
        </Card>
      )}

      <div className="mt-6 flex items-center justify-between gap-3">
        <Button variant="ghost" render={<Link to="/new/import/result" />} nativeButton={false}>
          <ArrowLeftIcon data-icon="inline-start" aria-hidden="true" /> 가져오기 결과로
        </Button>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="lg" disabled={busy} onClick={() => setPhase('regenerating')}>다시 생성하기</Button>
          <Button size="lg" disabled={busy} aria-describedby="approve-help" onClick={() => { setApplied(0); setPhase('applying') }}>
            승인 후 전체 적용
          </Button>
        </div>
      </div>
      <p id="approve-help" className="mt-2 text-right text-sm text-muted-foreground">
        승인하면 이 시안의 디자인 원칙을 나머지 페이지에 적용합니다. 승인한 시안은 그대로 유지됩니다.
      </p>
    </div>
  )
}
