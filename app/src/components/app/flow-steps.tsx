import { CheckIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

const steps = ['유형 선택', '브랜드', '원고 가져오기', '샘플 시안']

// 새 제작 흐름(S-03~S-07)의 현재 단계 표시
export function FlowSteps({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <nav aria-label="제작 진행 단계" className="mb-6">
      <p className="mb-2 text-sm text-muted-foreground">새 제작 · {current} / 4 단계</p>
      <ol className="flex flex-wrap gap-2">
        {steps.map((label, i) => {
          const n = i + 1
          const done = n < current
          return (
            <li key={label} aria-current={n === current ? 'step' : undefined}>
              <Badge variant={n === current ? 'default' : 'outline'} className="h-7 gap-1.5 px-3 text-sm">
                {done ? <CheckIcon aria-hidden="true" /> : <span aria-hidden="true">{n}</span>}
                {label}
                {done && <span className="sr-only">(완료)</span>}
              </Badge>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
