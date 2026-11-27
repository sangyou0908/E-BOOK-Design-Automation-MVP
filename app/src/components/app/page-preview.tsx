import { ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

// 이미지 자리표시(실제 이미지는 없음). shadcn 토큰(muted/border)만 사용.
export function PagePreview({ label, className }: { label: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        'flex flex-col items-center justify-center gap-1 rounded-lg border bg-muted text-sm text-muted-foreground',
        className,
      )}
    >
      <ImageIcon className="size-5" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export function TextLines({ rows = 3 }: { rows?: number }) {
  return (
    <div className="grid gap-2" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <span key={i} className="h-2.5 rounded bg-muted" style={{ width: `${95 - i * 12}%` }} />
      ))}
    </div>
  )
}
