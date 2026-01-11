const API_URL = 'http://localhost:3000/api/now-playing';
const REFRESH_INTERVAL = 5000; // Refresh every 5 seconds

async function fetchNowPlaying() {
    const widget = document.getElementById('spotify-widget');

    try {
        const response = await fetch(API_URL);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch');
        }

        if (!data.isPlaying) {
            widget.innerHTML = '<div class="not-playing">Not currently playing anything</div>';
            return;
        }

        widget.innerHTML = `
            <div class="listening-header">Currently Listening To</div>
            <div class="now-playing">
                <img src="${data.albumArt}" alt="Album Art" class="album-art">
                <div class="song-info">
                    <div class="song-title">${escapeHtml(data.title)}</div>
                    <div class="song-artist">${escapeHtml(data.artist)}</div>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error fetching now playing:', error);
        widget.innerHTML = `<div class="error">Failed to load Spotify data</div>`;
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initial fetch
fetchNowPlaying();

// Refresh periodically
setInterval(fetchNowPlaying, REFRESH_INTERVAL);
