# 🚀 Deployment Guide

## Quick Deploy

### Frontend (Vercel)

1. **Push to GitHub** (if not already done)
   ```bash
   git init
   git add .
   git commit -m "Ready for deployment"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will auto-detect Vite configuration
   - Add environment variable:
     - `VITE_API_URL`: Your backend URL (e.g., `https://your-backend.up.railway.app/api`)
   - Click "Deploy"

### Backend (Railway)

1. **Deploy to Railway**
   - Go to [railway.app](https://railway.app)
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository
   - Choose the `backend` directory as root
   - Railway will auto-detect Node.js

2. **Add PostgreSQL Database**
   - In your Railway project, click "New" → "Database" → "Add PostgreSQL"
   - Railway will automatically set `DATABASE_URL` environment variable

3. **Set Environment Variables**
   Add these in Railway dashboard:
   ```
   NODE_ENV=production
   PORT=3001
   AI_PROVIDER=gemini
   GEMINI_API_KEY=<your-api-key>
   ```

4. **Update Prisma Schema** (if using PostgreSQL)
   In `backend/prisma/schema.prisma`, change:
   ```prisma
   datasource db {
     provider = "postgresql"  // Change from "sqlite"
     url      = env("DATABASE_URL")
   }
   ```

5. **Run Migrations**
   Railway will automatically run migrations on deploy via the start command in `railway.json`

---

## Alternative: Render

### Backend on Render

1. Go to [render.com](https://render.com)
2. Click "New" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install && npx prisma generate`
   - **Start Command**: `npx prisma migrate deploy && npm start`
5. Add PostgreSQL database (Render offers free PostgreSQL)
6. Set environment variables (same as Railway)

---

## Local Testing

### Test Backend
```bash
cd backend
npm install
npm run db:generate
npm run dev
```

### Test Frontend
```bash
npm install
npm run dev
```

---

## Environment Variables Reference

### Frontend (.env)
```
VITE_API_URL=<backend-api-url>
```

### Backend (.env)
```
DATABASE_URL=<database-connection-string>
AI_PROVIDER=gemini
GEMINI_API_KEY=<your-key>
PORT=3001
NODE_ENV=production
```

---

## Post-Deployment

1. **Test the Analytics**
   - Upload a CSV or screenshot
   - Verify heatmap and trend analysis appear
   - Test AI analysis

2. **Update Frontend API URL**
   - In Vercel, update `VITE_API_URL` to your Railway backend URL
   - Redeploy frontend

3. **Enable CORS** (if needed)
   Backend already has CORS enabled in `backend/src/index.js`

---

## Troubleshooting

**Frontend can't reach backend:**
- Check `VITE_API_URL` is correct
- Verify backend is running
- Check CORS settings

**Database errors:**
- Ensure `DATABASE_URL` is set
- Run migrations: `npx prisma migrate deploy`
- Check Prisma schema matches database provider

**AI not working:**
- Verify `GEMINI_API_KEY` is set
- Check API key is valid
- Review backend logs for errors
