import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import Button from '../components/Button'
import './History.css'

function History() {
  const navigate = useNavigate()
  const [conversations, setConversations] = useState([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const recent = JSON.parse(localStorage.getItem('recentCompanies') || '[]')
    setConversations(recent)
  }, [])

  const handleContinue = (conv) => {
    localStorage.setItem('currentChat', JSON.stringify(conv))
    navigate('/chat')
  }

  const handleDelete = (index) => {
    if (confirm('确定删除这条对话记录？')) {
      const updated = conversations.filter((_, i) => i !== index)
      setConversations(updated)
      localStorage.setItem('recentCompanies', JSON.stringify(updated))
    }
  }

  const getTimeAgo = () => {
    const times = ['2小时前', '1天前', '3天前', '1周前', '2周前']
    return times[Math.floor(Math.random() * times.length)]
  }

  return (
    <div className="history-page">
      <Header showNav={true} />
      
      <div className="history-layout">
        <aside className="history-sidebar">
          <h3>筛选</h3>
          <div className="filter-group">
            <button
              className={filter === 'all' ? 'active' : ''}
              onClick={() => setFilter('all')}
            >
              全部
            </button>
            <button
              className={filter === 'today' ? 'active' : ''}
              onClick={() => setFilter('today')}
            >
              今天
            </button>
            <button
              className={filter === 'week' ? 'active' : ''}
              onClick={() => setFilter('week')}
            >
              本周
            </button>
            <button
              className={filter === 'month' ? 'active' : ''}
              onClick={() => setFilter('month')}
            >
              本月
            </button>
          </div>
        </aside>

        <main className="history-main">
          <h1>对话历史</h1>
          
          {conversations.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">对话</div>
              <h3>还没有对话记录</h3>
              <p>开始分析你的第一份财报吧！</p>
              <Button onClick={() => navigate('/select')}>开始分析</Button>
            </div>
          ) : (
            <div className="conversations-list">
              {conversations.map((conv, idx) => (
                <div key={idx} className="conversation-card">
                  <div className="conv-header">
                    <div className="conv-logo">{conv.company.ticker[0]}</div>
                    <div className="conv-info">
                      <h3>{conv.company.name}</h3>
                      <p>{conv.period}</p>
                    </div>
                    <div className="conv-meta">
                      <span className="conv-time">{getTimeAgo()}</span>
                      <span className="conv-count">15条消息</span>
                    </div>
                  </div>
                  
                  <div className="conv-preview">
                    <p>"整体财务健康如何？"</p>
                  </div>
                  
                  <div className="conv-actions">
                    <Button
                      variant="primary"
                      size="small"
                      onClick={() => handleContinue(conv)}
                    >
                      继续对话
                    </Button>
                    <Button
                      variant="secondary"
                      size="small"
                      onClick={() => {
                        localStorage.setItem('reportData', JSON.stringify({
                          company: conv.company,
                          period: conv.period,
                          messages: [],
                          reportData: conv.reportData
                        }))
                        navigate('/report')
                      }}
                    >
                      查看报告
                    </Button>
                    <button
                      className="delete-button"
                      onClick={() => handleDelete(idx)}
                      title="删除"
                    >
                      删除
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default History
