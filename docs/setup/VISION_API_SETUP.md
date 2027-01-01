# Google Vision API Setup Guide

## 🔍 Issue
Screenshot analysis is failing because Google Vision API credentials are not configured.

## ✅ Quick Fix Options

### Option 1: Use CSV Upload Instead (Recommended for Now)
The easiest solution is to use the **CSV File** upload method instead of screenshot upload:
1. Click on "📄 CSV File" button in the Analytics Dashboard
2. Upload your LinkedIn analytics CSV export
3. This works without any API configuration!

### Option 2: Set Up Google Vision API (For Screenshot Feature)

If you want to use the screenshot analysis feature, follow these steps:

#### Step 1: Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the **Vision API**:
   - Go to "APIs & Services" → "Library"
   - Search for "Cloud Vision API"
   - Click "Enable"

#### Step 2: Create Service Account
1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "Service Account"
3. Fill in details and click "Create"
4. Grant role: "Cloud Vision API User"
5. Click "Done"

#### Step 3: Generate Key
1. Click on the service account you just created
2. Go to "Keys" tab
3. Click "Add Key" → "Create new key"
4. Choose "JSON" format
5. Download the JSON file

#### Step 4: Configure Backend
1. Save the downloaded JSON file to your backend folder:
   ```bash
   /Users/tan/Desktop/Marketingtool/backend/google-vision-key.json
   ```

2. Update your `.env` file in the backend folder:
   ```bash
   GOOGLE_APPLICATION_CREDENTIALS=./google-vision-key.json
   ```

3. Restart the backend server:
   ```bash
   cd backend
   npm run dev
   ```

#### Step 5: Test Screenshot Upload
1. Go to Analytics Dashboard
2. Click "🖼️ Screenshot" button
3. Upload a LinkedIn analytics screenshot
4. Should now work! ✅

---

## 🎯 Current Status

**Without Vision API:**
- ✅ CSV upload works perfectly
- ✅ All analytics features work
- ✅ AI insights work
- ❌ Screenshot upload disabled

**With Vision API configured:**
- ✅ Everything above PLUS
- ✅ Screenshot OCR analysis
- ✅ Image quality detection
- ✅ Automatic text extraction

---

## 💡 Recommendation

For the hackathon/demo, I recommend:
1. **Use CSV upload** - It's faster and more reliable
2. **Set up Vision API later** if you need screenshot features
3. The core analytics and AI features work great without it!

---

## 🔧 Error Handling Improvements

I've added better error messages:
- Clear indication when Vision API isn't configured
- Helpful suggestions to use CSV instead
- No more cryptic errors!

The app will now show a user-friendly message when screenshot upload is attempted without Vision API credentials.
