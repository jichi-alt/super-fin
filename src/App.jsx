import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import CompanySelection from './pages/CompanySelection'
import UploadReport from './pages/UploadReport'
import ChatInterface from './pages/ChatInterface'
import ReportPreview from './pages/ReportPreview'
import Settings from './pages/Settings'
import History from './pages/History'
import ReportSearch from './pages/ReportSearch'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/select" element={<CompanySelection />} />
        <Route path="/upload" element={<UploadReport />} />
        <Route path="/search" element={<ReportSearch />} />
        <Route path="/chat" element={<ChatInterface />} />
        <Route path="/report" element={<ReportPreview />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/history" element={<History />} />
      </Routes>
    </Router>
  )
}

export default App
