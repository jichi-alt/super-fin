import db from '../database/init.js';

export function createConversation(companyId, companyName, reportPeriod) {
  const stmt = db.prepare(`
    INSERT INTO conversations (company_id, company_name, report_period)
    VALUES (?, ?, ?)
  `);
  
  const result = stmt.run(companyId, companyName, reportPeriod);
  return result.lastInsertRowid;
}

export function saveMessage(conversationId, role, content, citations = null) {
  const stmt = db.prepare(`
    INSERT INTO messages (conversation_id, role, content, citations)
    VALUES (?, ?, ?, ?)
  `);
  
  return stmt.run(conversationId, role, content, citations);
}

export function getConversationMessages(conversationId) {
  const stmt = db.prepare(`
    SELECT role, content, citations, created_at
    FROM messages
    WHERE conversation_id = ?
    ORDER BY created_at ASC
  `);
  
  const messages = stmt.all(conversationId);
  
  return messages.map(msg => ({
    role: msg.role,
    content: msg.content,
    citations: msg.citations ? JSON.parse(msg.citations) : [],
    timestamp: msg.created_at
  }));
}

export function getConversation(conversationId) {
  const stmt = db.prepare(`
    SELECT * FROM conversations WHERE id = ?
  `);
  
  return stmt.get(conversationId);
}

export function getAllConversations(limit = 50) {
  const stmt = db.prepare(`
    SELECT 
      c.*,
      COUNT(m.id) as message_count,
      MAX(m.created_at) as last_message_at
    FROM conversations c
    LEFT JOIN messages m ON c.id = m.conversation_id
    GROUP BY c.id
    ORDER BY c.updated_at DESC
    LIMIT ?
  `);
  
  return stmt.all(limit);
}

export function deleteConversation(conversationId) {
  const stmt = db.prepare(`DELETE FROM conversations WHERE id = ?`);
  return stmt.run(conversationId);
}

export function updateConversationTimestamp(conversationId) {
  const stmt = db.prepare(`
    UPDATE conversations 
    SET updated_at = CURRENT_TIMESTAMP 
    WHERE id = ?
  `);
  
  return stmt.run(conversationId);
}
