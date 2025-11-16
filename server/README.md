# Intelligent Financial Report Chat System - Backend

## Overview

This is the backend API server for the intelligent financial report chat system. It provides:

- **PDF Parsing**: Extract financial data from uploaded PDF reports
- **LLM Integration**: Natural language conversation using OpenAI GPT-4
- **Financial Analysis**: Automated extraction and analysis of financial metrics
- **Conversation Management**: Store and retrieve chat history
- **Report Generation**: Create professional reports from conversations
- **User Preferences**: Personalized analysis based on user settings

## Tech Stack

- **Node.js** + **Express**: API server
- **OpenAI API**: GPT-4 for natural language processing
- **SQLite** (better-sqlite3): Database for conversations and preferences
- **pdf-parse**: PDF text extraction
- **PDFKit**: PDF report generation
- **Multer**: File upload handling

## Installation

```bash
cd server
npm install
```

## Configuration

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Add your API keys to `.env`:
```
PORT=3001
OPENAI_API_KEY=your_openai_api_key_here
DATABASE_PATH=./database/chat.db
UPLOAD_DIR=./uploads
```

## Running the Server

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will start on `http://localhost:3001`

## API Endpoints

### Chat

- `POST /api/chat/message` - Send a message and get AI response
  ```json
  {
    "conversationId": 1,
    "message": "整体财务健康如何？",
    "companyId": "aapl",
    "companyName": "Apple Inc.",
    "reportPeriod": "2024 Q3",
    "userId": "default"
  }
  ```

- `GET /api/chat/conversation/:id` - Get conversation history

### Upload

- `POST /api/upload/pdf` - Upload and parse PDF financial report
  ```
  multipart/form-data
  file: [PDF file]
  companyId: "aapl"
  reportPeriod: "2024 Q3"
  ```

- `POST /api/upload/text` - Upload text data directly

### Report

- `POST /api/report/generate` - Generate report from conversation
- `GET /api/report/:id` - Get report data
- `GET /api/report/:id/pdf` - Download report as PDF
- `GET /api/report/:id/markdown` - Download report as Markdown

### Company

- `GET /api/company/list` - Get list of all companies
- `GET /api/company/:id` - Get specific company details

### Preferences

- `GET /api/preferences/:userId` - Get user preferences
- `PUT /api/preferences/:userId` - Update user preferences
- `GET /api/preferences/:userId/learned` - Get AI-learned preferences

## Database Schema

### conversations
- `id`: Primary key
- `company_id`: Company identifier
- `company_name`: Company name
- `report_period`: Report period (e.g., "2024 Q3")
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

### messages
- `id`: Primary key
- `conversation_id`: Foreign key to conversations
- `role`: 'user' or 'assistant'
- `content`: Message content
- `citations`: JSON array of data sources
- `created_at`: Creation timestamp

### user_preferences
- `id`: Primary key
- `user_id`: User identifier
- `perspective`: 'investor', 'analyst', or 'corporate_finance'
- `focus_metrics`: JSON array of metrics
- `conversation_style`: 'detailed', 'concise', or 'expert'
- `risk_tolerance`: Integer 0-100
- `risk_types`: JSON array of risk types

### reports
- `id`: Primary key
- `conversation_id`: Foreign key to conversations
- `title`: Report title
- `content`: JSON report data
- `format`: 'json', 'pdf', or 'markdown'
- `created_at`: Creation timestamp

### financial_reports
- `id`: Primary key
- `company_id`: Company identifier
- `report_period`: Report period
- `file_path`: Path to uploaded PDF
- `parsed_data`: JSON extracted data
- `created_at`: Creation timestamp

## LLM Integration

The system uses OpenAI's GPT-4 with function calling to:

1. **Understand Context**: Maintains conversation history
2. **Apply User Preferences**: Adjusts analysis based on user settings
3. **Extract Citations**: Identifies data sources from financial reports
4. **Generate Insights**: Provides professional financial analysis

### System Prompt Structure

```
你是一个专业的财报分析助手...

用户偏好：
- 分析视角：investor/analyst/corporate_finance
- 重点关注指标：ROE, Cash Flow, etc.

财报数据摘要：
[JSON financial data]

请基于财报数据回答用户问题...
```

## PDF Parsing

The system extracts:
- Revenue
- Net Income
- Total Assets
- Operating Cash Flow
- ROE
- Gross Margin

Pattern matching is used to identify financial metrics in text.

## Features

### 1. Conversational Analysis
- Natural language Q&A about financial reports
- Context-aware responses
- Citation tracking

### 2. PDF Upload & Parsing
- Upload PDF financial reports
- Automatic text extraction
- Financial metric extraction

### 3. User Preferences
- Perspective selection (investor/analyst/corporate)
- Focus metrics customization
- Risk tolerance settings
- AI learns from conversation patterns

### 4. Report Generation
- Auto-generate structured reports
- Export as PDF or Markdown
- Include conversation transcript, key findings, and risks

### 5. Conversation Memory
- Store all conversations
- Continue previous conversations
- Search conversation history

## Error Handling

All endpoints include error handling with appropriate HTTP status codes:
- `400`: Bad request (missing parameters)
- `404`: Resource not found
- `500`: Server error

## Security Considerations

- File upload size limit: 10MB
- Only PDF files allowed
- API key stored in environment variables
- SQL injection prevention using prepared statements

## Future Enhancements

- [ ] User authentication (JWT)
- [ ] Anthropic Claude integration
- [ ] Multi-company comparison
- [ ] Real-time streaming responses
- [ ] Advanced financial analysis algorithms
- [ ] Industry benchmarking
- [ ] Excel export
- [ ] Multi-language support

## Contributing

When adding new features:
1. Add route in `/routes`
2. Implement service logic in `/services`
3. Update database schema if needed
4. Document API endpoints

## License

ISC
