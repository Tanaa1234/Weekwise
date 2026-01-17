pl# Quick Setup Guide

## Choose Your AI Provider

Weekwise now supports **3 AI providers**. Pick one and add your API key!

### Option 1: Google Gemini (Recommended - Free tier available!)

1. Get your key: https://makersuite.google.com/app/apikey
2. Update `backend/.env`:
   ```env
   AI_PROVIDER=gemini
   GEMINI_API_KEY=your-key-here
   ```

### Option 2: OpenAI GPT

1. Get your key: https://platform.openai.com/api-keys
2. Update `backend/.env`:
   ```env
   AI_PROVIDER=openai
   OPENAI_API_KEY=sk-your-key-here
   ```

### Option 3: Anthropic Claude

1. Get your key: https://console.anthropic.com/
2. Update `backend/.env`:
   ```env
   AI_PROVIDER=anthropic
   ANTHROPIC_API_KEY=sk-ant-your-key-here
   ```

## After Adding Your Key

1. Save the `.env` file
2. Backend will auto-reload
3. Try generating a post - Wiz will now use real AI!
4. Test custom refinements like "Make this more technical"

## Current Status

✅ Multi-provider support installed
✅ `.env` configured for Gemini (default)
⚠️ **Add your API key to enable AI features!**

**Recommended**: Start with **Gemini** - it has a generous free tier and works great for LinkedIn content!
