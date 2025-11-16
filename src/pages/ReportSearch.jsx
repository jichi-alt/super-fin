import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import api from '../services/api';
import './ReportSearch.css';

function ReportSearch() {
  const navigate = useNavigate();
  
  // 搜索表单状态
  const [searchForm, setSearchForm] = useState({
    companyName: '',
    stockCode: '',
    year: new Date().getFullYear().toString(),
    quarter: '',
    reportType: ''
  });

  // 搜索状态
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  // 下载状态
  const [downloadingIds, setDownloadingIds] = useState(new Set());
  const [downloadedReports, setDownloadedReports] = useState([]);

  // 错误状态
  const [error, setError] = useState(null);

  // 处理搜索表单变化
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // 执行搜索
  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchForm.companyName && !searchForm.stockCode) {
      setError('请至少输入公司名称或股票代码');
      return;
    }

    setIsSearching(true);
    setError(null);
    setHasSearched(true);

    try {
      const query = {
        companyName: searchForm.companyName || undefined,
        stockCode: searchForm.stockCode || undefined,
        year: searchForm.year ? parseInt(searchForm.year) : undefined,
        quarter: searchForm.quarter ? parseInt(searchForm.quarter) : undefined,
        reportType: searchForm.reportType || undefined
      };

      const response = await api.searchReports(query);
      
      if (response.success) {
        setSearchResults(response.results || []);
      } else {
        setError('搜索失败，请重试');
      }
    } catch (err) {
      console.error('搜索错误:', err);
      setError(err.message || '搜索失败，请检查网络连接');
    } finally {
      setIsSearching(false);
    }
  };

  // 下载财报
  const handleDownload = async (report) => {
    const reportId = `${report.stockCode}-${report.year}-${report.quarter || 'annual'}`;
    
    setDownloadingIds(prev => new Set(prev).add(reportId));
    setError(null);

    try {
      const response = await api.downloadReport({
        reportUrl: report.downloadUrl,
        companyId: report.stockCode,
        companyName: report.companyName,
        reportPeriod: `${report.year} ${report.quarter ? 'Q' + report.quarter : '年报'}`,
        stockCode: report.stockCode,
        reportType: report.reportType
      });

      if (response.success) {
        setDownloadedReports(prev => [...prev, {
          ...report,
          ...response.data,
          downloadTime: new Date().toISOString()
        }]);
        
        // 提示成功
        alert(`✅ 财报下载成功！\n文件名: ${response.data.fileName}\n已提取 ${Object.keys(response.data.metrics || {}).length} 个财务指标`);
      } else {
        throw new Error(response.error || '下载失败');
      }
    } catch (err) {
      console.error('下载错误:', err);
      setError(`下载失败: ${err.message}`);
    } finally {
      setDownloadingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(reportId);
        return newSet;
      });
    }
  };

  // 使用已下载的报告开始对话
  const handleStartChat = (report) => {
    navigate('/chat', {
      state: {
        company: {
          id: report.stockCode,
          name: report.companyName,
          ticker: report.stockCode
        },
        reportPeriod: `${report.year} ${report.quarter ? 'Q' + report.quarter : '年报'}`,
        downloadedReport: report
      }
    });
  };

  // 获取当前年份的前5年
  const yearOptions = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - i);

  return (
    <div className="report-search">
      <Header showNav={true} />
      
      <div className="search-container">
        <div className="search-header">
          <h1>🔍 财报搜索与获取</h1>
          <p>从公开数据源搜索并下载上市公司财务报告</p>
        </div>

        {/* 搜索表单 */}
        <form className="search-form" onSubmit={handleSearch}>
          <div className="form-row">
            <div className="form-group">
              <label>公司名称</label>
              <input
                type="text"
                name="companyName"
                placeholder="例如：苹果公司"
                value={searchForm.companyName}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label>股票代码</label>
              <input
                type="text"
                name="stockCode"
                placeholder="例如：AAPL、600519"
                value={searchForm.stockCode}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>年份</label>
              <select
                name="year"
                value={searchForm.year}
                onChange={handleInputChange}
              >
                <option value="">全部</option>
                {yearOptions.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>季度</label>
              <select
                name="quarter"
                value={searchForm.quarter}
                onChange={handleInputChange}
              >
                <option value="">全部</option>
                <option value="1">第一季度</option>
                <option value="2">第二季度</option>
                <option value="3">第三季度</option>
                <option value="4">第四季度</option>
              </select>
            </div>

            <div className="form-group">
              <label>报告类型</label>
              <select
                name="reportType"
                value={searchForm.reportType}
                onChange={handleInputChange}
              >
                <option value="">全部</option>
                <option value="annual">年度报告</option>
                <option value="quarterly">季度报告</option>
                <option value="interim">中期报告</option>
              </select>
            </div>
          </div>

          <button 
            type="submit" 
            className="search-btn"
            disabled={isSearching}
          >
            {isSearching ? '搜索中...' : '🔍 搜索财报'}
          </button>
        </form>

        {/* 错误提示 */}
        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            <span>{error}</span>
            <button onClick={() => setError(null)}>✕</button>
          </div>
        )}

        {/* 搜索结果 */}
        {hasSearched && (
          <div className="search-results">
            <div className="results-header">
              <h2>搜索结果</h2>
              <span className="results-count">
                找到 {searchResults.length} 条结果
              </span>
            </div>

            {searchResults.length === 0 ? (
              <div className="no-results">
                <div className="no-results-icon">📭</div>
                <h3>未找到相关财报</h3>
                <p>试试调整搜索条件，或者检查公司名称/股票代码是否正确</p>
              </div>
            ) : (
              <div className="results-grid">
                {searchResults.map((report, index) => {
                  const reportId = `${report.stockCode}-${report.year}-${report.quarter || 'annual'}`;
                  const isDownloading = downloadingIds.has(reportId);
                  const isDownloaded = downloadedReports.some(r => 
                    r.stockCode === report.stockCode && 
                    r.year === report.year && 
                    r.quarter === report.quarter
                  );

                  return (
                    <div key={index} className="report-card">
                      <div className="report-header">
                        <div className="report-icon">📊</div>
                        <div className="report-title-section">
                          <h3 className="report-company">{report.companyName}</h3>
                          <span className="report-code">{report.stockCode}</span>
                        </div>
                      </div>

                      <div className="report-body">
                        <div className="report-info">
                          <div className="info-item">
                            <span className="info-label">报告期:</span>
                            <span className="info-value">
                              {report.year} 年 {report.quarter ? `Q${report.quarter}` : '年报'}
                            </span>
                          </div>
                          
                          <div className="info-item">
                            <span className="info-label">类型:</span>
                            <span className="info-value">
                              {report.reportType === 'annual' ? '年度报告' : 
                               report.reportType === 'quarterly' ? '季度报告' : 
                               report.reportType === 'interim' ? '中期报告' : 
                               report.reportType || '财务报告'}
                            </span>
                          </div>

                          {report.publishDate && (
                            <div className="info-item">
                              <span className="info-label">发布日期:</span>
                              <span className="info-value">
                                {new Date(report.publishDate).toLocaleDateString('zh-CN')}
                              </span>
                            </div>
                          )}

                          {report.source && (
                            <div className="info-item">
                              <span className="info-label">数据源:</span>
                              <span className="info-value source-badge">
                                {report.source}
                              </span>
                            </div>
                          )}
                        </div>

                        {report.title && (
                          <div className="report-title-text">
                            {report.title}
                          </div>
                        )}
                      </div>

                      <div className="report-footer">
                        {isDownloaded ? (
                          <button 
                            className="action-btn start-chat-btn"
                            onClick={() => handleStartChat(
                              downloadedReports.find(r => 
                                r.stockCode === report.stockCode && 
                                r.year === report.year && 
                                r.quarter === report.quarter
                              )
                            )}
                          >
                            ✅ 已下载 - 开始分析
                          </button>
                        ) : (
                          <button
                            className="action-btn download-btn"
                            onClick={() => handleDownload(report)}
                            disabled={isDownloading}
                          >
                            {isDownloading ? '⏳ 下载中...' : '⬇️ 下载财报'}
                          </button>
                        )}
                        
                        {report.downloadUrl && (
                          <a
                            href={report.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="action-btn view-online-btn"
                          >
                            🔗 在线查看
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 已下载的报告 */}
        {downloadedReports.length > 0 && (
          <div className="downloaded-section">
            <h2>📥 已下载的财报 ({downloadedReports.length})</h2>
            <div className="downloaded-list">
              {downloadedReports.map((report, index) => (
                <div key={index} className="downloaded-item">
                  <div className="downloaded-icon">✅</div>
                  <div className="downloaded-info">
                    <h4>{report.companyName}</h4>
                    <p>{report.year} {report.quarter ? `Q${report.quarter}` : '年报'}</p>
                    <p className="downloaded-metrics">
                      已提取 {Object.keys(report.metrics || {}).length} 个财务指标
                    </p>
                  </div>
                  <button
                    className="start-analysis-btn"
                    onClick={() => handleStartChat(report)}
                  >
                    开始分析 →
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 使用提示 */}
        {!hasSearched && (
          <div className="tips-section">
            <h3>💡 使用提示</h3>
            <ul className="tips-list">
              <li>
                <strong>精确搜索：</strong>输入完整的公司名称或股票代码，可以获得更准确的结果
              </li>
              <li>
                <strong>支持的数据源：</strong>巨潮资讯网、上交所、深交所等主流财报披露平台
              </li>
              <li>
                <strong>下载后分析：</strong>下载财报后，系统会自动提取关键财务指标，方便 AI 分析
              </li>
              <li>
                <strong>历史数据：</strong>支持查询近5年的财务报告，包括年报和季报
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default ReportSearch;
