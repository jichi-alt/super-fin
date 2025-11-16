import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import Button from '../components/Button'
import './ReportPreview.css'

function ReportPreview() {
  const navigate = useNavigate()
  const [reportData, setReportData] = useState(null)
  const [reportTitle, setReportTitle] = useState('')
  const [isEditingTitle, setIsEditingTitle] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('reportData')
    if (!stored) {
      navigate('/chat')
      return
    }
    
    const data = JSON.parse(stored)
    setReportData(data)
    setReportTitle(`${data.company.name} 财务分析报告 - ${data.period}`)
  }, [navigate])

  const handleExportPDF = () => {
    alert('PDF导出功能（演示版本）\n\n实际版本将生成专业PDF报告')
  }

  const handleExportMarkdown = () => {
    const markdown = generateMarkdown()
    const blob = new Blob([markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${reportData.company.ticker}_${reportData.period}_Report.md`
    a.click()
  }

  const generateMarkdown = () => {
    if (!reportData) return ''
    
    let md = `# ${reportTitle}\n\n`
    md += `**生成时间**: ${new Date().toLocaleDateString('zh-CN')}\n\n`
    md += `---\n\n`
    md += `## 执行摘要\n\n`
    md += `本报告基于与AI的对话分析，针对${reportData.company.name} ${reportData.period}财报进行深入研究。\n\n`
    
    md += `## 对话记录\n\n`
    reportData.messages.forEach((msg, idx) => {
      if (msg.type === 'user') {
        md += `### Q${Math.floor(idx/2) + 1}: ${msg.content}\n\n`
      } else {
        md += `**A**: ${msg.content}\n\n`
      }
    })
    
    md += `---\n\n`
    md += `*本报告由智能财报对话系统自动生成*\n`
    
    return md
  }

  if (!reportData) return null

  return (
    <div className="report-preview">
      <Header showNav={true} />
      
      <div className="report-header">
        <Button
          variant="secondary"
          size="small"
          onClick={() => navigate('/chat')}
        >
          ← 返回对话
        </Button>
        
        <div className="report-title-section">
          {isEditingTitle ? (
            <input
              type="text"
              className="title-input"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              onBlur={() => setIsEditingTitle(false)}
              onKeyDown={(e) => e.key === 'Enter' && setIsEditingTitle(false)}
              autoFocus
            />
          ) : (
            <h1 
              className="report-title" 
              onClick={() => setIsEditingTitle(true)}
            >
              {reportTitle}
            </h1>
          )}
        </div>
        
        <div className="export-actions">
          <Button
            variant="primary"
            size="small"
            onClick={handleExportPDF}
          >
            导出PDF
          </Button>
          <Button
            variant="secondary"
            size="small"
            onClick={handleExportMarkdown}
          >
            导出Markdown
          </Button>
        </div>
      </div>

      <div className="report-content">
        <div className="report-section cover-section">
          <div className="cover-logo">{reportData.company.ticker[0]}</div>
          <h1 className="cover-title">{reportData.company.name}</h1>
          <h2 className="cover-subtitle">财务分析报告</h2>
          <p className="cover-period">{reportData.period}</p>
          <p className="cover-date">生成时间：{new Date().toLocaleDateString('zh-CN')}</p>
        </div>

        <div className="report-section">
          <h2 className="section-title">执行摘要</h2>
          <div className="section-content">
            <p>本报告基于与AI的对话分析，针对{reportData.company.name} {reportData.period}财报进行深入研究。</p>
            
            <h3>核心发现：</h3>
            <ul>
              <li>公司整体财务健康状况良好，营收稳步增长</li>
              <li>现金流充裕，流动性风险较低</li>
              <li>盈利能力保持在行业领先水平</li>
              <li>需关注成本管控和毛利率变化</li>
            </ul>
            
            <div className="rating-badge">总体评估：A级 / 优秀</div>
          </div>
        </div>

        <div className="report-section">
          <h2 className="section-title">对话记录</h2>
          <div className="section-content">
            {reportData.messages.map((msg, idx) => (
              <div key={idx} className="conversation-item">
                {msg.type === 'user' ? (
                  <div className="qa-block">
                    <h4 className="question-label">Q{Math.floor(idx/2) + 1}: {msg.content}</h4>
                  </div>
                ) : (
                  <div className="answer-block">
                    <div className="answer-content">
                      {msg.content.split('\n').map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="report-section">
          <h2 className="section-title">关键发现</h2>
          <div className="section-content">
            <div className="findings-category">
              <h3>盈利能力</h3>
              <div className="finding-item positive">ROE表现优异，显著高于行业平均</div>
              <div className="finding-item positive">净利率保持稳定</div>
              <div className="finding-item warning">毛利率略有下降</div>
            </div>
            
            <div className="findings-category">
              <h3>流动性与偿债能力</h3>
              <div className="finding-item positive">经营活动现金流健康</div>
              <div className="finding-item positive">短期偿债能力充足</div>
            </div>
            
            <div className="findings-category">
              <h3>成长性</h3>
              <div className="finding-item positive">营收同比保持增长</div>
              <div className="finding-item neutral">增速略低于历史水平</div>
            </div>
          </div>
        </div>

        <div className="report-section">
          <h2 className="section-title">风险提示</h2>
          <div className="section-content">
            <div className="risk-item">
              <h4>1. 成本压力增加</h4>
              <p>毛利率同比下降，可能反映供应链成本上升或产品组合变化。</p>
            </div>
            <div className="risk-item">
              <h4>2. 增长放缓迹象</h4>
              <p>营收增速低于历史平均水平，需关注后续季度表现。</p>
            </div>
          </div>
        </div>

        <div className="report-footer">
          <p>本报告由智能财报对话系统自动生成</p>
          <p>生成时间：{new Date().toLocaleString('zh-CN')}</p>
          <p className="disclaimer">
            免责声明：本报告基于AI分析生成，仅供参考，不构成投资建议。
          </p>
        </div>
      </div>
    </div>
  )
}

export default ReportPreview
