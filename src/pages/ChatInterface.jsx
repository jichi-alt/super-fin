import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import Button from '../components/Button'
import quickPromptsData from '../data/quickPrompts.json'
import api from '../services/api'
import './ChatInterface.css'

function ChatInterface() {
  const navigate = useNavigate()
  const [chatData, setChatData] = useState(null)
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [conversationId, setConversationId] = useState(null)
  const [expandedCategories, setExpandedCategories] = useState([0, 1])
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    const stored = localStorage.getItem('currentChat')
    if (!stored) {
      navigate('/select')
      return
    }
    
    const data = JSON.parse(stored)
    setChatData(data)
    
    // 初始化欢迎消息
    const welcomeMsg = {
      type: 'ai',
      content: `你好！我是你的财报分析助手。\n\n我们现在分析的是 **${data.company.name}** 的 **${data.period}** 财报。${data.uploadedFiles?.length > 0 ? `\n\n已加载 ${data.uploadedFiles.length} 个上传文件，我将基于这些文件为你提供分析。` : ''}\n\n你可以：\n• 点击左侧的快速问题开始\n• 或者直接输入你想了解的内容\n\n我会基于财报数据回答你的问题，并标注数据来源。`,
      citations: [],
      timestamp: new Date().toISOString()
    }
    setMessages([welcomeMsg])
    
    // 聚焦输入框
    setTimeout(() => inputRef.current?.focus(), 500)
  }, [navigate])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async (text = inputValue) => {
    if (!text.trim() || isLoading) return

    const userMessage = {
      type: 'user',
      content: text,
      timestamp: new Date().toISOString()
    }
    
    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)
    setIsTyping(true)
    setError(null)

    try {
      // 调用真实 API
      const response = await api.sendMessage(
        conversationId,
        text,
        chatData.company.id,
        chatData.company.name,
        chatData.period,
        'default'
      )

      // 更新会话 ID
      if (!conversationId && response.conversationId) {
        setConversationId(response.conversationId)
      }

      // 添加 AI 响应
      const aiMessage = {
        type: 'ai',
        content: response.response || response.message || '抱歉，我无法处理这个问题。',
        citations: response.citations || [],
        timestamp: new Date().toISOString()
      }
      
      setMessages(prev => [...prev, aiMessage])
    } catch (error) {
      console.error('Error sending message:', error)
      setError(error.message || '发送消息失败，请重试')
      
      // 添加错误提示消息
      const errorMessage = {
        type: 'ai',
        content: `抱歉，发生了错误：${error.message || '网络连接失败'}\n\n请检查后端服务是否正常运行，或稍后重试。`,
        citations: [],
        isError: true,
        timestamp: new Date().toISOString()
      }
      
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
      setIsTyping(false)
      inputRef.current?.focus()
    }
  }

  const handleQuickPrompt = (question) => {
    handleSendMessage(question)
  }

  const toggleCategory = (index) => {
    setExpandedCategories(prev =>
      prev.includes(index)
        ? prev.filter(i => i !== index)
        : [...prev, index]
    )
  }

  const handleGenerateReport = () => {
    const conversationData = {
      company: chatData.company,
      period: chatData.period,
      messages: messages.filter(m => m.type !== 'ai' || !m.content.includes('欢迎')),
      reportData: chatData.reportData
    }
    localStorage.setItem('reportData', JSON.stringify(conversationData))
    navigate('/report')
  }

  if (!chatData) return null

  return (
    <div className="chat-interface">
      <Header 
        showNav={true} 
        currentCompany={{ 
          name: chatData.company.name, 
          period: chatData.period 
        }} 
      />

      <div className="chat-layout">
        <aside className="chat-sidebar-left">
          <div className="current-report-card">
            <h4>当前分析</h4>
            <div className="report-info">
              <div className="report-logo">{chatData.company.ticker[0]}</div>
              <div className="report-details">
                <div className="report-name">{chatData.company.name}</div>
                <div className="report-ticker">{chatData.company.ticker}</div>
                <div className="report-period">{chatData.period}</div>
              </div>
            </div>
            <Button 
              variant="secondary" 
              size="small"
              onClick={() => navigate('/select')}
            >
              更换财报
            </Button>
          </div>

          <div className="quick-prompts">
            <h4>快速开始</h4>
            {quickPromptsData.categories.map((category, idx) => (
              <div key={idx} className="prompt-category">
                <button
                  className="category-header"
                  onClick={() => toggleCategory(idx)}
                >
                  <span className="category-name">{category.name}</span>
                  <span className="category-toggle">
                    {expandedCategories.includes(idx) ? '−' : '+'}
                  </span>
                </button>
                {expandedCategories.includes(idx) && (
                  <div className="category-questions">
                    {category.questions.map((question, qIdx) => (
                      <button
                        key={qIdx}
                        className="prompt-question"
                        onClick={() => handleQuickPrompt(question)}
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </aside>

        <main className="chat-main">
          <div className="chat-actions">
            <Button
              variant="primary"
              size="small"
              onClick={handleGenerateReport}
              disabled={messages.length < 3}
            >
              生成报告
            </Button>
            <Button
              variant="secondary"
              size="small"
              onClick={() => {
                if (confirm('确定清空本次对话？')) {
                  setMessages([messages[0]])
                }
              }}
            >
              清空对话
            </Button>
          </div>

          <div className="messages-container">
            {messages.map((msg, idx) => (
              <div key={idx} className={`message ${msg.type}-message`}>
                {msg.type === 'ai' && <div className="message-avatar">AI</div>}
                <div className="message-bubble">
                  <div className="message-content">
                    {msg.content.split('\n').map((line, i) => {
                      if (line.startsWith('•')) {
                        return <li key={i} className="bullet-point">{line.substring(1)}</li>
                      }
                      if (line.includes('**')) {
                        const parts = line.split('**')
                        return (
                          <p key={i}>
                            {parts.map((part, j) => 
                              j % 2 === 1 ? <strong key={j}>{part}</strong> : part
                            )}
                          </p>
                        )
                      }
                      return line ? <p key={i}>{line}</p> : <br key={i} />
                    })}
                    {msg.citations?.map((cit, citIdx) => (
                      <span key={citIdx} className="citation-badge" title={cit.content}>
                        [{cit.id}]
                      </span>
                    ))}
                  </div>
                  {msg.type === 'ai' && (
                    <div className="message-actions">
                      <button title="有帮助">有帮助</button>
                      <button title="复制">复制</button>
                      {msg.citations?.length > 0 && <button title="查看引用">查看引用</button>}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="message ai-message">
                <div className="message-avatar">AI</div>
                <div className="message-bubble typing-indicator">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="input-area">
            {error && (
              <div className="error-banner">
                <span className="error-icon">⚠️</span>
                <span className="error-text">{error}</span>
                <button 
                  className="error-dismiss"
                  onClick={() => setError(null)}
                >
                  ✕
                </button>
              </div>
            )}
            <div className="input-wrapper">
              <textarea
                ref={inputRef}
                className="chat-input"
                placeholder={isLoading ? "AI 正在思考..." : "向AI提问关于财报的问题... (Enter发送，Shift+Enter换行)"}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSendMessage()
                  }
                }}
                rows={3}
                disabled={isLoading}
              />
              <button
                className="send-button"
                onClick={() => handleSendMessage()}
                disabled={!inputValue.trim() || isLoading}
                title={isLoading ? "AI 正在回复..." : "发送消息"}
              >
                {isLoading ? '⏳' : '→'}
              </button>
            </div>
            <div className="input-hints">
              <span className="hint-item">💡 试试点击左侧的快速问题</span>
              {chatData?.uploadedFiles?.length > 0 && (
                <span className="hint-item">📁 已加载 {chatData.uploadedFiles.length} 个文件</span>
              )}
            </div>
          </div>
        </main>

        <aside className="chat-sidebar-right">
          <div className="sidebar-panel">
            <h4>数据来源</h4>
            <p className="panel-placeholder">AI回复中的数据引用将在这里显示</p>
          </div>

          <div className="sidebar-panel">
            <h4>关键发现</h4>
            <div className="insights-list">
              <div className="insight-item positive">现金流充裕</div>
              <div className="insight-item positive">ROE表现优异</div>
              <div className="insight-item warning">毛利率小幅下降</div>
            </div>
            <p className="panel-note">（基于本次对话）</p>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default ChatInterface
