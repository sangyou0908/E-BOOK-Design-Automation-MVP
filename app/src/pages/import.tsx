import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { TriangleAlertIcon } from 'lucide-react'
import { FlowSteps } from '@/components/app/flow-steps'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

type ImportError = { title: string; body: string } | null

// S-05 원고 가져오기 (F-002, F-003, F-004) — 분량·크기 Q-03, Docs 페이지 구분·접근 Q-02 미정
// 시연용: Docs 링크에 "private" 를 넣으면 접근 불가, "nopage" 를 넣으면 페이지 구분 불명확 오류가 표시된다.
export default function ImportPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<string>('pptx')
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState('')
  const [error, setError] = useState<ImportError>(null)
  const [progress, setProgress] = useState<number | null>(null)

  useEffect(() => {
    if (progress === null) return
    if (progress >= 100) { navigate('/new/import/result'); return }
    const t = setTimeout(() => setProgress((p) => (p === null ? p : Math.min(100, p + 20))), 300)
    return () => clearTimeout(t)
  }, [progress, navigate])

  const submit = () => {
    if (progress !== null) return // 중복 제출 방지 (P-01)
    if (tab === 'pptx') {
      if (!file) return setError({ title: '파일을 선택해 주세요.', body: '.pptx 파일을 선택한 뒤 다시 시도하세요.' })
      if (!file.name.toLowerCase().endsWith('.pptx'))
        return setError({ title: '지원하지 않는 형식이거나 파일을 읽을 수 없습니다.', body: '.pptx 파일인지 확인하고 손상 여부를 점검하세요.' })
    } else {
      if (!url.trim()) return setError({ title: 'Google Docs 링크를 입력해 주세요.', body: '문서 공유 링크를 붙여넣으세요.' })
      if (url.includes('private')) return setError({ title: '문서에 접근할 수 없습니다.', body: '공유 설정을 확인하거나 접근 권한을 요청한 뒤 다시 시도하세요. 빈 원고로 처리하지 않습니다.' })
      if (url.includes('nopage')) return setError({ title: '페이지 구분을 확인할 수 없습니다.', body: '임의로 페이지를 나누지 않습니다. 페이지 구분이 있는 문서로 바꾸거나 PPTX로 가져오세요.' })
    }
    setError(null)
    setProgress(0)
  }

  const loading = progress !== null

  return (
    <div className="mx-auto max-w-[900px] px-6 py-6">
      <FlowSteps current={3} />
      <h1 className="mb-1 text-2xl font-bold">원고 가져오기</h1>
      <p className="mb-6 text-muted-foreground">
        페이지 구분·순서와 페이지별 텍스트·표·이미지를 그대로 가져옵니다. 가져온 뒤 원본 파일을 수정해도 이 프로젝트에는 자동 반영되지 않습니다.
      </p>

      {error && (
        <Alert variant="destructive" className="mb-4" role="alert">
          <TriangleAlertIcon aria-hidden="true" />
          <AlertTitle>{error.title}</AlertTitle>
          <AlertDescription>{error.body}</AlertDescription>
        </Alert>
      )}

      <Tabs value={tab} onValueChange={(v) => { setTab(v as string); setError(null) }}>
        <TabsList>
          <TabsTrigger value="pptx">PPTX 파일 업로드</TabsTrigger>
          <TabsTrigger value="docs">Google Docs 링크</TabsTrigger>
        </TabsList>
        <Card>
          <CardContent>
            <TabsContent value="pptx" className="grid gap-1.5">
              <Label htmlFor="pptx">PPTX 파일 <span aria-hidden="true">*</span></Label>
              <Input id="pptx" type="file" accept=".pptx" disabled={loading} aria-describedby="pptx-help"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              <p id="pptx-help" className="text-sm text-muted-foreground">지원 형식: .pptx · 최대 분량/용량은 확정 후 표기합니다.</p>
            </TabsContent>
            <TabsContent value="docs" className="grid gap-1.5">
              <Label htmlFor="docs">Google Docs 문서 링크 <span aria-hidden="true">*</span></Label>
              <Input id="docs" type="url" inputMode="url" placeholder="https://docs.google.com/document/..." autoComplete="off"
                disabled={loading} value={url} onChange={(e) => setUrl(e.target.value)} aria-describedby="docs-help" />
              <p id="docs-help" className="text-sm text-muted-foreground">
                문서에 접근할 수 있어야 하며 페이지 구분을 확인할 수 있어야 합니다. 링크를 입력해도 지속 동기화는 설정되지 않습니다.
              </p>
            </TabsContent>
          </CardContent>
        </Card>
      </Tabs>

      {loading && (
        <Card className="mt-4" role="status" aria-live="polite">
          <CardContent>
            <Progress value={progress} aria-label="원고 가져오기 진행률">
              <span className="font-bold">원고를 읽는 중… {Math.round(((progress ?? 0) / 100) * 30)} / 30 슬라이드</span>
            </Progress>
          </CardContent>
        </Card>
      )}

      <div className="mt-6 flex justify-between">
        <Button variant="outline" size="lg" render={<Link to="/new/brand" />} nativeButton={false} disabled={loading}>이전</Button>
        <Button size="lg" onClick={submit} disabled={loading} aria-busy={loading}>
          {loading ? '가져오는 중…' : '원고 가져오기'}
        </Button>
      </div>
    </div>
  )
}
