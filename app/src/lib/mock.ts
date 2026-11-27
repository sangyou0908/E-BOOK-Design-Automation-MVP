// 목 데이터 (백엔드 없음). Q-xx 로 표시된 값은 미정 정책이라 임의로 채우지 않는다.
export type ProjectStatus = 'editing' | 'sample' | 'exported'

export interface Project {
  id: string
  name: string
  type: string
  status: ProjectStatus
  updatedAt: string
}

export const initialProjects: Project[] = [
  { id: 'p1', name: '2026 SaaS 가이드북', type: '가이드북', status: 'editing', updatedAt: '2026-11-24' },
  { id: 'p2', name: 'HR 데이터 리포트 Q3', type: '데이터 리포트', status: 'sample', updatedAt: '2026-11-22' },
  { id: 'p4', name: '컨설팅 서비스 소개서', type: '서비스 소개서', status: 'exported', updatedAt: '2026-11-18' },
]

export const projectTypes = [
  { value: 'guide', label: '가이드북', desc: '단계별 사용법·노하우를 정리한 문서. 목차·챕터 중심 구성.' },
  { value: 'report', label: '데이터 리포트', desc: '조사·성과 수치를 표·차트로 보여주는 문서.' },
  { value: 'intro', label: '서비스 소개서', desc: '제품·서비스 특징과 사례를 소개하는 문서.' },
]

export const fonts = [
  { value: 'noto', label: 'Noto Sans KR' },
  { value: 'serif', label: 'Noto Serif KR' },
]

export interface ImportIssue { where: string; item: string; reason: string; effect: string }
export const importIssues: ImportIssue[] = [
  { where: '슬라이드 7', item: '이미지 2개', reason: '이미지를 읽을 수 없음', effect: "대조 시 '미확인'으로 표시" },
  { where: '슬라이드 18', item: '표 1개', reason: '지원하지 않는 요소(병합 셀)', effect: "대조 시 '미확인'으로 표시" },
]

export type CompareKind = 'diff' | 'missing' | 'unverified'
export interface CompareRow { id: number; kind: CompareKind; text: string; base: string; now: string }
export const compareRows: CompareRow[] = [
  { id: 1, kind: 'diff', text: '수치 “1,200” → “1,250”', base: '원고 3페이지 · 본문', now: '캔버스 3페이지' },
  { id: 2, kind: 'diff', text: '문구가 수정됨', base: '원고 5페이지 · 제목', now: '캔버스 5페이지' },
  { id: 3, kind: 'diff', text: '페이지 순서가 바뀜', base: '원고 9페이지', now: '캔버스 8페이지' },
  { id: 4, kind: 'missing', text: '문단 삭제됨', base: '원고 12페이지 · 본문 3번째 문단', now: '없음' },
  { id: 5, kind: 'unverified', text: '이미지 2개 — 가져오기 실패 항목', base: '원고 7페이지', now: '캔버스 7페이지' },
  { id: 6, kind: 'unverified', text: '표 — 지원하지 않는 요소', base: '원고 18페이지', now: '캔버스 18페이지' },
  { id: 7, kind: 'unverified', text: '차트의 값이 일부 비교 불가', base: '원고 21페이지 · 표', now: '캔버스 21페이지 · 차트' },
]
export const kindLabel: Record<CompareKind, string> = { diff: '달라짐', missing: '누락', unverified: '미확인' }

export const chartRows = [
  { name: '1분기', value: '120' },
  { name: '2분기', value: '150' },
]
