import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import Button from '../components/Button'
import './LandingPage.css'

function LandingPage() {
  const navigate = useNavigate()

  const features = [
    {
      number: '01',
      title: '对话式分析',
      description: '像聊天一样提问，AI实时解答财报问题，告别复杂的数据报表'
    },
    {
      number: '02',
      title: '个性化记忆',
      description: '系统记住你的分析偏好和风险敏感点，每次对话都更懂你'
    },
    {
      number: '03',
      title: '智能报告',
      description: '对话自动整理成专业研究报告，一键导出PDF或Markdown'
    }
  ]

  return (
    <div className="landing-page">
      <Header />
      
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">与财报对话，让数据开口说话</h1>
          <p className="hero-subtitle">
            用自然语言理解财报，AI记住你的偏好，打造专属的财务分析助手
          </p>
          
          <div className="hero-actions">
            <Button 
              variant="accent" 
              size="large" 
              onClick={() => navigate('/select')}
            >
              选择公司分析
            </Button>
            <Button 
              variant="primary" 
              size="large"
              onClick={() => navigate('/search')}
            >
              🔍 搜索财报
            </Button>
            <Button 
              variant="primary" 
              size="large"
              onClick={() => navigate('/upload')}
            >
              📤 上传财报
            </Button>
            <Button 
              variant="secondary" 
              size="large"
              onClick={() => {
                document.querySelector('.features-section').scrollIntoView({ 
                  behavior: 'smooth' 
                })
              }}
            >
              了解更多
            </Button>
          </div>

          <div className="hero-visual">
            <div className="chat-preview">
              <div className="preview-label">实时对话演示</div>
              <div className="chat-bubble user-bubble">整体财务健康如何？</div>
              <div className="chat-bubble ai-bubble">
                根据财报数据，公司财务健康状况良好...
                <span className="citation">[1]</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-number">{feature.number}</div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
              <button 
                className="feature-action"
                onClick={() => navigate('/select')}
              >
                开始体验
              </button>
            </div>
          ))}
        </div>
      </section>

      <footer className="landing-footer">
        <p>© 2024 智能财报对话系统</p>
      </footer>
    </div>
  )
}

export default LandingPage
