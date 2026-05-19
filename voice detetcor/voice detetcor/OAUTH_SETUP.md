# OAuth Setup Guide

This guide will walk you through setting up Google and Facebook OAuth authentication for VoiceGuard AI.

## Prerequisites

- Node.js installed (v14 or higher)
- A Google account
- A Facebook account

## Step 1: Install Dependencies

Open your terminal in the project directory and run:

```bash
npm install
```

This will install all required packages including Express, Passport, and OAuth strategies.

## Step 2: Set Up Google OAuth

### 2.1 Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click **"Select a project"** → **"New Project"**
3. Enter project name: **"VoiceGuard AI"**
4. Click **"Create"**

### 2.2 Enable Google+ API

1. In the left sidebar, go to **"APIs & Services"** → **"Library"**
2. Search for **"Google+ API"**
3. Click on it and press **"Enable"**

### 2.3 Create OAuth Credentials

1. Go to **"APIs & Services"** → **"Credentials"**
2. Click **"Create Credentials"** → **"OAuth client ID"**
3. If prompted, configure the OAuth consent screen:
   - User Type: **External**
   - App name: **VoiceGuard AI**
   - User support email: Your email
   - Developer contact: Your email
   - Click **"Save and Continue"** through the remaining steps
4. Back to creating credentials:
   - Application type: **Web application**
   - Name: **VoiceGuard AI Web Client**
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:3000/auth/google/callback`
5. Click **"Create"**
6. **Copy your Client ID and Client Secret** - you'll need these!

## Step 3: Set Up Microsoft (Azure AD) OAuth

### 3.1 Create App Registration

1. Go to [Azure Portal](https://portal.azure.com/) -> **Azure Active Directory** (or **Microsoft Entra ID**)
2. Select **"App registrations"** from the sidebar
3. Click **"New registration"**
4. Enter Name: **"VoiceGuard AI"**
5. Supported account types: **"Accounts in any organizational directory (Any Microsoft Entra ID tenant - Multitenant) and personal Microsoft accounts (e.g. Skype, Xbox)"**
6. Redirect URI:
   - Select **"Web"**
   - Enter: `http://localhost:3000/auth/microsoft/callback`
7. Click **"Register"**

### 3.2 Create Client Secret

1. In your new app sidebar, click **"Certificates & secrets"**
2. Click **"New client secret"**
3. Description: **"VoiceGuard AI Dev Key"**
4. Expires: **Recommended: 6 months**
5. Click **"Add"**
6. **IMPORTANT**: Copy the **"Value"** (Client Secret) immediately. You won't see it again!

### 3.3 Get Client ID

1. Go to **"Overview"** in the sidebar
2. Copy the **"Application (client) ID"** (Client ID)

## Step 4: Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` file and fill in your credentials:

```env
# Server Configuration
PORT=3000
CLIENT_URL=http://localhost:3000

# Session Secret (generate a random string)
SESSION_SECRET=your-random-secret-key-here

# Google OAuth Credentials
GOOGLE_CLIENT_ID=your-google-client-id-here
GOOGLE_CLIENT_SECRET=your-google-client-secret-here

# Microsoft OAuth Credentials
MICROSOFT_CLIENT_ID=your-microsoft-client-id-here
MICROSOFT_CLIENT_SECRET=your-microsoft-client-secret-here
```

**Important**: Replace all placeholder values with your actual credentials!

## Step 5: Start the Server

Run the server:

```bash
npm start
```

You should see:

```
🚀 VoiceGuard AI Server running on http://localhost:3000

📋 OAuth Configuration Status:
   Google OAuth: ✅ Configured
   Microsoft OAuth: ✅ Configured

✨ All OAuth providers configured!
```

## Step 6: Test OAuth Login

1. Open your browser and go to: `http://localhost:3000`
2. Click **"Sign Up"** or **"Login"**
3. Click the **Google** button
   - You should see Google's consent screen
   - Authorize the app
   - You'll be redirected back to VoiceGuard AI
4. Try the **Microsoft** button
   - You should see Microsoft's login dialog
   - Authorize the app
   - You'll be redirected back to VoiceGuard AI

## Troubleshooting

### "Redirect URI mismatch" error

- Make sure your redirect URIs in Google/Facebook console exactly match:
  - Google: `http://localhost:3000/auth/google/callback`
  - Facebook: `http://localhost:3000/auth/facebook/callback`
- No trailing slashes!
- Use `http://` not `https://` for localhost

### "Invalid client" error

- Double-check your Client ID/Secret in `.env` file
- Make sure there are no extra spaces
- Restart the server after changing `.env`

### OAuth providers not configured

- Make sure `.env` file exists (not `.env.example`)
- Check that all credentials are filled in
- Restart the server

### Port already in use

- Change the PORT in `.env` to a different number (e.g., 3001)
- Update redirect URIs in Google/Facebook console to match new port

## Security Notes

⚠️ **Important Security Reminders**:

1. **Never commit `.env` file** to version control
2. **Keep your secrets secret** - don't share Client IDs/Secrets
3. For production:
   - Use HTTPS (not HTTP)
   - Set `cookie.secure: true` in session config
   - Use a strong, random SESSION_SECRET
   - Store credentials in secure environment variables

## Next Steps

Once OAuth is working:

- Add user profile display on homepage
- Implement logout functionality
- Store user data in a database
- Add more OAuth providers (GitHub, Twitter, etc.)

---

**Need Help?**

- Google OAuth docs: https://developers.google.com/identity/protocols/oauth2
- Facebook OAuth docs: https://developers.facebook.com/docs/facebook-login
- Passport.js docs: http://www.passportjs.org/
