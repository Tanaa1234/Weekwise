# AI Provider Configuration

## Supported Providers

Weekwise supports three AI providers:
1. **Anthropic Claude** (default)
2. **Google Gemini**
3. **OpenAI GPT**

## Setup Instructions

### Option 1: Anthropic Claude (Current)
```env
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

### Option 2: Google Gemini
```env
AI_PROVIDER=gemini
GEMINI_API_KEY=your-gemini-key-here
```

Get your key: https://makersuite.google.com/app/apikey

### Option 3: OpenAI GPT
```env
AI_PROVIDER=openai
OPENAI_API_KEY=sk-your-openai-key-here
```

Get your key: https://platform.openai.com/api-keys

## Recommended Models

- **Anthropic**: `claude-sonnet-4-20250514` (best for style matching)
- **Gemini**: `gemini-1.5-pro` (good balance)
- **OpenAI**: `gpt-4-turbo` or `gpt-4o` (fast and reliable)

## Which Should You Choose?

### Use Anthropic Claude if:
- You want the best style matching for your LinkedIn voice
- You need nuanced, context-aware refinements
- Budget is flexible ($3-15 per million tokens)

### Use Google Gemini if:
- You want good quality at lower cost
- You already have Google Cloud credits
- You need fast response times

### Use OpenAI GPT if:
- You're already using OpenAI for other projects
- You want reliable, consistent output
- You prefer their API ecosystem

## Current Status

✅ Backend is configured for: **Anthropic Claude**
⚠️ No API key set - using mock data

Add your preferred provider's key to `backend/.env` to enable AI features!
