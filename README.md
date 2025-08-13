# AI Visibility Grader - Multi-Platform Support

## Overview
This application now supports AI visibility analysis across multiple platforms:
- ChatGPT (OpenAI)
- Perplexity
- Grok (X.AI)

## Setup

### API Keys
See `env-setup-instructions.md` for detailed setup instructions.

Create a `.env.local` file with your API keys. You need at least one platform configured for the system to work.

### Running the Application
```bash
npm run dev
```

## Features
- Dynamic multi-platform search analysis
- Configurable search query templates per platform
- Admin interface for managing questions and query templates
- Comprehensive scoring system across all platforms
- Automatic platform detection based on configured API keys

## Platform Configuration
Each platform can be individually configured through the admin interface at /admin/query-templates
