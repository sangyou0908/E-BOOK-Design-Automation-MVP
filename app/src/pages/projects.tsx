import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CopyIcon, EllipsisIcon, PlusIcon, TriangleAlertIcon } from 'lucide-react'
import { toast } from 'sonner'
import { LabeledSelect } from '@/components/app/labeled-select'
import { PagePreview } from '@/components/app/page-preview'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { initialProjects, type Project, type ProjectStatus } from '@/lib/mock'

const statusLabel: Record<ProjectStatus, string> = {
  editing: '편집 중',
  sample: '샘플 검토 중',
  exported: 'PDF 다운로드 이력 있음',
}
// 저장된 단계에 따라 이어서 열 화면 (Q-08 에서 확정)
const openTo = (p: Project) => (p.status === 'sample' ? '/new/sample' : `/projects/${p.id}`)

// S-02 프로젝트 목록
export default function ProjectsPage() {
  const [projects, setProjects] = useState(initialProjects)
  const [q, setQ] = useState('')
  const [type, setType] = useState('all')
  const [sort, setSort] = useState('recent')
  const [loadError] = useState(false)

  const list = useMemo(() => {
    const f = projects.filter(
      (p) => p.name.includes(q.trim()) && (type === 'all' || p.type === type),
    )
    return sort === 'name'
      ? [...f].sort((a, b) => a.name.localeCompare(b.name, 'ko'))
      : [...f].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [projects, q, type, sort])

  const duplicate = (p: Project) => {
    const copy: Project = { ...p, id: `p${Date.now()}`, name: `${p.name} (복사본)`, status: 'editing', updatedAt: '방금 전' }
    setProjects((prev) => [copy, ...prev])
    toast.success(`복제본 “${copy.name}”이 목록에 추가되었습니다.`)
  }

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">프로젝트</h1>
        <Button size="lg" render={<Link to="/new" />} nativeButton={false}>
          <PlusIcon data-icon="inline-start" aria-hidden="true" /> 새 제작 시작
        </Button>
      </div>

      <div className="mb-4 flex items-end gap-3">
        <div className="grid w-80 gap-1.5">
          <Label htmlFor="q">프로젝트 검색</Label>
          <Input id="q" type="search" placeholder="프로젝트 이름" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <LabeledSelect
          id="type" label="유형" className="w-44" value={type} onValueChange={setType}
          options={[{ value: 'all', label: '전체' }, { value: '가이드북', label: '가이드북' }, { value: '데이터 리포트', label: '데이터 리포트' }, { value: '서비스 소개서', label: '서비스 소개서' }]}
        />
        <LabeledSelect
          id="sort" label="정렬" className="w-40" value={sort} onValueChange={setSort}
          options={[{ value: 'recent', label: '최근 수정순' }, { value: 'name', label: '이름순' }]}
        />
      </div>

      {loadError && (
        <Alert variant="destructive" className="mb-4">
          <TriangleAlertIcon aria-hidden="true" />
          <AlertTitle>프로젝트 목록을 불러오지 못했습니다.</AlertTitle>
          <AlertDescription><Button variant="outline" className="mt-2">다시 시도</Button></AlertDescription>
        </Alert>
      )}

      <h2 className="sr-only">프로젝트 목록</h2>
      {list.length === 0 ? (
        <Card className="items-center py-12 text-center">
          <p className="font-bold">{projects.length === 0 ? '아직 만든 E-book이 없습니다.' : '조건에 맞는 프로젝트가 없습니다.'}</p>
          <p className="text-sm text-muted-foreground">준비된 원고(PPTX 또는 Google Docs)로 첫 프로젝트를 시작해 보세요.</p>
          <Button className="mt-2" render={<Link to="/new" />} nativeButton={false}>첫 제작 시작</Button>
        </Card>
      ) : (
        <ul className="grid grid-cols-4 gap-4">
          {list.map((p) => (
            <li key={p.id}>
              <Card className="h-full">
                <CardContent className="grid gap-3">
                  <PagePreview label="표지 미리보기" className="h-36" />
                  <div>
                    <h3 className="font-bold break-words">{p.name}</h3>
                    <p className="text-sm text-muted-foreground">{p.type} · 수정 {p.updatedAt}</p>
                    <Badge variant={p.status === 'editing' ? 'default' : 'outline'} className="mt-1.5">{statusLabel[p.status]}</Badge>
                  </div>
                </CardContent>
                <CardFooter className="gap-2">
                  <Button className="flex-1" variant={p.status === 'sample' ? 'outline' : 'default'} render={<Link to={openTo(p)} />} nativeButton={false}>
                    {p.status === 'sample' ? '이어서 열기' : '열기'}
                  </Button>
                  <Button variant="outline" onClick={() => duplicate(p)}>
                    <CopyIcon data-icon="inline-start" aria-hidden="true" /> 복제
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`${p.name} 더보기`} />}>
                      <EllipsisIcon aria-hidden="true" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>이름 바꾸기</DropdownMenuItem>
                      <DropdownMenuItem variant="destructive">삭제</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
