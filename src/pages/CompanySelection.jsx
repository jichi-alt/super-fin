import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import Button from '../components/Button'
import FileUploader from '../components/FileUploader'
import companiesData from '../data/companies.json'
import reportsData from '../data/reports.json'
import './CompanySelection.css'

function CompanySelection() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCompany, setSelectedCompany] = useState(null)
  const [selectedPeriod, setSelectedPeriod] = useState('')
  const [recentCompanies, setRecentCompanies] = useState([])
  const [showUploader, setShowUploader] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState([])

  useEffect(() => {
    const recent = JSON.parse(localStorage.getItem('recentCompanies') || '[]')
    setRecentCompanies(recent.slice(0, 5))
  }, [])

  const filteredCompanies = companiesData.filter(company =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.ticker.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleCompanySelect = (company) => {
    setSelectedCompany(company)
    const periods = reportsData[company.id] ? Object.keys(reportsData[company.id]) : []
    if (periods.length > 0) {
      setSelectedPeriod(periods[0])
    }
  }

  const handleUploadSuccess = (file) => {
    setUploadedFiles(prev => [...prev, file])
  }

  const handleStartChat = () => {
    if (!selectedCompany || !selectedPeriod) return

    const reportData = reportsData[selectedCompany.id]?.[selectedPeriod]
    
    const chatData = {
      company: selectedCompany,
      period: reportData?.period || selectedPeriod,
      reportData: reportData,
      uploadedFiles: uploadedFiles
    }

    localStorage.setItem('currentChat', JSON.stringify(chatData))
    
    const recent = JSON.parse(localStorage.getItem('recentCompanies') || '[]')
    const updated = [
      chatData,
      ...recent.filter(r => r.company.id !== selectedCompany.id)
    ].slice(0, 5)
    localStorage.setItem('recentCompanies', JSON.stringify(updated))

    navigate('/chat')
  }

  const getPeriodOptions = (companyId) => {
    const reports = reportsData[companyId]
    if (!reports) return []
    return Object.entries(reports).map(([key, value]) => ({
      key,
      label: value.period
    }))
  }

  return (
    <div className="company-selection">
      <Header showNav={true} />
      
      <div className="selection-layout">
        <aside className="selection-sidebar">
          <div className="sidebar-section">
            <h3>我的分析偏好</h3>
            <div className="preference-preview">
              <p className="pref-item">
                <span className="pref-label">分析视角:</span>
                <span className="pref-value">投资者</span>
              </p>
              <p className="pref-item">
                <span className="pref-label">风险偏好:</span>
                <span className="pref-value">中性</span>
              </p>
            </div>
            <button 
              className="settings-link"
              onClick={() => navigate('/settings')}
            >
              设置偏好 →
            </button>
          </div>

          {recentCompanies.length > 0 && (
            <div className="sidebar-section">
              <h3>最近访问</h3>
              <div className="recent-list">
                {recentCompanies.map((item, idx) => (
                  <button
                    key={idx}
                    className="recent-item"
                    onClick={() => {
                      handleCompanySelect(item.company)
                      setSelectedPeriod(Object.keys(reportsData[item.company.id])[0])
                    }}
                  >
                    <div className="recent-icon">{item.company.ticker[0]}</div>
                    <div className="recent-info">
                      <div className="recent-name">{item.company.name}</div>
                      <div className="recent-ticker">{item.company.ticker}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>

        <main className="selection-main">
          <div className="search-section">
            <input
              type="text"
              className="search-input"
              placeholder="搜索公司名称或股票代码..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="companies-grid">
            {filteredCompanies.map((company) => {
              const isSelected = selectedCompany?.id === company.id
              const periods = getPeriodOptions(company.id)
              
              return (
                <div
                  key={company.id}
                  className={`company-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleCompanySelect(company)}
                >
                  <div className="company-logo">{company.ticker[0]}</div>
                  <h4 className="company-name">{company.name}</h4>
                  <p className="company-ticker">{company.ticker}</p>
                  <p className="company-industry">{company.industry}</p>
                  
                  {isSelected && periods.length > 0 && (
                    <select
                      className="period-select"
                      value={selectedPeriod}
                      onChange={(e) => {
                        e.stopPropagation()
                        setSelectedPeriod(e.target.value)
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {periods.map((period) => (
                        <option key={period.key} value={period.key}>
                          {period.label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )
            })}
          </div>

          {selectedCompany && (
            <div className="upload-section">
              <div className="upload-header">
                <h3>📤 上传财报文件（可选）</h3>
                <button 
                  className="toggle-upload"
                  onClick={() => setShowUploader(!showUploader)}
                >
                  {showUploader ? '隐藏上传区域' : '显示上传区域'}
                </button>
              </div>
              
              {showUploader && (
                <FileUploader 
                  companyId={selectedCompany.id}
                  companyName={selectedCompany.name}
                  period={selectedPeriod}
                  onUploadSuccess={handleUploadSuccess}
                />
              )}

              {uploadedFiles.length > 0 && (
                <div className="uploaded-files-summary">
                  <h4>已上传文件：</h4>
                  <ul>
                    {uploadedFiles.map((file, idx) => (
                      <li key={idx}>
                        <span className="file-icon">📄</span>
                        <span className="file-name">{file.originalName}</span>
                        <span className="file-size">{(file.size / 1024).toFixed(1)} KB</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="action-bar">
            <Button
              variant="primary"
              size="large"
              disabled={!selectedCompany || !selectedPeriod}
              onClick={handleStartChat}
            >
              开始对话 {uploadedFiles.length > 0 && `（含 ${uploadedFiles.length} 个文件）`}
            </Button>
          </div>
        </main>
      </div>
    </div>
  )
}

export default CompanySelection
