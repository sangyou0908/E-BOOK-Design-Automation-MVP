import { Link, NavLink, Outlet } from 'react-router-dom'
import { ChevronDownIcon, FileTextIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted ${
    isActive ? 'bg-muted text-foreground' : 'text-muted-foreground'
  }`

// 데스크톱 전용: 최소 지원 너비 1280px
export function AppShell() {
  return (
    <div className="min-w-[1280px] min-h-dvh bg-background text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        본문으로 건너뛰기
      </a>
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-4 px-6">
          <Link to="/" className="flex items-center gap-2 font-bold">
            <FileTextIcon className="size-5 text-chart-1" aria-hidden="true" />
            E-book 디자인 자동화
          </Link>
          <nav aria-label="주요 메뉴" className="flex items-center gap-1">
            <NavLink to="/" end className={navClass}>프로젝트</NavLink>
            <NavLink to="/new/brand" className={navClass}>내 브랜드</NavLink>
          </nav>
          <div className="ml-auto">
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" />}>
                계정 <ChevronDownIcon aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem render={<Link to="/login" />}>로그아웃</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
    </div>
  )
}
