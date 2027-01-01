# 🚀 Quick Deployment Guide - Google Hackathon

## Current Status
✅ Application running locally
❌ gcloud CLI not installed

## Fastest Deployment Options

### Option 1: Vercel (Frontend) + Manual Cloud Run (Backend) - **RECOMMENDED**

#### Step 1: Deploy Frontend to Vercel (5 minutes)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   # From project root
   vercel
   ```
   
3. **Follow prompts:**
   - Link to existing project? No
   - Project name: weekwise
   - Directory: `./` (current)
   - Build command: `npm run build`
   - Output directory: `dist`

4. **Set environment variable:**
   ```bash
   vercel env add VITE_API_URL
   # Enter: https://your-backend-url.run.app/api (we'll get this in Step 2)
   ```

#### Step 2: Deploy Backend to Cloud Run (Manual)

**Option A: Using Google Cloud Console (No CLI needed)**

1. Go to https://console.cloud.google.com/run
2. Click "Create Service"
3. Choose "Deploy one revision from an existing container image"
4. Click "Set up with Cloud Build"
5. Select "Source Repository" → "GitHub"
6. Connect your GitHub account
7. Select your repository
8. Set build context: `/backend`
9. Dockerfile: `/backend/Dockerfile`
10. Click "Build"
11. Set environment variables:
    - `NODE_ENV` = `production`
    - `AI_PROVIDER` = `gemini`
    - `GEMINI_API_KEY` = `your-key-here`
    - `DATABASE_URL` = `your-database-url`
12. Click "Create"

**Option B: Install gcloud CLI first**

```bash
# Install gcloud CLI
curl https://sdk.cloud.google.com | bash
exec -l $SHELL
gcloud init
```

Then run:
```bash
cd backend
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/weekwise-backend
gcloud run deploy weekwise-backend --image gcr.io/YOUR_PROJECT_ID/weekwise-backend --platform managed --region us-central1 --allow-unauthenticated
```

---

### Option 2: Railway (Easiest - No Google Cloud) - **QUICKEST**

#### Frontend (Vercel)
Same as Option 1, Step 1

#### Backend (Railway)

1. Go to https://railway.app
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Choose `backend` as root directory
5. Add environment variables:
   - `NODE_ENV` = `production`
   - `AI_PROVIDER` = `gemini`
   - `GEMINI_API_KEY` = `your-key-here`
   - `PORT` = `3001`
6. Add PostgreSQL database (Railway provides free tier)
7. Deploy!

---

### Option 3: All-in-One Vercel (Frontend + Backend)

1. **Create `vercel.json` in root:**
   ```json
   {
     "buildCommand": "npm run build",
     "outputDirectory": "dist",
     "rewrites": [
       {
         "source": "/api/(.*)",
         "destination": "/backend/src/index.js"
       },
       {
         "source": "/(.*)",
         "destination": "/index.html"
       }
     ]
   }
   ```

2. **Deploy:**
   ```bash
   vercel
   ```

---

## My Recommendation for Hackathon

**Use Railway for Backend + Vercel for Frontend**

Why?
- ✅ No CLI installation needed
- ✅ 5-minute deployment
- ✅ Free tier available
- ✅ Auto-deploy on git push
- ✅ Easy to demo

**For Google Hackathon Bonus Points:**
- Mention you built it with Google Cloud services (Gemini, Vision API, NLP)
- Show the architecture diagram
- Explain you can deploy to Cloud Run (show Dockerfile)
- Demo the Google AI features

---

## What Should We Do?

**Choose one:**

1. **Install Vercel CLI and deploy now** (I can run commands)
2. **Use Railway web interface** (you click, I guide)
3. **Install gcloud CLI first** (takes 10 min)
4. **Keep it local for demo** (just show localhost)

Let me know and I'll proceed! 🚀
