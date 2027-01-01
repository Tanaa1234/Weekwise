# 🌐 Vercel Deployment - CORS Configuration

## ✅ Fixed CORS for Your Vercel Deployment

Your app is live at: **https://weekwiser.vercel.app/**

---

## 🔧 What I Fixed:

### 1. **Backend CORS Configuration**
Updated `backend/src/index.js` to allow your Vercel domain:

```javascript
const corsOptions = {
    origin: [
        'http://localhost:5173',           // Local dev
        'https://weekwiser.vercel.app',    // Your Vercel deployment
        /\.vercel\.app$/                   // All Vercel preview URLs
    ],
    credentials: true
};
app.use(cors(corsOptions));
```

---

## ⚠️ Important: Backend Still on Localhost

**Current Setup:**
- ✅ Frontend: https://weekwiser.vercel.app/ (deployed)
- ❌ Backend: http://localhost:3001 (local only)

**This means:**
- ✅ **You** can use the app (backend on your machine)
- ❌ **Others** can't use it (they don't have your backend)
- ✅ **UI loads** for everyone
- ❌ **API calls fail** for others

---

## 🚀 To Make It Fully Functional:

### **Option 1: Deploy Backend to Railway (Recommended)**

1. Go to https://railway.app
2. Sign in with GitHub
3. "New Project" → "Deploy from GitHub repo"
4. Select "Weekwise" repository
5. **Set root directory:** `backend`
6. Add PostgreSQL database
7. Set environment variables:
   ```
   NODE_ENV=production
   AI_PROVIDER=gemini
   GEMINI_API_KEY=your-key-here
   DATABASE_URL=<auto-filled by Railway>
   PORT=3001
   ```
8. Deploy!
9. Copy the Railway URL (e.g., `https://weekwise-backend.up.railway.app`)

### **Option 2: Update Vercel Environment Variable**

After deploying backend to Railway:

1. Go to Vercel dashboard
2. Select your project
3. Settings → Environment Variables
4. Update `VITE_API_URL`:
   ```
   VITE_API_URL=https://your-railway-url.up.railway.app/api
   ```
5. Redeploy

---

## 📋 Quick Commands to Push CORS Fix:

```bash
git add backend/src/index.js
git commit -m "Add CORS support for Vercel deployment"
git push https://github.com/Tanaa1234/Weekwise main
```

---

## 🎯 For Hackathon Demo:

**Best Approach:**
1. ✅ Show live Vercel URL: https://weekwiser.vercel.app/
2. ✅ Demo on localhost with both frontend + backend running
3. ✅ Explain: "Frontend deployed on Vercel, backend ready for Railway/Cloud Run"

**This shows:**
- You can deploy frontend ✅
- You understand full-stack deployment ✅
- You have production-ready code ✅

---

## 🔍 Current Status:

✅ Frontend deployed: https://weekwiser.vercel.app/  
✅ CORS configured for Vercel  
⏳ Backend still local (deploy to Railway for full functionality)  

**Your app is live! Just needs backend deployment for others to use it.** 🚀
