# SoloGym — Deploy Guide

## Get it on your iPhone home screen (free, ~10 minutes)

### Step 1 — Create a GitHub account
Go to github.com and sign up for free.

### Step 2 — Create a new repository
1. Click the "+" icon in the top right → "New repository"
2. Name it: `solo-gym`
3. Set it to **Public**
4. Click "Create repository"

### Step 3 — Upload the files
1. On your new repo page, click "uploading an existing file"
2. Drag the entire `solo-gym` folder contents into the upload area
   (upload all files: package.json, vite.config.js, index.html, vercel.json,
    the src/ folder, and the public/ folder)
3. Click "Commit changes"

### Step 4 — Deploy on Vercel
1. Go to vercel.com and sign up with your GitHub account (free)
2. Click "Add New Project"
3. Select your `solo-gym` repository
4. Leave all settings as default — Vercel auto-detects Vite
5. Click "Deploy"
6. Wait ~1 minute. You'll get a live URL like `solo-gym-abc123.vercel.app`

### Step 5 — Add to iPhone home screen
1. Open the Vercel URL in Safari on your iPhone
2. Tap the Share button (box with arrow at the bottom)
3. Scroll down and tap "Add to Home Screen"
4. Tap "Add"

Your app now has its own icon on your home screen and works offline!

---

## Run locally (optional)
```
npm install
npm run dev
```
