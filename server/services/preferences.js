import db from '../database/init.js';

export function getUserPreferences(userId) {
  const stmt = db.prepare(`
    SELECT * FROM user_preferences WHERE user_id = ?
  `);
  
  let prefs = stmt.get(userId);
  
  if (!prefs) {
    prefs = createDefaultPreferences(userId);
  }
  
  return prefs;
}

export function createDefaultPreferences(userId) {
  const stmt = db.prepare(`
    INSERT INTO user_preferences (user_id, perspective, focus_metrics, conversation_style, risk_tolerance, risk_types)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  
  const defaultMetrics = JSON.stringify(['ROE', 'Cash Flow', 'Revenue Growth']);
  const defaultRiskTypes = JSON.stringify(['Debt Risk', 'Liquidity Risk']);
  
  stmt.run(userId, 'investor', defaultMetrics, 'detailed', 50, defaultRiskTypes);
  
  return getUserPreferences(userId);
}

export function updateUserPreferences(userId, preferences) {
  const {
    perspective,
    focus_metrics,
    conversation_style,
    risk_tolerance,
    risk_types
  } = preferences;
  
  const stmt = db.prepare(`
    UPDATE user_preferences
    SET 
      perspective = COALESCE(?, perspective),
      focus_metrics = COALESCE(?, focus_metrics),
      conversation_style = COALESCE(?, conversation_style),
      risk_tolerance = COALESCE(?, risk_tolerance),
      risk_types = COALESCE(?, risk_types),
      updated_at = CURRENT_TIMESTAMP
    WHERE user_id = ?
  `);
  
  stmt.run(
    perspective,
    focus_metrics ? JSON.stringify(focus_metrics) : null,
    conversation_style,
    risk_tolerance,
    risk_types ? JSON.stringify(risk_types) : null,
    userId
  );
  
  return getUserPreferences(userId);
}

export function getLearnedPreferences(userId) {
  const conversations = db.prepare(`
    SELECT c.*, m.content
    FROM conversations c
    JOIN messages m ON c.id = m.conversation_id
    WHERE m.role = 'user'
    ORDER BY c.created_at DESC
    LIMIT 100
  `).all();
  
  const keywords = {};
  const companies = {};
  
  conversations.forEach(conv => {
    const content = conv.content.toLowerCase();
    
    ['现金流', '债务', 'roe', '盈利', '风险', '增长'].forEach(keyword => {
      if (content.includes(keyword)) {
        keywords[keyword] = (keywords[keyword] || 0) + 1;
      }
    });
    
    companies[conv.company_name] = (companies[conv.company_name] || 0) + 1;
  });
  
  return {
    focus_keywords: Object.entries(keywords)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([keyword]) => keyword),
    frequent_companies: Object.entries(companies)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([company, count]) => ({ company, count })),
    total_conversations: conversations.length
  };
}
