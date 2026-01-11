# Linktree with Spotify Integration

A simple, minimalist linktree-style website that displays your profile picture and the song you're currently listening to on Spotify.

## Features

- Clean, simple design
- Profile picture display
- Real-time Spotify currently playing integration
- Auto-refreshes every 5 seconds

## Prerequisites

- Node.js (v14 or higher)
- A Spotify account
- Spotify Developer App credentials

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Create Spotify Developer App

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Log in with your Spotify account
3. Click "Create an App"
4. Fill in the app name and description
5. Once created, you'll see your **Client ID** and **Client Secret**
6. Click "Edit Settings"
7. Add `http://localhost:3000/callback` to the Redirect URIs
8. Save the settings

### 3. Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your Spotify credentials:
   ```
   SPOTIFY_CLIENT_ID=your_client_id_here
   SPOTIFY_CLIENT_SECRET=your_client_secret_here
   SPOTIFY_REDIRECT_URI=http://localhost:3000/callback
   SPOTIFY_REFRESH_TOKEN=your_refresh_token_here
   PORT=3000
   ```

### 4. Get Your Refresh Token

1. Start the server:
   ```bash
   npm start
   ```

2. Visit `http://localhost:3000/login` in your browser
3. Authorize the app with your Spotify account
4. You'll be redirected to a page showing your refresh token
5. Copy the refresh token and add it to your `.env` file
6. Restart the server

### 5. Add Your Profile Picture

Replace `profile.jpg` in the root directory with your own profile picture (recommended size: 500x500px or larger, square aspect ratio).

### 6. Run the Application

```bash
npm start
```

Visit `http://localhost:3000` to see your linktree!

## Deploy to Railway

### Quick Deploy

1. **Create a Railway account** at [railway.app](https://railway.app)

2. **Create a new project** from your GitHub repository
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose this repository
   - Railway will auto-detect the Node.js app

3. **Set up Spotify App for Production**
   - Go to your [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
   - Select your app
   - Click "Edit Settings"
   - Add your Railway URL to Redirect URIs: `https://your-app.railway.app/callback`
   - Save settings

4. **Configure Environment Variables in Railway**

   In your Railway project dashboard, add these variables:

   ```
   SPOTIFY_CLIENT_ID=your_client_id_here
   SPOTIFY_CLIENT_SECRET=your_client_secret_here
   SPOTIFY_REDIRECT_URI=https://your-app.railway.app/callback
   ```

5. **Get Your Refresh Token**
   - After deployment, visit `https://your-app.railway.app/login`
   - Authorize with Spotify
   - Copy the refresh token shown on the page
   - Add it as a Railway environment variable:
     ```
     SPOTIFY_REFRESH_TOKEN=your_refresh_token_here
     ```
   - Railway will automatically redeploy

6. **Upload Your Profile Picture** (Optional)
   - Replace `profile.jpg` in your repository with your own photo
   - Commit and push the changes
   - Railway will automatically redeploy

Your app will be live at `https://your-app.railway.app`

### Railway Tips

- Railway automatically detects your `package.json` and runs `npm start`
- Environment variables can be updated anytime in the Railway dashboard
- Each push to your connected branch triggers an automatic deployment
- Railway provides free tier with generous limits for hobby projects

## Development

For development with auto-reload:

```bash
npm run dev
```

## How It Works

1. **Backend (server.js)**: Handles Spotify OAuth authentication and fetches currently playing track data
2. **Frontend (index.html, style.css, script.js)**: Displays the profile picture and current song
3. The frontend polls the backend every 5 seconds to update the currently playing track

## Customization

### Change Refresh Interval

Edit `script.js` and modify the `REFRESH_INTERVAL` constant (in milliseconds):

```javascript
const REFRESH_INTERVAL = 5000; // 5 seconds
```

### Styling

Modify `style.css` to change colors, fonts, layout, etc.

### Profile Picture

Replace `profile.jpg` with your own image. The CSS will automatically crop it to a circle.

## Troubleshooting

**"Failed to load Spotify data"**
- Make sure your server is running
- Check that your refresh token is valid
- Ensure you have a song playing on Spotify

**"Not currently playing anything"**
- Make sure you're actively playing a song on Spotify
- The integration requires an active playback session

**Authorization errors**
- Check that your Client ID and Client Secret are correct
- Verify that the Redirect URI matches exactly in both your code and Spotify Dashboard
- Try regenerating your refresh token

## License

MIT
