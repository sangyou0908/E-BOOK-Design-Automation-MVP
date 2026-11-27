import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { FileTextIcon, TriangleAlertIcon } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'

// S-01 로그인·접근 [제안] — 인증 방식은 Q-01 미정
export default function LoginPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [showPw, setShowPw] = useState(false)
  const [failed, setFailed] = useState(params.get('error') === '1')
  const denied = params.get('denied') === '1'

  return (
    <div className="grid min-h-dvh min-w-[1280px] place-items-center bg-background px-4 py-10">
      <main className="w-full max-w-[440px]">
        <div className="mb-6 flex items-center gap-2 text-lg font-bold">
          <FileTextIcon className="size-6 text-chart-1" aria-hidden="true" />
          E-book 디자인 자동화
        </div>

        {denied && (
          <Alert variant="destructive" className="mb-4" role="alert">
            <TriangleAlertIcon aria-hidden="true" />
            <AlertTitle>이 프로젝트에 접근할 권한이 없습니다.</AlertTitle>
            <AlertDescription>주소를 알고 있어도 권한이 없으면 내용을 볼 수 없습니다. 프로젝트 소유자에게 권한을 요청하세요.</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-xl"><h1>로그인</h1></CardTitle>
            <CardDescription>프로젝트에 접근 권한이 있는 계정으로 로그인하세요.</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-4"
              noValidate
              onSubmit={(e) => {
                e.preventDefault()
                const fd = new FormData(e.currentTarget)
                if (!fd.get('email') || !fd.get('password')) { setFailed(true); return }
                navigate('/')
              }}
            >
              {failed && (
                <Alert variant="destructive" role="alert">
                  <TriangleAlertIcon aria-hidden="true" />
                  <AlertDescription>로그인에 실패했습니다. 이메일과 비밀번호를 확인한 뒤 다시 시도해 주세요.</AlertDescription>
                </Alert>
              )}
              <div className="grid gap-1.5">
                <Label htmlFor="email">이메일 <span aria-hidden="true">*</span></Label>
                <Input id="email" name="email" type="email" autoComplete="username" inputMode="email" required aria-required="true" />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pw">비밀번호 <span aria-hidden="true">*</span></Label>
                <div className="flex gap-2">
                  <Input id="pw" name="password" type={showPw ? 'text' : 'password'} autoComplete="current-password" required aria-required="true" aria-describedby="pw-help" />
                  <Button type="button" variant="outline" aria-pressed={showPw} aria-controls="pw" onClick={() => setShowPw((v) => !v)}>
                    {showPw ? '숨기기' : '보기'}
                  </Button>
                </div>
                <p id="pw-help" className="text-sm text-muted-foreground">비밀번호 관리자 사용과 붙여넣기를 지원합니다.</p>
              </div>
              <Button type="submit" size="lg" className="w-full">로그인</Button>
              <div className="flex items-center gap-3" aria-hidden="true">
                <Separator className="flex-1" /><span className="text-sm text-muted-foreground">또는</span><Separator className="flex-1" />
              </div>
              <Button type="button" variant="outline" size="lg" className="w-full">이메일로 로그인 링크 받기</Button>
              <p className="text-center text-sm text-muted-foreground">
                비밀번호를 잊으셨나요? <Link className="underline" to="/login">재설정하기</Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
