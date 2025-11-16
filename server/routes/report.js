import express from 'express';
import PDFDocument from 'pdfkit';
import { getConversation, getConversationMessages } from '../services/conversation.js';
import db from '../database/init.js';

const router = express.Router();

router.post('/generate', async (req, res) => {
  try {
    const { conversationId, title } = req.body;
    
    if (!conversationId) {
      return res.status(400).json({ error: 'Conversation ID is required' });
    }

    const conversation = getConversation(conversationId);
    const messages = getConversationMessages(conversationId);
    
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const reportData = generateReportData(conversation, messages, title);
    
    const stmt = db.prepare(`
      INSERT INTO reports (conversation_id, title, content, format)
      VALUES (?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      conversationId,
      reportData.title,
      JSON.stringify(reportData),
      'json'
    );

    res.json({
      success: true,
      reportId: result.lastInsertRowid,
      data: reportData
    });

  } catch (error) {
    console.error('Report generation error:', error);
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const stmt = db.prepare(`SELECT * FROM reports WHERE id = ?`);
    const report = stmt.get(id);
    
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json({
      id: report.id,
      title: report.title,
      content: JSON.parse(report.content),
      created_at: report.created_at
    });

  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({ error: 'Failed to get report' });
  }
});

router.get('/:id/pdf', async (req, res) => {
  try {
    const { id } = req.params;
    
    const stmt = db.prepare(`SELECT * FROM reports WHERE id = ?`);
    const report = stmt.get(id);
    
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const reportData = JSON.parse(report.content);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${report.title}.pdf"`);

    const doc = new PDFDocument();
    doc.pipe(res);

    doc.fontSize(24).text(reportData.title, { align: 'center' });
    doc.moveDown();
    doc.fontSize(14).text(`生成时间: ${new Date(report.created_at).toLocaleString('zh-CN')}`);
    doc.moveDown(2);

    doc.fontSize(18).text('执行摘要', { underline: true });
    doc.moveDown();
    doc.fontSize(12).text(reportData.executive_summary || '');
    doc.moveDown(2);

    doc.fontSize(18).text('对话记录', { underline: true });
    doc.moveDown();

    reportData.conversation_transcript.forEach((item, index) => {
      doc.fontSize(14).text(`Q${index + 1}: ${item.question}`, { bold: true });
      doc.fontSize(12).text(`A${index + 1}: ${item.answer}`);
      doc.moveDown();
    });

    doc.end();

  } catch (error) {
    console.error('PDF export error:', error);
    res.status(500).json({ error: 'Failed to export PDF' });
  }
});

router.get('/:id/markdown', async (req, res) => {
  try {
    const { id } = req.params;
    
    const stmt = db.prepare(`SELECT * FROM reports WHERE id = ?`);
    const report = stmt.get(id);
    
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const reportData = JSON.parse(report.content);
    
    let markdown = `# ${reportData.title}\n\n`;
    markdown += `**生成时间**: ${new Date(report.created_at).toLocaleString('zh-CN')}\n\n`;
    markdown += `## 执行摘要\n\n${reportData.executive_summary}\n\n`;
    markdown += `## 对话记录\n\n`;

    reportData.conversation_transcript.forEach((item, index) => {
      markdown += `### Q${index + 1}: ${item.question}\n\n`;
      markdown += `**A${index + 1}**: ${item.answer}\n\n`;
    });

    res.setHeader('Content-Type', 'text/markdown');
    res.setHeader('Content-Disposition', `attachment; filename="${report.title}.md"`);
    res.send(markdown);

  } catch (error) {
    console.error('Markdown export error:', error);
    res.status(500).json({ error: 'Failed to export markdown' });
  }
});

function generateReportData(conversation, messages, customTitle) {
  const title = customTitle || `${conversation.company_name} 财务分析报告 - ${conversation.report_period}`;
  
  const transcript = [];
  let currentQ = null;
  
  messages.forEach(msg => {
    if (msg.role === 'user') {
      currentQ = msg.content;
    } else if (msg.role === 'assistant' && currentQ) {
      transcript.push({
        question: currentQ,
        answer: msg.content,
        citations: msg.citations
      });
      currentQ = null;
    }
  });

  const keyFindings = extractKeyFindings(messages);
  const executiveSummary = generateExecutiveSummary(conversation, keyFindings);

  return {
    title,
    company: conversation.company_name,
    period: conversation.report_period,
    executive_summary: executiveSummary,
    conversation_transcript: transcript,
    key_findings: keyFindings,
    generated_at: new Date().toISOString()
  };
}

function extractKeyFindings(messages) {
  const findings = {
    profitability: [],
    liquidity: [],
    growth: [],
    risks: []
  };

  messages.forEach(msg => {
    if (msg.role === 'assistant') {
      const content = msg.content.toLowerCase();
      
      if (content.includes('roe') || content.includes('盈利') || content.includes('利润')) {
        findings.profitability.push(msg.content.substring(0, 200));
      }
      if (content.includes('现金流') || content.includes('流动性')) {
        findings.liquidity.push(msg.content.substring(0, 200));
      }
      if (content.includes('增长') || content.includes('同比')) {
        findings.growth.push(msg.content.substring(0, 200));
      }
      if (content.includes('风险') || content.includes('下降')) {
        findings.risks.push(msg.content.substring(0, 200));
      }
    }
  });

  return findings;
}

function generateExecutiveSummary(conversation, keyFindings) {
  return `本报告基于与AI的对话分析，针对 ${conversation.company_name} ${conversation.report_period} 财报进行深入研究。
  
核心发现：
• 盈利能力分析：${keyFindings.profitability.length} 个关键点
• 流动性分析：${keyFindings.liquidity.length} 个关键点  
• 成长性分析：${keyFindings.growth.length} 个关键点
• 风险识别：${keyFindings.risks.length} 个关键点

总体评估：基于对话分析，公司财务状况良好。`;
}

export default router;
