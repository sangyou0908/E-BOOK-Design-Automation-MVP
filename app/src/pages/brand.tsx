import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FlowSteps } from '@/components/app/flow-steps'
import { LabeledSelect } from '@/components/app/labeled-select'
import { PagePreview, TextLines } from '@/components/app/page-preview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { fonts } from '@/lib/mock'

const HEX = /^#([0-9a-fA-F]{6})$/

// S-04 브랜드 설정 (F-005) — 허용 로고 형식·용량 Q-03, 필수값·지원 폰트·대체 정책 Q-04 미정
export default function BrandPage() {
  const navigate = useNavigate()
  const [main, setMain] = useState('')
  const [sub, setSub] = useState('')
  const [touched, setTouched] = useState({ main: false, sub: false })
  const [save, setSave] = useState(true)
  const [saved, setSaved] = useState('none')

  const mainErr = touched.main && !HEX.test(main)
  const subErr = touched.sub && sub !== '' && !HEX.test(sub)

  return (
    <div className="mx-auto max-w-[1100px] px-6 py-6">
      <FlowSteps current={2} />
      <h1 className="mb-1 text-2xl font-bold">브랜드 설정</h1>
      <p className="mb-6 text-muted-foreground">로고, 컬러, 폰트를 직접 지정하면 모든 페이지 디자인에 사용됩니다.</p>

      <form
        noValidate
        className="grid grid-cols-[1fr_360px] gap-6"
        onSubmit={(e) => {
          e.preventDefault()
          setTouched({ main: true, sub: true })
          if (HEX.test(main) && (sub === '' || HEX.test(sub))) navigate('/new/import')
        }}
      >
        <div className="grid content-start gap-6">
          <LabeledSelect
            id="saved" label="저장된 브랜드 불러오기" value={saved} onValueChange={setSaved} className="max-w-sm"
            options={[{ value: 'none', label: '선택 안 함 (새로 등록)' }, { value: 'default', label: '우리회사 기본 브랜드' }]}
          />

          <Card>
            <CardHeader><CardTitle><h2>로고</h2></CardTitle></CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex items-center gap-4">
                <PagePreview label="로고 미리보기" className="h-24 w-40" />
                <div className="grid gap-1.5">
                  <Label htmlFor="logo">로고 파일</Label>
                  <Input id="logo" type="file" accept="image/*" aria-describedby="logo-help" />
                  <p id="logo-help" className="text-sm text-muted-foreground">허용 형식·용량은 확정 후 표기합니다. <Badge variant="outline">Q-03</Badge></p>
                </div>
              </div>
              <div className="grid max-w-sm gap-1.5">
                <Label htmlFor="logo-alt">로고 대체 텍스트</Label>
                <Input id="logo-alt" autoComplete="off" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle><h2>컬러</h2></CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="c1">메인 컬러 <span aria-hidden="true">*</span></Label>
                <Input id="c1" placeholder="#0F172A" value={main} onChange={(e) => setMain(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, main: true }))}
                  required aria-required="true" aria-invalid={mainErr} aria-describedby="c1-msg" />
                <p id="c1-msg" className={`text-sm ${mainErr ? 'font-medium text-destructive' : 'text-muted-foreground'}`}>
                  {mainErr ? '⚠ 올바른 HEX 값이 아닙니다. 예: #1A2B3C' : 'HEX 값을 입력하세요.'}
                </p>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="c2">서브 컬러</Label>
                <Input id="c2" placeholder="#0369A1" value={sub} onChange={(e) => setSub(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, sub: true }))}
                  aria-invalid={subErr} aria-describedby="c2-msg" />
                <p id="c2-msg" className={`text-sm ${subErr ? 'font-medium text-destructive' : 'text-muted-foreground'}`}>
                  {subErr ? '⚠ 올바른 HEX 값이 아닙니다. 예: #1A2B3C' : 'HEX 값을 입력하세요.'}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle><h2>폰트</h2></CardTitle></CardHeader>
            <CardContent>
              <LabeledSelect id="font" label="적용 폰트" options={fonts} defaultValue="noto" className="max-w-sm" />
              <p className="mt-1.5 text-sm text-muted-foreground">지원 폰트 목록·사용권·대체 방식은 확정 후 반영합니다. <Badge variant="outline">Q-04</Badge></p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="grid gap-3">
              <div className="flex items-center gap-3">
                <Checkbox id="save" checked={save} onCheckedChange={(v) => setSave(!!v)} />
                <Label htmlFor="save">이 설정을 내 브랜드로 저장하고 다음 프로젝트에서 재사용</Label>
              </div>
              {save && (
                <div className="grid max-w-sm gap-1.5">
                  <Label htmlFor="bname">브랜드 이름</Label>
                  <Input id="bname" autoComplete="off" />
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <aside aria-label="브랜드 미리보기" className="sticky top-20 self-start">
          <Card>
            <CardHeader><CardTitle><h2>미리보기</h2></CardTitle></CardHeader>
            <CardContent className="grid gap-3">
              <PagePreview label="표지 샘플(브랜드 반영)" className="h-48" />
              <TextLines rows={3} />
              <p className="text-sm text-muted-foreground">입력 즉시 반영되는 간단 미리보기입니다. 실제 시안은 원고를 가져온 뒤 생성됩니다.</p>
            </CardContent>
          </Card>
        </aside>

        <div className="col-span-2 flex justify-between">
          <Button variant="outline" size="lg" render={<Link to="/new" />} nativeButton={false}>이전</Button>
          <Button type="submit" size="lg">저장하고 다음: 원고 가져오기</Button>
        </div>
      </form>
    </div>
  )
}
