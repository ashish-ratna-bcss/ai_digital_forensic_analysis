import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import AppLayout from "@/layouts/AppLayout"
import DashboardPage from "@/pages/DashboardPage"
import JobDetailPage from "@/pages/JobDetailPage"
import JobsPage from "@/pages/JobsPage"
import LandingPage from "@/pages/LandingPage"
import ResultsPage from "@/pages/ResultsPage"
import UploadPage from "@/pages/UploadPage"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="upload" element={<UploadPage />} />
          <Route path="jobs/:jobId" element={<JobDetailPage />} />
          <Route path="jobs" element={<JobsPage />} />
          <Route path="results" element={<ResultsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
