import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { compareRows, kindLabel } from '@/lib/mock'

// S-10 다운로드 진행 확인 (F-014)
// 차이·누락·미확인이 있을 때만 표시한다. 닫기(Esc·X) = 취소하고 편집하기. 지정 문구를 그대로 사용한다.
export function DownloadConfirmDialog({
  open,
  onOpenChange,
  projectId,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
}) {
  const navigate = useNavigate()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>다운로드 전에 확인해 주세요</DialogTitle>
          <DialogDescription>
            가져온 원고와 현재 캔버스 디자인에 다른 내용이나 누락된 내용이 있습니다. 그래도 다운로드하시겠습니까?
          </DialogDescription>
        </DialogHeader>

        <section aria-labelledby="dlg-list">
          <h3 id="dlg-list" className="mb-2 text-sm font-bold">확인이 필요한 항목 ({compareRows.length}건)</h3>
          <ScrollArea className="h-56 rounded-lg border">
            <ul className="divide-y">
              {compareRows.map((r) => (
                <li key={r.id} className="flex items-center gap-2 p-2.5 text-sm">
                  <Badge variant={r.kind === 'missing' ? 'default' : 'outline'}>{kindLabel[r.kind]}</Badge>
                  <span>{r.base} · {r.text}</span>
                </li>
              ))}
            </ul>
          </ScrollArea>
          <Link className="mt-2 inline-block text-sm underline" to={`/projects/${projectId}/compare`}>전체 대조 결과 보기</Link>
        </section>

        <DialogFooter>
          <Button variant="outline" onClick={() => navigate(`/projects/${projectId}/payment`)}>그래도 다운로드</Button>
          <Button autoFocus onClick={() => onOpenChange(false)}>취소하고 편집하기</Button>
        </DialogFooter>
        <p className="text-sm text-muted-foreground">
          ‘취소하고 편집하기’를 선택하면 결제나 다운로드 없이 캔버스로 돌아갑니다.
        </p>
      </DialogContent>
    </Dialog>
  )
}
