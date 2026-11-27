import { Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import { AppShell } from '@/components/app/app-shell'
import BrandPage from '@/pages/brand'
import CanvasPage from '@/pages/canvas'
import ComparePage from '@/pages/compare'
import ExportPage from '@/pages/export'
import ImportPage from '@/pages/import'
import ImportResultPage from '@/pages/import-result'
import LoginPage from '@/pages/login'
import PaymentPage from '@/pages/payment'
import ProjectsPage from '@/pages/projects'
import SampleReviewPage from '@/pages/sample-review'
import ServicePage from '@/pages/service'
import TypePage from '@/pages/type'

// 화면 ID(S-xx)는 docs/screens.md 와 같다. 각 라우트는 deep link 로 접근 가능하다.
export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />                              {/* S-01 */}
        <Route element={<AppShell />}>
          <Route index element={<ProjectsPage />} />                                 {/* S-02 */}
          <Route path="new" element={<TypePage />} />                                {/* S-03 */}
          <Route path="new/brand" element={<BrandPage />} />                         {/* S-04 */}
          <Route path="new/import" element={<ImportPage />} />                       {/* S-05 */}
          <Route path="new/import/result" element={<ImportResultPage />} />          {/* S-06 */}
          <Route path="new/sample" element={<SampleReviewPage />} />                 {/* S-07 */}
          <Route path="projects/:id" element={<CanvasPage />} />                     {/* S-08 (+S-08a/b, S-10 모달) */}
          <Route path="projects/:id/compare" element={<ComparePage />} />            {/* S-09 */}
          <Route path="projects/:id/payment" element={<PaymentPage />} />            {/* S-11 */}
          <Route path="projects/:id/export" element={<ExportPage />} />              {/* S-12 */}
          <Route path="projects/:id/service" element={<ServicePage />} />            {/* S-13 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <Toaster />
    </>
  )
}
