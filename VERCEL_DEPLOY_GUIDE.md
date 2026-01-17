# 🚀 Vercel Deployment - Step by Step Guide

## You're Deploying Option 1: Vercel Frontend

---

## **Step-by-Step Instructions**

### **Step 1: Sign In to Vercel** ✅ (Do this now)

I've opened https://vercel.com/new in your browser.

**What to do:**
1. Click **"Continue with GitHub"** (recommended)
   - OR use Email/GitLab/Bitbucket
2. Authorize Vercel to access your GitHub account
3. You'll be redirected to the import page

---

### **Step 2: Import Your Repository**

**Once signed in, you'll see "Import Git Repository"**

**What to do:**
1. If this is your first time:
   - Click **"Add GitHub Account"** or **"Adjust GitHub App Permissions"**
   - Select your GitHub account
   - Choose: **"All repositories"** OR select **"Marketingtool"** specifically
   - Click **"Install"**

2. Find your repository:
   - Search for **"Marketingtool"** in the list
   - Click **"Import"** next to it

---

### **Step 3: Configure Project**

**You'll see project configuration screen**

**Settings to use:**
```
Project Name: weekwise-google-hackathon
Framework Preset: Vite (should auto-detect)
Root Directory: ./ (leave as is)
Build Command: npm run build (should auto-fill)
Output Directory: dist (should auto-fill)
Install Command: npm install (should auto-fill)
```

**Environment Variables:**
Click **"Add Environment Variable"**
- Name: `VITE_API_URL`
- Value: `http://localhost:3001/api` (for now, we'll update later)

---

### **Step 4: Deploy!**

1. Click **"Deploy"** button
2. Wait 1-2 minutes while Vercel builds your project
3. You'll see a success screen with your live URL!

---

### **Step 5: Get Your Live URL**

**Once deployed, you'll see:**
```
🎉 Congratulations!
Your project is live at: https://weekwise-google-hackathon-xxx.vercel.app
```

**Copy this URL!** This is your live demo link for the hackathon.

---

## **Important Notes**

### **Backend Still Local**
- Your frontend is now live on Vercel
- Backend is still running on localhost:3001
- This means:
  ✅ Judges can see your UI
  ❌ They can't interact with it (API calls won't work from their computers)

### **For Full Functionality**
You need to deploy the backend too (Option 2: Railway) OR just demo locally with both running.

### **For Hackathon Demo**
**Best approach:**
1. ✅ Show the live Vercel URL (proves you can deploy)
2. ✅ Demo on localhost (shows full functionality)
3. ✅ Explain: "Frontend is live on Vercel, backend ready for Cloud Run"

---

## **After Deployment**

### **Update README**
Add your live URL to README.md:
```markdown
## 🌐 Live Demo
Frontend: https://your-url.vercel.app
```

### **Share with Judges**
Your hackathon submission should include:
- Live URL: https://your-url.vercel.app
- GitHub repo: your-repo-url
- Demo: localhost (full functionality)

---

## **Troubleshooting**

**Build fails?**
- Check that `package.json` has `"build": "vite build"`
- Ensure all dependencies are in `package.json`

**Can't find repository?**
- Make sure code is pushed to GitHub
- Check GitHub permissions in Vercel

**Environment variable issues?**
- You can add them later in Project Settings → Environment Variables

---

## **Next Steps**

After Vercel deployment succeeds:
1. ✅ Copy your live URL
2. ✅ Test the frontend (it will load but API calls won't work)
3. ✅ Update README.md with the URL
4. ✅ Use localhost for actual demo

**Let me know when you've completed the deployment!** 🚀
