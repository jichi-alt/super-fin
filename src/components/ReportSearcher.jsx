import { useState } from 'react'
import './ReportSearcher.css'

function ReportSearcher({ onReportSelect }) {
  const [searching, setSearching] = useState(false)
  const [searchResults, setSearchResults] = useState([])
  const [downloading, setDownloading] = useState({})
  const [error, setError] = useState(null)
  
  const [searchParams, setSearchParams] = useState({
    companyName: '',
    stockCode: '',
    year: new Date().getFullYear(),
    quarter: '',
    reportType: 'annual'
  })

  const handleSearch = async () => {
    if (!searchParams.companyName && !searchParams.stockCode) {
      setError('请输入公司名称或股票代码')
      return
    }

    setSearching(true)
    setError(null)
    setSearchResults([])

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
      const response = await fetch(`${apiUrl}/crawler/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(searchParams)
      })

      if (!response.ok) {
        throw new Error('搜索失败')
      }

      const data = await response.json()
      setSearchResults(data.results || [])
      
      if (data.results.length === 0) {
        setError('未找到相关财报')
      }

    } catch (err) {
      setError(err.message)
    } finally {
      setSearching(false)
    }
  }

  const handleDownload = async (report) => {
    setDownloading(prev => ({ ...prev, [report.url]: true }))
    setError(null)

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'
      const response = await fetch(`${apiUrl}/crawler/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportUrl: report.url,
          companyId: report.stockCode,
          companyName: report.company,
          reportPeriod: `${report.year} ${report.quarter ? 'Q' + report.quarter : ''}`.trim(),
          stockCode: report.stockCode,
          reportType: report.reportType
        })
      })

      if (!response.ok) {
        throw new Error('下载失败')
      }

      const data = await response.json()
      
      if (onReportSelect) {
        onReportSelect(data.data)
      }

      alert(`财报下载成功！\n提取到 ${data.data.metrics ? Object.keys(data.data.metrics).length : 0} 个财务指标`)

    } catch (err) {
      setError(`下载失败: ${err.message}`)
    } finally {
      setDownloading(prev => ({ ...prev, [report.url]: false }))
    }
  }

  const getSourceBadge = (source) => {
    const badges = {
      'cninfo': { text: '巨潮资讯', color: '#2563eb' },
      'sse': { text: '上交所', color: '#dc2626' },
      'szse': { text: '深交所', color: '#16a34a' },
      'csrc': { text: '证监会', color: '#9333ea' }
    }
    return badges[source] || { text: source, color: '#6b7280' }
  }

  return (
    <div className="report-searcher">
      <div className="search-form">
        <h3>🔍 财报搜索与抓取</h3>
        
        <div className="form-grid">
          <div className="form-group">
            <label>公司名称</label>
            <input
              type="text"
              placeholder="例如：苹果公司"
              value={searchParams.companyName}
              onChange={(e) => setSearchParams({ ...searchParams, companyName: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>股票代码</label>
            <input
              type="text"
              placeholder="例如：600000"
              value={searchParams.stockCode}
              onChange={(e) => setSearchParams({ ...searchParams, stockCode: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>年份</label>
            <input
              type="number"
              value={searchParams.year}
              onChange={(e) => setSearchParams({ ...searchParams, year: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>报告类型</label>
            <select
              value={searchParams.reportType}
              onChange={(e) => setSearchParams({ ...searchParams, reportType: e.target.value })}
            >
              <option value="annual">年度报告</option>
              <option value="q1">第一季度</option>
              <option value="interim">半年度</option>
              <option value="q3">第三季度</option>
            </select>
          </div>
        </div>

        <button
          className="search-button"
          onClick={handleSearch}
          disabled={searching}
        >
          {searching ? '搜索中...' : '🔍 搜索财报'}
        </button>
      </div>

      {error && (
        <div className="search-error">
          ⚠️ {error}
        </div>
      )}

      {searchResults.length > 0 && (
        <div className="search-results">
          <h4>搜索结果 ({searchResults.length})</h4>
          
          {searchResults.map((report, index) => (
            <div key={index} className="result-item">
              <div className="result-header">
                <div className="result-title">{report.title}</div>
                <div 
                  className="source-badge" 
                  style={{ backgroundColor: getSourceBadge(report.source).color }}
                >
                  {getSourceBadge(report.source).text}
                </div>
              </div>

              <div className="result-meta">
                <span>📅 {report.publishDate}</span>
                <span>📄 {report.format?.toUpperCase()}</span>
                <span>📦 {report.size}</span>
              </div>

              <div className="result-info">
                <span>公司: {report.company || report.stockCode}</span>
                <span>代码: {report.stockCode}</span>
                <span>期次: {report.year} {report.quarter ? `Q${report.quarter}` : '年报'}</span>
              </div>

              <div className="result-actions">
                <button
                  className="download-button"
                  onClick={() => handleDownload(report)}
                  disabled={downloading[report.url]}
                >
                  {downloading[report.url] ? '⏳ 下载中...' : '📥 下载并解析'}
                </button>
                <a
                  href={report.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="view-link"
                >
                  🔗 查看原文
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="data-sources">
        <h4>数据来源</h4>
        <div className="source-list">
          <span className="source-item">📊 巨潮资讯网 (cninfo.com.cn)</span>
          <span className="source-item">📈 上海证券交易所 (sse.com.cn)</span>
          <span className="source-item">📉 深圳证券交易所 (szse.cn)</span>
          <span className="source-item">🏛️ 中国证监会 (csrc.gov.cn)</span>
        </div>
      </div>
    </div>
  )
}

export default ReportSearcher
