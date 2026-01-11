require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Spotify API credentials
const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const REDIRECT_URI = process.env.SPOTIFY_REDIRECT_URI;
let REFRESH_TOKEN = process.env.SPOTIFY_REFRESH_TOKEN;
let accessToken = null;
let tokenExpiryTime = null;

// Get access token using refresh token
async function getAccessToken() {
    if (accessToken && tokenExpiryTime && Date.now() < tokenExpiryTime) {
        return accessToken;
    }

    try {
        const response = await axios.post(
            'https://accounts.spotify.com/api/token',
            new URLSearchParams({
                grant_type: 'refresh_token',
                refresh_token: REFRESH_TOKEN
            }),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Authorization': 'Basic ' + Buffer.from(CLIENT_ID + ':' + CLIENT_SECRET).toString('base64')
                }
            }
        );

        accessToken = response.data.access_token;
        tokenExpiryTime = Date.now() + (response.data.expires_in * 1000) - 60000; // Refresh 1 min before expiry
        return accessToken;
    } catch (error) {
        console.error('Error getting access token:', error.response?.data || error.message);
        throw error;
    }
}

// Authorization endpoint - generates the authorization URL
app.get('/login', (req, res) => {
    const scope = 'user-read-currently-playing user-read-playback-state';
    const authUrl = 'https://accounts.spotify.com/authorize?' +
        new URLSearchParams({
            response_type: 'code',
            client_id: CLIENT_ID,
            scope: scope,
            redirect_uri: REDIRECT_URI
        });
    res.redirect(authUrl);
});

// Callback endpoint - exchanges code for tokens
app.get('/callback', async (req, res) => {
    const code = req.query.code;

    try {
        const response = await axios.post(
            'https://accounts.spotify.com/api/token',
            new URLSearchParams({
                grant_type: 'authorization_code',
                code: code,
                redirect_uri: REDIRECT_URI
            }),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Authorization': 'Basic ' + Buffer.from(CLIENT_ID + ':' + CLIENT_SECRET).toString('base64')
                }
            }
        );

        const { access_token, refresh_token } = response.data;
        accessToken = access_token;
        REFRESH_TOKEN = refresh_token;

        res.send(`
            <html>
                <head>
                    <title>Spotify Authorization Success</title>
                    <style>
                        body { font-family: sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
                        pre { background: #f4f4f4; padding: 15px; border-radius: 5px; overflow-x: auto; }
                        .success { color: #1DB954; }
                    </style>
                </head>
                <body>
                    <h2 class="success">✓ Authorization successful!</h2>
                    <p><strong>For local development:</strong> Add this refresh token to your <code>.env</code> file:</p>
                    <pre>SPOTIFY_REFRESH_TOKEN=${refresh_token}</pre>
                    <p><strong>For Railway deployment:</strong> Add this as an environment variable named <code>SPOTIFY_REFRESH_TOKEN</code> in your Railway dashboard.</p>
                    <p>Then restart/redeploy your server.</p>
                </body>
            </html>
        `);
    } catch (error) {
        console.error('Error in callback:', error.response?.data || error.message);
        res.status(500).send('Authentication failed');
    }
});

// Get currently playing track
app.get('/api/now-playing', async (req, res) => {
    try {
        const token = await getAccessToken();

        const response = await axios.get(
            'https://api.spotify.com/v1/me/player/currently-playing',
            {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        if (response.status === 204 || !response.data || !response.data.item) {
            return res.json({ isPlaying: false });
        }

        const track = response.data.item;
        res.json({
            isPlaying: true,
            title: track.name,
            artist: track.artists.map(artist => artist.name).join(', '),
            album: track.album.name,
            albumArt: track.album.images[0]?.url,
            songUrl: track.external_urls.spotify
        });
    } catch (error) {
        if (error.response?.status === 401) {
            return res.status(401).json({ error: 'Token expired or invalid' });
        }
        if (error.response?.status === 204) {
            return res.json({ isPlaying: false });
        }
        console.error('Error fetching now playing:', error.response?.data || error.message);
        res.status(500).json({ error: 'Failed to fetch currently playing track' });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
    if (!REFRESH_TOKEN || REFRESH_TOKEN === 'your_refresh_token_here') {
        console.log('\n⚠️  No refresh token found!');
        console.log(`🔗 Visit your-app-url/login to authorize Spotify\n`);
    }
});
