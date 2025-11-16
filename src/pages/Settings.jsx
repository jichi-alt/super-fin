import { useState } from 'react'
import Header from '../components/Header'
import Button from '../components/Button'
import './Settings.css'

function Settings() {
  const [activeTab, setActiveTab] = useState('preferences')
  const [preferences, setPreferences] = useState({
    perspective: 'investor',
    riskTolerance: 50,
    metrics: ['roe', 'cashflow', 'revenue'],
    conversationStyle: 'detailed'
  })

  const handleSave = () => {
    localStorage.setItem('userPreferences', JSON.stringify(preferences))
    alert('偏好设置已保存！')
  }

  return (
    <div className="settings-page">
      <Header showNav={true} />
      
      <div className="settings-layout">
        <aside className="settings-sidebar">
          <nav className="settings-nav">
            <button
              className={activeTab === 'profile' ? 'active' : ''}
              onClick={() => setActiveTab('profile')}
            >
              个人资料
            </button>
            <button
              className={activeTab === 'preferences' ? 'active' : ''}
              onClick={() => setActiveTab('preferences')}
            >
              分析偏好
            </button>
            <button
              className={activeTab === 'risk' ? 'active' : ''}
              onClick={() => setActiveTab('risk')}
            >
              风险设置
            </button>
            <button
              className={activeTab === 'learning' ? 'active' : ''}
              onClick={() => setActiveTab('learning')}
            >
              AI学习偏好
            </button>
          </nav>
        </aside>

        <main className="settings-content">
          {activeTab === 'profile' && (
            <div className="settings-section">
              <h2>个人资料</h2>
              <div className="form-group">
                <label>用户名</label>
                <input type="text" placeholder="请输入用户名" />
              </div>
              <div className="form-group">
                <label>邮箱</label>
                <input type="email" value="user@example.com" disabled />
              </div>
              <div className="form-group">
                <label>注册时间</label>
                <input type="text" value="2024年11月1日" disabled />
              </div>
              <Button onClick={handleSave}>保存更改</Button>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="settings-section">
              <h2>分析偏好设置</h2>
              
              <div className="form-group">
                <label>选择你的分析视角</label>
                <p className="form-hint">影响AI回答的侧重点</p>
                
                <div className="radio-group">
                  <label className="radio-option">
                    <input
                      type="radio"
                      name="perspective"
                      value="investor"
                      checked={preferences.perspective === 'investor'}
                      onChange={(e) => setPreferences({...preferences, perspective: e.target.value})}
                    />
                    <div className="radio-content">
                      <strong>投资者视角</strong>
                      <span>关注：估值、增长潜力、股息</span>
                    </div>
                  </label>
                  
                  <label className="radio-option">
                    <input
                      type="radio"
                      name="perspective"
                      value="analyst"
                      checked={preferences.perspective === 'analyst'}
                      onChange={(e) => setPreferences({...preferences, perspective: e.target.value})}
                    />
                    <div className="radio-content">
                      <strong>金融分析师视角</strong>
                      <span>关注：财务比率、勾稽关系、行业对标</span>
                    </div>
                  </label>
                  
                  <label className="radio-option">
                    <input
                      type="radio"
                      name="perspective"
                      value="corporate"
                      checked={preferences.perspective === 'corporate'}
                      onChange={(e) => setPreferences({...preferences, perspective: e.target.value})}
                    />
                    <div className="radio-content">
                      <strong>企业财务视角</strong>
                      <span>关注：成本结构、预算对比、流动性管理</span>
                    </div>
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label>默认关注的财务指标</label>
                <div className="checkbox-group">
                  {[
                    { value: 'roe', label: 'ROE（净资产收益率）' },
                    { value: 'cashflow', label: '现金流' },
                    { value: 'revenue', label: '营收增长率' },
                    { value: 'pe', label: '市盈率（P/E）' },
                    { value: 'pb', label: '市净率（P/B）' },
                    { value: 'debt', label: '资产负债率' },
                    { value: 'gross', label: '毛利率' },
                    { value: 'net', label: '净利率' }
                  ].map(metric => (
                    <label key={metric.value} className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={preferences.metrics.includes(metric.value)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setPreferences({...preferences, metrics: [...preferences.metrics, metric.value]})
                          } else {
                            setPreferences({...preferences, metrics: preferences.metrics.filter(m => m !== metric.value)})
                          }
                        }}
                      />
                      <span>{metric.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>对话风格偏好</label>
                <div className="radio-group">
                  <label className="radio-option">
                    <input
                      type="radio"
                      name="style"
                      value="detailed"
                      checked={preferences.conversationStyle === 'detailed'}
                      onChange={(e) => setPreferences({...preferences, conversationStyle: e.target.value})}
                    />
                    <span>详细解释（适合学习）</span>
                  </label>
                  <label className="radio-option">
                    <input
                      type="radio"
                      name="style"
                      value="concise"
                      checked={preferences.conversationStyle === 'concise'}
                      onChange={(e) => setPreferences({...preferences, conversationStyle: e.target.value})}
                    />
                    <span>简洁要点（快速浏览）</span>
                  </label>
                  <label className="radio-option">
                    <input
                      type="radio"
                      name="style"
                      value="expert"
                      checked={preferences.conversationStyle === 'expert'}
                      onChange={(e) => setPreferences({...preferences, conversationStyle: e.target.value})}
                    />
                    <span>专业深度（专家模式）</span>
                  </label>
                </div>
              </div>

              <Button onClick={handleSave}>保存设置</Button>
            </div>
          )}

          {activeTab === 'risk' && (
            <div className="settings-section">
              <h2>风险敏感度设置</h2>
              
              <div className="form-group">
                <label>你的风险容忍度</label>
                <div className="slider-container">
                  <span>保守</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={preferences.riskTolerance}
                    onChange={(e) => setPreferences({...preferences, riskTolerance: parseInt(e.target.value)})}
                    className="risk-slider"
                  />
                  <span>激进</span>
                </div>
                <p className="slider-value">当前：{
                  preferences.riskTolerance < 33 ? '保守' :
                  preferences.riskTolerance < 66 ? '中等' : '激进'
                }</p>
              </div>

              <div className="form-group">
                <label>风险类型关注</label>
                <div className="checkbox-group">
                  <label className="checkbox-option">
                    <input type="checkbox" defaultChecked />
                    <div>
                      <strong>债务风险</strong>
                      <span className="option-hint">（杠杆率、利息覆盖）</span>
                    </div>
                  </label>
                  <label className="checkbox-option">
                    <input type="checkbox" defaultChecked />
                    <div>
                      <strong>流动性风险</strong>
                      <span className="option-hint">（短期偿债能力）</span>
                    </div>
                  </label>
                  <label className="checkbox-option">
                    <input type="checkbox" defaultChecked />
                    <div>
                      <strong>经营风险</strong>
                      <span className="option-hint">（利润波动、市场竞争）</span>
                    </div>
                  </label>
                </div>
              </div>

              <Button onClick={handleSave}>保存设置</Button>
            </div>
          )}

          {activeTab === 'learning' && (
            <div className="settings-section">
              <h2>系统已学习的偏好</h2>
              
              <div className="learning-stats">
                <p>基于你的 <strong>23 次对话</strong>，系统学习到：</p>
                
                <div className="learning-section">
                  <h3>分析焦点</h3>
                  <div className="tag-cloud">
                    <span className="tag">现金流分析</span>
                    <span className="tag">债务结构</span>
                    <span className="tag">ROE分解</span>
                  </div>
                </div>

                <div className="learning-section">
                  <h3>提问习惯</h3>
                  <ul>
                    <li>喜欢对比分析（vs去年）</li>
                    <li>关注同比变化趋势</li>
                    <li>经常询问管理层观点</li>
                  </ul>
                </div>

                <div className="learning-section">
                  <h3>行业偏好</h3>
                  <div className="tag-cloud">
                    <span className="tag">科技行业</span>
                    <span className="tag">消费品</span>
                  </div>
                </div>

                <Button variant="secondary">清除学习数据</Button>
                <p className="form-hint">注意：清除后需要重新学习</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default Settings
