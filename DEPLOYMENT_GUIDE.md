# 🚀 Vasili's Kitchen: Deployment & GitHub Guide

This guide provides instructions for deploying the project to **IIS (Internet Information Services)**, cloud hosting, and how to upload your code to **GitHub**.

---

## 📂 How to Upload to GitHub (Step-by-Step)

To host your project on Vercel or Railway, you first need to get your code into a GitHub repository.

### Step 1: Create a Repository on GitHub
1.  Go to [GitHub.com](https://github.com/) and log in.
2.  Click the **"+"** icon in the top right and select **New repository**.
3.  Name it `EcommerseSite` or `VasiliKitchen`.
4.  Keep it **Public** (or Private if you prefer).
5.  **Do NOT** initialize with a README, license, or .gitignore (we already have them).
6.  Click **Create repository**.
7.  Copy the URL of your new repo (e.g., `https://github.com/your-username/EcommerseSite.git`).

### Step 2: Initialize Git Locally
Open your terminal (PowerShell or Command Prompt) in the root folder (`c:/Antigravity-projects/EcommerseSite`) and run these commands:

```bash
# 1. Initialize git
git init

# 2. Add all files (it will respect your .gitignore)
git add .

# 3. Create your first commit
git commit -m "Initial commit: Vasili's Kitchen Village Theme"

# 4. Link to your GitHub repo (Replace with YOUR URL)
git remote add origin https://github.com/your-username/EcommerseSite.git

# 5. Push your code
git branch -M main
git push -u origin main
```

> [!TIP]
> **Important**: If you don't have Git installed, download it from [git-scm.com](https://git-scm.com/).

---

## 🏛️ Option 1: Hosting on Windows IIS

### 1. Prerequisites
- **IIS Installed**: Ensure IIS is enabled on your Windows machine.
- **Node.js**: Installed on the server.
- **IIS URL Rewrite Module**: [Download Here](https://www.iis.net/downloads/microsoft/url-rewrite) (Crucial for React client-side routing).
- **iisnode**: [Download Here](https://github.com/tjanczuk/iisnode) (If hosting the backend on IIS).

### 2. Prepare the Frontend
I have already generated the production-ready build in:
`c:/Antigravity-projects/EcommerseSite/frontend/dist`

1.  **Copy `dist` Content**: Copy everything from the `dist` folder to your IIS physical path (e.g., `C:\inetpub\wwwroot\VasiliKitchen`).
2.  **Verify `web.config`**: I have placed a `web.config` inside the `dist` folder. It ensures that when you refresh the page on `/cart` or any sub-route, IIS redirects the request to `index.html` so React Router can take over.

---

### ⚙️ 3. Detailed Backend Setup (iisnode)

Following these steps to correctly host your Node.js backend on IIS:

#### Step 1: Install iisnode
Download and install the **iisnode** installer (v0.2.21 or later) for your Windows architecture (x64 or x86). This module acts as a bridge between IIS and Node.js.

#### Step 2: Create a New Website in IIS
1.  Open **IIS Manager** (press `Win + R`, type `inetmgr`, and hit Enter).
2.  Right-click on **Sites** in the left panel and select **Add Website**.
3.  **Site Name**: `VasiliKitchenAPI`
4.  **Physical Path**: Browse to your **`backend`** folder.
5.  **Binding**:
    -   Type: `http`
    -   IP Address: `All Unassigned`
    -   Port: `5000` (Our backend is configured for this port).
6.  Click **OK**.

#### Step 3: Configure Folder Permissions (Crucial for SQLite)
Since we are using SQLite, the local database (`foodstore.db`) needs **Write** permissions.
1.  Right-click your **`backend`** folder in Windows Explorer and select **Properties**.
2.  Go to the **Security** tab and click **Edit**.
3.  Click **Add...** and type: `IIS AppPool\VasiliKitchenAPI` (replace with your site name if different).
4.  Check **Full Control** and click **OK**.

#### Step 4: Verify `web.config`
Inside your `backend` folder, I've already provided a `web.config` file. It tells IIS: *"Whenever a request comes in, send it to server.js using iisnode."*

---

## 🔐 Setting up your `.env` File (Step-by-Step)

The `.env` file is a special configuration file where we store sensitive secrets so they are not hardcoded in the source code.

1.  **Create the File**: Go to your `backend` folder on the server.
2.  **Name it Exactly**: Create a new file named simply **`.env`** (make sure it doesn't have a `.txt` extension!).
3.  **Add your Secret**: Open the file in a text editor (Notepad, VS Code, etc.) and add exactly this line:
    ```env
    JWT_SECRET=VasiliKitchenSecretKey2026!
    PORT=5000
    ```
4.  **Save the File**: You're done! Your backend will use this secret to sign and verify logins.
    > [!IMPORTANT]
    > **Never** share this `.env` file publicly. It contains the key to your user authentication.

---

## 🌐 Option 2: Hosting on Open Source Domains

If you prefer cloud-hosting using professional "Platform as a Service" (PaaS) providers, follow this detailed guide. This is often faster and includes automatic SSL (HTTPS).

### 🏛️ Detailed Frontend Deployment (Vercel)

**Vercel** is the gold standard for hosting React applications.

1.  **Prepare your code**: Push your code to a GitHub repository (see the section above).
2.  **Login to Vercel**: Go to [vercel.com](https://vercel.com/) and sign in using your GitHub account.
3.  **Import Project**: Click "Add New" -> "Project" and select your `EcommerseSite` repository.
4.  **Configure Settings**:
    -   **Framework Preset**: Select `Vite` (it should detect this automatically).
    -   **Root Directory**: Set this to **`frontend`**.
5.  **Environment Variables**: 
    -   In the "Environment Variables" section, you might need to add `VITE_API_URL` pointing to your Railway backend.
6.  **Deploy**: Click "Deploy." Vercel will give you a public URL like `vasili-kitchen.vercel.app`.

---

### ⚙️ Detailed Backend Deployment (Railway)

**Railway** is an "open-source style" deployment platform perfect for Node.js backends.

1.  **Create Account**: Sign in to [railway.app](https://railway.app/) with GitHub.
2.  **New Project**: Click "New Project" -> "Deploy from GitHub repo" and select your repository.
3.  **Configure Service**:
    -   **Root Directory**: Set this to **`backend`**.
4.  **Persistent Storage (Critical for SQLite)**:
    -   Go to the **Settings** tab in Railway.
    -   Click **Volumes** -> **Add Volume**.
    -   Name: `data`
    -   Mount Path: `/app/data`
6.  **Environment Variables**:
    -   Go to the **Variables** tab in Railway.
    -   Add `JWT_SECRET=VasiliKitchenSecret@2026!`
    -   Add `PORT=5000`.
    -   Add `DB_PATH=/app/data/foodstore.db` (This tells the code to save data in the persistent volume).
7.  **Public Domain**:
    -   Go to **Settings** -> **Public Networking**.
    -   Click **Generate Domain**. You will get a URL like `https://backend-production.up.railway.app`. **Copy this URL.**

---

## 🚨 Troubleshooting Common Errors

### 1. "Catalogue Sync Failed" or "Unexpected token '<'"
This happens when your frontend doesn't know where the backend is.
- **Problem**: You forgot to set `VITE_API_URL` in Vercel.
- **Solution**: 
  1. Go to Vercel **Settings** -> **Environment Variables**.
  2. Add `VITE_API_URL` with the value of your Railway backend URL (e.g., `https://backend-production.up.railway.app`).
  3. **IMPORTANT**: You must **redeploy** your project in Vercel after saving this variable.

### 2. "Failed to Fetch" (Local Development)
If you see this error while running locally:
- Make sure you ran `npm run dev` from the **root folder**.
- Check if your backend is running on `http://localhost:5000`.
- We have now added a **Vite Proxy** in `vite.config.js` to automatically handle this for you!

---

## 🛠 Project Build Artifacts
- **Static Website**: `c:/Antigravity-projects/EcommerseSite/frontend/dist`
- **Backend Engine**: `c:/Antigravity-projects/EcommerseSite/backend`
- **IIS Configurations**: `frontend/dist/web.config` and `backend/web.config`
