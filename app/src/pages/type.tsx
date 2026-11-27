import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { TriangleAlertIcon } from 'lucide-react'
import { FlowSteps } from '@/components/app/flow-steps'
import { PagePreview } from '@/components/app/page-preview'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { projectTypes } from '@/lib/mock'

// S-03 제작 유형 선택 (F-001)
export default function TypePage() {
  const navigate = useNavigate()
  const [type, setType] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const typeMissing = submitted && !type
  const nameMissing = submitted && !name.trim()

  return (
    <div className="mx-auto max-w-[1100px] px-6 py-6">
      <Breadcrumb className="mb-2">
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink render={<Link to="/" />}>프로젝트</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>새 제작</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <FlowSteps current={1} />
      <h1 className="mb-1 text-2xl font-bold">어떤 E-book을 만들까요?</h1>
      <p className="mb-6 text-muted-foreground">유형에 맞는 기본 템플릿이 연결됩니다. 이후 브랜드를 등록하고 원고를 가져옵니다.</p>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          setSubmitted(true)
          if (type && name.trim()) navigate('/new/brand')
        }}
      >
        {(typeMissing || nameMissing) && (
          <Alert variant="destructive" className="mb-4" role="alert">
            <TriangleAlertIcon aria-hidden="true" />
            <AlertDescription>
              {typeMissing && '제작 유형을 선택해 주세요. '}
              {nameMissing && '프로젝트 이름을 입력해 주세요.'}
            </AlertDescription>
          </Alert>
        )}

        <fieldset className="mb-6">
          <legend className="mb-3 text-sm font-medium">제작 유형 <span aria-hidden="true">*</span></legend>
          <RadioGroup value={type ?? ''} onValueChange={(v) => setType(v as string)} className="grid grid-cols-3 gap-4" aria-invalid={typeMissing}>
            {projectTypes.map((t) => (
              <Label key={t.value} htmlFor={`type-${t.value}`} className="cursor-pointer items-stretch">
                <Card className={`h-full w-full transition-shadow ${type === t.value ? 'ring-2 ring-primary' : ''}`}>
                  <CardContent className="grid gap-3">
                    <span className="flex items-center gap-2 text-lg font-bold">
                      <RadioGroupItem id={`type-${t.value}`} value={t.value} />
                      {t.label}
                    </span>
                    <PagePreview label="템플릿 썸네일" className="h-40" />
                    <span className="text-sm font-normal text-muted-foreground">{t.desc}</span>
                  </CardContent>
                </Card>
              </Label>
            ))}
          </RadioGroup>
        </fieldset>

        <div className="mb-6 grid max-w-md gap-1.5">
          <Label htmlFor="name">프로젝트 이름 <span aria-hidden="true">*</span></Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required aria-required="true" aria-invalid={nameMissing} aria-describedby="name-help" autoComplete="off" />
          <p id="name-help" className="text-sm text-muted-foreground">목록에서 구분할 이름입니다. 나중에 바꿀 수 있습니다.</p>
        </div>

        <div className="flex justify-between">
          <Button variant="outline" size="lg" render={<Link to="/" />} nativeButton={false}>취소</Button>
          <Button type="submit" size="lg">다음: 브랜드 설정</Button>
        </div>
      </form>
    </div>
  )
}
