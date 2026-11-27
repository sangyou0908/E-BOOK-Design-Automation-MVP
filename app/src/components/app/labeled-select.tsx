import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'

interface Option { value: string; label: string }

// shadcn Select + Label 조합 (Base UI Select 는 items 로 표시 라벨을 매핑한다)
export function LabeledSelect({
  id,
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  className,
  placeholder,
}: {
  id: string
  label: string
  options: Option[]
  value?: string
  defaultValue?: string
  onValueChange?: (v: string) => void
  className?: string
  placeholder?: string
}) {
  return (
    <div className={`grid gap-1.5 ${className ?? ''}`}>
      <Label htmlFor={id}>{label}</Label>
      <Select
        items={options}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(v) => onValueChange?.(v as string)}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
