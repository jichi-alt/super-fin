import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import Button from '../components/Button'
import FileUploader from '../components/FileUploader'
import './UploadReport.css'

function UploadReport() {
  const navigate = useNavigate()
  const [uploadedFiles, setUploadedFiles] = useState([])
  const [companyInfo, setCompanyInfo] = useState({
    name: '',
    ticker: '',
    industry: '',
    period: ''
  })
  const [autoDetected, setAutoDetected] = useState(null)

  const handleUploadSuccess = (file) => {
    setUploadedFiles(prev => [...prev, file])
    
    // 如果文件包含自动检测的信息，更新公司信息
    if (file.parsedContent?.companyName && !companyInfo.name) {
      setAutoDetected({
        name: file.parsedContent.companyName,
        ticker: file.parsedContent.ticker || '',
        period: file.parsedContent.period || ''
      })
    }
  }

  const handleRemoveFile = (index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleApplyAutoDetected = () => {
    if (autoDetected) {
      setCompanyInfo({
        ...companyInfo,
        name: autoDetected.name,
        ticker: autoDetected.ticker,
        period: autoDetected.period
      })
      setAutoDetected(null)
    }
  }

  const handleStartAnalysis = () => {
    if (uploadedFiles.length === 0) return

    // 如果没有填写公司信息，使用自动检测的信息
    const finalCompanyInfo = companyInfo.name ? companyInfo : autoDetected

    const chatData = {
      company: {
        id: `custom_${Date.now()}`,
        name: finalCompanyInfo?.name || '未命名公司',
        ticker: finalCompanyInfo?.ticker || 'N/A',
        industry: companyInfo.industry || '未分类'
      },
      period: finalCompanyInfo?.period || companyInfo.period || '未指定期间',
      reportData: null,
      uploadedFiles: uploadedFiles,
      isCustomUpload: true
    }

    localStorage.setItem('currentChat', JSON.stringify(chatData))
    
    // 添加到最近访问
    const recent = JSON.parse(localStorage.getItem('recentCompanies') || '[]')
    const updated = [chatData, ...recent].slice(0, 5)
    localStorage.setItem('recentCompanies', JSON.stringify(updated))

    navigate('/chat')
  }

  const canStartAnalysis = uploadedFiles.length > 0

  return (
    <div className="upload-report">
      <Header showNav={true} />
      
      <div className="upload-container">
        <div className="upload-hero">
          <h1>📤 上传财报分析</h1>
          <p className="upload-subtitle">
            无需选择特定公司，直接上传任何财务报告，AI 将自动识别并进行深度分析
          </p>
        </div>

        <div className="upload-content">
          <div className="upload-main">
            {/* 文件上传区域 */}
            <section className="upload-dropzone-section">
              <div className="section-header">
                <h2>📁 上传文件</h2>
                <span className="section-badge">
                  {uploadedFiles.length} 个文件
                </span>
              </div>
              
              <FileUploader
                companyId="flexible"
                companyName="灵活上传"
                period="auto"
                onUploadSuccess={handleUploadSuccess}
              />

              <div className="supported-formats">
                <h4>支持的文件格式：</h4>
                <div className="format-tags">
                  <span className="format-tag">📄 PDF</span>
                  <span className="format-tag">📝 Word (.doc/.docx)</span>
                  <span className="format-tag">📊 Excel (.xls/.xlsx)</span>
                  <span className="format-tag">🖼️ 图片 (.jpg/.png)</span>
                </div>
                <p className="format-note">
                  💡 支持同时上传多个文件，每个文件最大 50MB
                </p>
              </div>
            </section>

            {/* 已上传文件列表 */}
            {uploadedFiles.length > 0 && (
              <section className="uploaded-files-section">
                <div className="section-header">
                  <h2>📋 已上传的文件</h2>
                </div>
                
                <div className="files-list">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="file-card">
                      <div className="file-icon-large">
                        {file.mimeType?.includes('pdf') ? '📄' : 
                         file.mimeType?.includes('word') ? '📝' :
                         file.mimeType?.includes('sheet') || file.mimeType?.includes('excel') ? '📊' :
                         file.mimeType?.includes('image') ? '🖼️' : '📁'}
                      </div>
                      <div className="file-info">
                        <h4 className="file-name">{file.originalName}</h4>
                        <div className="file-meta">
                          <span className="file-size">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </span>
                          <span className="file-type">
                            {file.mimeType?.split('/')[1] || 'unknown'}
                          </span>
                          {file.uploadedAt && (
                            <span className="file-date">
                              {new Date(file.uploadedAt).toLocaleString('zh-CN')}
                            </span>
                          )}
                        </div>
                        {file.parsedContent?.preview && (
                          <p className="file-preview">
                            {file.parsedContent.preview.substring(0, 150)}...
                          </p>
                        )}
                      </div>
                      <button
                        className="file-remove"
                        onClick={() => handleRemoveFile(index)}
                        title="删除文件"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 自动检测提示 */}
            {autoDetected && (
              <section className="auto-detected-section">
                <div className="auto-detected-card">
                  <div className="auto-detected-icon">🤖</div>
                  <div className="auto-detected-content">
                    <h3>AI 自动识别</h3>
                    <p>我们从文件中检测到以下信息：</p>
                    <div className="detected-info">
                      {autoDetected.name && (
                        <div className="detected-item">
                          <span className="label">公司名称:</span>
                          <span className="value">{autoDetected.name}</span>
                        </div>
                      )}
                      {autoDetected.ticker && (
                        <div className="detected-item">
                          <span className="label">股票代码:</span>
                          <span className="value">{autoDetected.ticker}</span>
                        </div>
                      )}
                      {autoDetected.period && (
                        <div className="detected-item">
                          <span className="label">报告期:</span>
                          <span className="value">{autoDetected.period}</span>
                        </div>
                      )}
                    </div>
                    <button 
                      className="btn-apply-detected"
                      onClick={handleApplyAutoDetected}
                    >
                      应用这些信息
                    </button>
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* 侧边栏 - 公司信息表单 */}
          <aside className="upload-sidebar">
            <div className="sidebar-card">
              <h3>🏢 公司信息（可选）</h3>
              <p className="sidebar-hint">
                填写公司信息可以获得更精准的分析，或留空让 AI 自动识别
              </p>

              <div className="form-group">
                <label htmlFor="company-name">公司名称</label>
                <input
                  id="company-name"
                  type="text"
                  className="form-input"
                  placeholder="例如：Apple Inc."
                  value={companyInfo.name}
                  onChange={(e) => setCompanyInfo({...companyInfo, name: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label htmlFor="ticker">股票代码</label>
                <input
                  id="ticker"
                  type="text"
                  className="form-input"
                  placeholder="例如：AAPL"
                  value={companyInfo.ticker}
                  onChange={(e) => setCompanyInfo({...companyInfo, ticker: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label htmlFor="industry">行业</label>
                <select
                  id="industry"
                  className="form-select"
                  value={companyInfo.industry}
                  onChange={(e) => setCompanyInfo({...companyInfo, industry: e.target.value})}
                >
                  <option value="">-- 选择行业 --</option>
                  <option value="科技">科技</option>
                  <option value="金融">金融</option>
                  <option value="医疗">医疗</option>
                  <option value="消费品">消费品</option>
                  <option value="能源">能源</option>
                  <option value="工业">工业</option>
                  <option value="房地产">房地产</option>
                  <option value="材料">材料</option>
                  <option value="公用事业">公用事业</option>
                  <option value="电信">电信</option>
                  <option value="其他">其他</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="period">报告期</label>
                <input
                  id="period"
                  type="text"
                  className="form-input"
                  placeholder="例如：2024 Q3"
                  value={companyInfo.period}
                  onChange={(e) => setCompanyInfo({...companyInfo, period: e.target.value})}
                />
              </div>
            </div>

            <div className="sidebar-card sidebar-tips">
              <h4>💡 使用技巧</h4>
              <ul className="tips-list">
                <li>支持同时上传多个文件进行综合分析</li>
                <li>AI 会自动识别财务报表中的关键数据</li>
                <li>建议上传完整的财报文档以获得最佳分析效果</li>
                <li>可以上传不同格式的文件进行交叉验证</li>
              </ul>
            </div>

            <div className="sidebar-actions">
              <Button
                variant="primary"
                size="large"
                disabled={!canStartAnalysis}
                onClick={handleStartAnalysis}
                fullWidth
              >
                {uploadedFiles.length > 0 
                  ? `开始分析 (${uploadedFiles.length} 个文件)` 
                  : '请先上传文件'}
              </Button>
              
              <button 
                className="btn-secondary"
                onClick={() => navigate('/company-selection')}
              >
                返回公司选择
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default UploadReport
