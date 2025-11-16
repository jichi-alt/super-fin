import { useNavigate } from 'react-router-dom'
import './Header.css'

function Header({ showNav = false, currentCompany = null }) {
  const navigate = useNavigate()

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-left">
          <button className="logo-button" onClick={() => navigate('/')}>
            <span className="logo-mark"></span>
            <span className="logo-text">智能财报对话</span>
          </button>
          {currentCompany && (
            <div className="current-analysis">
              <span className="company-badge">
                {currentCompany.name} - {currentCompany.period}
              </span>
            </div>
          )}
        </div>
        
        {showNav && (
          <nav className="header-nav">
            <button onClick={() => navigate('/')}>首页</button>
            <button onClick={() => navigate('/select')}>选择公司</button>
            <button onClick={() => navigate('/search')}>🔍 搜索财报</button>
            <button onClick={() => navigate('/upload')}>📤 上传财报</button>
            <button onClick={() => navigate('/history')}>历史</button>
            <button onClick={() => navigate('/settings')}>设置</button>
          </nav>
        )}
      </div>
    </header>
  )
}

export default Header
