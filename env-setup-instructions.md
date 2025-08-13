# Environment Setup Instructions

## API Keys Configuration

Create a `.env.local` file in the project root with the following API keys:

```bash
# AI Platform API Keys

# OpenAI (ChatGPT) - RECOMMENDED: Most reliable and widely available
# Get from: https://platform.openai.com/api-keys
OPENAI_API_KEY=your_openai_api_key_here

# Perplexity - OPTIONAL: Real-time web search (may require paid plan)
# Get from: https://docs.perplexity.ai/docs/getting-started
PERPLEXITY_API_KEY=your_perplexity_api_key_here

# Grok (X.AI) - OPTIONAL: Currently in limited access
# Get from: https://console.x.ai/
GROK_API_KEY=your_grok_api_key_here
```

## Platform Status & Notes

### ✅ OpenAI (ChatGPT)
- **Status**: Fully working and recommended
- **Requirement**: Valid OpenAI API key with available credits
- **Reliability**: Excellent

### ⚠️ Perplexity
- **Status**: External API - requires valid subscription
- **Common Issues**: 400 Bad Request errors indicate API access issues
- **Note**: May require paid Perplexity Pro plan for API access

### ⚠️ Grok (X.AI) 
- **Status**: Limited availability - currently in beta
- **Common Issues**: 403 Forbidden errors indicate limited access
- **Note**: Currently requires special access from X.AI

## Recommendations

1. **Start with OpenAI only**: Most reliable for testing and production
2. **Add other platforms gradually**: Once you have working OpenAI setup
3. **Check API documentation**: For latest requirements on Perplexity and Grok

## Getting API Keys

1. **OpenAI**: Visit [platform.openai.com](https://platform.openai.com/api-keys) - Most accessible
2. **Perplexity**: Check [Perplexity docs](https://docs.perplexity.ai/docs/getting-started) - May require Pro plan
3. **Grok**: Visit [X.AI console](https://console.x.ai/) - Currently limited access

## Important Notes

- You need **at least OpenAI** API key for the system to work properly
- The system will automatically skip platforms without valid API keys
- Missing API keys will show informative error messages in logs
- All working platforms run in parallel for faster analysis