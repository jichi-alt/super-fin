const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class APIService {
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'API request failed');
      }

      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  async sendMessage(conversationId, message, companyId, companyName, reportPeriod, userId = 'default') {
    return this.request('/chat/message', {
      method: 'POST',
      body: JSON.stringify({
        conversationId,
        message,
        companyId,
        companyName,
        reportPeriod,
        userId
      })
    });
  }

  async getConversation(conversationId) {
    return this.request(`/chat/conversation/${conversationId}`);
  }

  async uploadFile(file, companyId, reportPeriod) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('companyId', companyId);
    formData.append('reportPeriod', reportPeriod);

    const url = `${API_BASE_URL}/upload/file`;
    
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Upload failed');
    }

    return await response.json();
  }

  async uploadPDF(file, companyId, reportPeriod) {
    return this.uploadFile(file, companyId, reportPeriod);
  }

  async uploadTextData(companyId, reportPeriod, textData) {
    return this.request('/upload/text', {
      method: 'POST',
      body: JSON.stringify({
        companyId,
        reportPeriod,
        textData
      })
    });
  }

  async generateReport(conversationId, title) {
    return this.request('/report/generate', {
      method: 'POST',
      body: JSON.stringify({
        conversationId,
        title
      })
    });
  }

  async getReport(reportId) {
    return this.request(`/report/${reportId}`);
  }

  getReportPDFUrl(reportId) {
    return `${API_BASE_URL}/report/${reportId}/pdf`;
  }

  getReportMarkdownUrl(reportId) {
    return `${API_BASE_URL}/report/${reportId}/markdown`;
  }

  async getCompanies() {
    return this.request('/company/list');
  }

  async getCompany(companyId) {
    return this.request(`/company/${companyId}`);
  }

  async getUserPreferences(userId = 'default') {
    return this.request(`/preferences/${userId}`);
  }

  async updateUserPreferences(userId = 'default', preferences) {
    return this.request(`/preferences/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(preferences)
    });
  }

  async getLearnedPreferences(userId = 'default') {
    return this.request(`/preferences/${userId}/learned`);
  }

  async checkHealth() {
    const url = `${API_BASE_URL.replace('/api', '')}/api/health`;
    const response = await fetch(url);
    return await response.json();
  }

  async searchReports(query) {
    return this.request('/crawler/search', {
      method: 'POST',
      body: JSON.stringify(query)
    });
  }

  async downloadReport(reportData) {
    return this.request('/crawler/download', {
      method: 'POST',
      body: JSON.stringify(reportData)
    });
  }

  async getCrawledReports(filters = {}) {
    const params = new URLSearchParams(filters);
    return this.request(`/crawler/reports?${params}`);
  }
}

export default new APIService();
