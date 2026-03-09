/**
 * ================================================
 * Web Music Player - script.js
 * A beginner-friendly vanilla JavaScript music player
 * ================================================
 */

// ================================================
// DEMO PLAYLIST
// Using free audio samples from reliable sources
// Replace 'file' URLs with your local files in music/ folder
// ================================================
const playlist = [
    {
        title: "Summer Breeze",
        artist: "Relaxing Vibes",
        file: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
    },
    {
        title: "Digital Dreams",
        artist: "Electronic Beats",
        file: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
    },
    {
        title: "Midnight Jazz",
        artist: "Smooth Grooves",
        file: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
    },
    {
        title: "Morning Coffee",
        artist: "Acoustic Sessions",
        file: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
    },
    {
        title: "Urban Flow",
        artist: "Hip Hop Beats",
        file: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"
    }
];

// ================================================
// DOM ELEMENTS
// Cache all DOM elements for better performance
// ================================================
const audioPlayer = document.getElementById('audioPlayer');
const playPauseBtn = document.getElementById('playPauseBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const progressBar = document.getElementById('progressBar');
const currentTimeEl = document.getElementById('currentTime');
const totalTimeEl = document.getElementById('totalTime');
const volumeSlider = document.getElementById('volumeSlider');
const muteBtn = document.getElementById('muteBtn');
const songTitleEl = document.getElementById('songTitle');
const songArtistEl = document.getElementById('songArtist');
const playlistEl = document.getElementById('playlist');
const albumArtEl = document.getElementById('albumArt');

// Icon elements
const playIcon = document.querySelector('.play-icon');
const pauseIcon = document.querySelector('.pause-icon');
const volumeHighIcon = document.querySelector('.volume-high-icon');
const volumeMuteIcon = document.querySelector('.volume-mute-icon');

// ================================================
// STATE VARIABLES
// ================================================
let currentSongIndex = 0;
let isPlaying = false;
let isMuted = false;
let previousVolume = 75;

// ================================================
// INITIALIZATION
// ================================================

/**
 * Initialize the music player
 * Called when the page loads
 */
function init() {
    // Set initial volume
    audioPlayer.volume = volumeSlider.value / 100;
    
    // Generate playlist UI
    renderPlaylist();
    
    // Load first song
    loadSong(playlist[currentSongIndex]);
    
    // Setup event listeners
    setupEventListeners();
    
    // Setup keyboard shortcuts
    setupKeyboardControls();
    
    console.log('🎵 Music player initialized!');
    console.log('📋 Playlist loaded:', playlist.length, 'songs');
}

/**
 * Render the playlist in the UI
 */
function renderPlaylist() {
    playlistEl.innerHTML = '';
    
    playlist.forEach((song, index) => {
        const li = document.createElement('li');
        li.className = 'playlist-item';
        li.setAttribute('role', 'listitem');
        li.setAttribute('tabindex', '0');
        li.setAttribute('data-index', index);
        
        // Create playing icon (visible only for current song)
        const iconSvg = `
            <svg class="playlist-item-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z"/>
            </svg>
        `;
        
        li.innerHTML = `
            ${iconSvg}
            <div class="playlist-item-info">
                <div class="playlist-item-title">${song.title}</div>
                <div class="playlist-item-artist">${song.artist}</div>
            </div>
        `;
        
        // Click to play song
        li.addEventListener('click', () => selectSong(index));
        
        // Keyboard support for playlist
        li.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                selectSong(index);
            }
        });
        
        playlistEl.appendChild(li);
    });
    
    // Highlight current song
    updatePlaylistHighlight();
}

/**
 * Update the visual highlight for currently playing song
 */
function updatePlaylistHighlight() {
    const items = playlistEl.querySelectorAll('.playlist-item');
    
    items.forEach((item, index) => {
        if (index === currentSongIndex) {
            item.classList.add('active', 'playing');
            item.setAttribute('aria-current', 'true');
        } else {
            item.classList.remove('active', 'playing');
            item.removeAttribute('aria-current');
        }
    });
}

// ================================================
// SONG LOADING & PLAYBACK
// ================================================

/**
 * Load a song into the audio player
 * @param {Object} song - Song object with title, artist, and file properties
 */
function loadSong(song) {
    // Update song info display
    songTitleEl.textContent = song.title;
    songArtistEl.textContent = song.artist;
    
    // Set audio source
    audioPlayer.src = song.file;
    
    // Update playlist highlight
    updatePlaylistHighlight();
    
    // Reset progress bar
    progressBar.value = 0;
    currentTimeEl.textContent = '0:00';
    
    // Update ARIA attributes
    songTitleEl.setAttribute('aria-label', `Now playing: ${song.title} by ${song.artist}`);
    
    console.log(`🎶 Loaded: ${song.title} - ${song.artist}`);
}

/**
 * Play the current song
 */
function playSong() {
    audioPlayer.play();
    isPlaying = true;
    
    // Update button appearance
    playIcon.style.display = 'none';
    pauseIcon.style.display = 'block';
    playPauseBtn.setAttribute('aria-label', 'Pause');
    playPauseBtn.setAttribute('title', 'Pause (Space)');
    
    // Add playing class for animation
    albumArtEl.classList.add('playing');
    progressBar.classList.add('playing');
    
    // Update ARIA
    playPauseBtn.setAttribute('aria-label', 'Pause');
    
    console.log('▶️ Playing:', playlist[currentSongIndex].title);
}

/**
 * Pause the current song
 */
function pauseSong() {
    audioPlayer.pause();
    isPlaying = false;
    
    // Update button appearance
    playIcon.style.display = 'block';
    pauseIcon.style.display = 'none';
    playPauseBtn.setAttribute('aria-label', 'Play');
    playPauseBtn.setAttribute('title', 'Play (Space)');
    
    // Remove playing class
    albumArtEl.classList.remove('playing');
    progressBar.classList.remove('playing');
    
    console.log('⏸️ Paused');
}

/**
 * Toggle play/pause
 */
function togglePlayPause() {
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
}

/**
 * Play the next song in the playlist
 */
function nextSong() {
    currentSongIndex++;
    
    // Loop back to beginning if at end
    if (currentSongIndex >= playlist.length) {
        currentSongIndex = 0;
    }
    
    loadSong(playlist[currentSongIndex]);
    
    if (isPlaying) {
        playSong();
    }
    
    console.log('⏭️ Next song:', playlist[currentSongIndex].title);
}

/**
 * Play the previous song in the playlist
 */
function prevSong() {
    currentSongIndex--;
    
    // Loop to end if at beginning
    if (currentSongIndex < 0) {
        currentSongIndex = playlist.length - 1;
    }
    
    loadSong(playlist[currentSongIndex]);
    
    if (isPlaying) {
        playSong();
    }
    
    console.log('⏮️ Previous song:', playlist[currentSongIndex].title);
}

/**
 * Select and play a specific song from playlist
 * @param {number} index - Index of the song in the playlist
 */
function selectSong(index) {
    if (index >= 0 && index < playlist.length) {
        currentSongIndex = index;
        loadSong(playlist[currentSongIndex]);
        playSong();
    }
}

// ================================================
// PROGRESS BAR
// ================================================

/**
 * Update the progress bar as song plays
 */
function updateProgressBar() {
    // Get current time and duration
    const { currentTime, duration } = audioPlayer;
    
    // Check if duration is valid (not NaN)
    if (isNaN(duration)) {
        return;
    }
    
    // Calculate progress percentage
    const progressPercent = (currentTime / duration) * 100;
    
    // Update progress bar
    progressBar.value = progressPercent;
    
    // Update ARIA
    progressBar.setAttribute('aria-valuenow', Math.round(progressPercent));
    
    // Update current time display
    currentTimeEl.textContent = formatTime(currentTime);
}

/**
 * Set the song progress when user drags the progress bar
 */
function setProgress() {
    const duration = audioPlayer.duration;
    const value = progressBar.value;
    
    // Calculate new time
    const newTime = (value / 100) * duration;
    
    // Set new time
    audioPlayer.currentTime = newTime;
    
    console.log(`📍 Seeked to: ${formatTime(newTime)}`);
}

/**
 * Format time in seconds to MM:SS format
 * @param {number} seconds - Time in seconds
 * @returns {string} Formatted time string
 */
function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    
    // Add leading zero to seconds if needed
    return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
}

// ================================================
// VOLUME CONTROL
// ================================================

/**
 * Change the volume
 */
function changeVolume() {
    const value = volumeSlider.value;
    
    // Update audio volume (0 to 1)
    audioPlayer.volume = value / 100;
    
    // Update ARIA
    volumeSlider.setAttribute('aria-valuenow', value);
    
    // Handle mute state
    if (value == 0) {
        isMuted = true;
        updateVolumeIcon(true);
    } else if (isMuted) {
        isMuted = false;
        updateVolumeIcon(false);
    }
    
    // Save previous volume for unmute
    if (value > 0) {
        previousVolume = value;
    }
}

/**
 * Toggle mute/unmute
 */
function toggleMute() {
    if (isMuted) {
        // Unmute - restore previous volume
        volumeSlider.value = previousVolume;
        audioPlayer.volume = previousVolume / 100;
        isMuted = false;
        updateVolumeIcon(false);
    } else {
        // Mute - set to 0
        volumeSlider.value = 0;
        audioPlayer.volume = 0;
        isMuted = true;
        updateVolumeIcon(true);
    }
    
    // Update ARIA
    volumeSlider.setAttribute('aria-valuenow', volumeSlider.value);
}

/**
 * Update volume icon based on mute state
 * @param {boolean} isMuted - Whether audio is muted
 */
function updateVolumeIcon(isMuted) {
    if (isMuted) {
        volumeHighIcon.style.display = 'none';
        volumeMuteIcon.style.display = 'block';
        muteBtn.setAttribute('aria-label', 'Unmute');
    } else {
        volumeHighIcon.style.display = 'block';
        volumeMuteIcon.style.display = 'none';
        muteBtn.setAttribute('aria-label', 'Mute');
    }
}

// ================================================
// EVENT LISTENERS
// ================================================

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Play/Pause button
    playPauseBtn.addEventListener('click', togglePlayPause);
    
    // Previous button
    prevBtn.addEventListener('click', prevSong);
    
    // Next button
    nextBtn.addEventListener('click', nextSong);
    
    // Progress bar - update as song plays
    audioPlayer.addEventListener('timeupdate', updateProgressBar);
    
    // Progress bar - seek when changed
    progressBar.addEventListener('input', setProgress);
    
    // Volume slider
    volumeSlider.addEventListener('input', changeVolume);
    
    // Mute button
    muteBtn.addEventListener('click', toggleMute);
    
    // Auto-play next song when current song ends
    audioPlayer.addEventListener('ended', nextSong);
    
    // Update total duration when metadata loads
    audioPlayer.addEventListener('loadedmetadata', () => {
        totalTimeEl.textContent = formatTime(audioPlayer.duration);
        progressBar.setAttribute('aria-valuemax', Math.round(audioPlayer.duration));
    });
    
    // Handle errors
    audioPlayer.addEventListener('error', (e) => {
        console.error('❌ Error loading audio:', e);
        alert('Error loading audio file. Please check the file path.');
    });
}

// ================================================
// KEYBOARD CONTROLS
// ================================================

/**
 * Setup keyboard shortcuts
 * Space → Play/Pause
 * ArrowRight → Next
 * ArrowLeft → Previous
 * ArrowUp → Volume Up
 * ArrowDown → Volume Down
 */
function setupKeyboardControls() {
    document.addEventListener('keydown', (e) => {
        // Ignore if user is typing in an input field
        if (e.target.tagName === 'INPUT') {
            return;
        }
        
        switch (e.key) {
            case ' ':
                e.preventDefault();
                togglePlayPause();
                break;
                
            case 'ArrowRight':
                e.preventDefault();
                nextSong();
                break;
                
            case 'ArrowLeft':
                e.preventDefault();
                prevSong();
                break;
                
            case 'ArrowUp':
                e.preventDefault();
                increaseVolume();
                break;
                
            case 'ArrowDown':
                e.preventDefault();
                decreaseVolume();
                break;
        }
    });
}

/**
 * Increase volume by 10%
 */
function increaseVolume() {
    let newVolume = parseInt(volumeSlider.value) + 10;
    if (newVolume > 100) newVolume = 100;
    volumeSlider.value = newVolume;
    changeVolume();
}

/**
 * Decrease volume by 10%
 */
function decreaseVolume() {
    let newVolume = parseInt(volumeSlider.value) - 10;
    if (newVolume < 0) newVolume = 0;
    volumeSlider.value = newVolume;
    changeVolume();
}

// ================================================
// OPTIONAL ENHANCEMENTS (Commented)
// ================================================

/*
// ===== SHUFFLE FEATURE =====
let isShuffled = false;
let shuffleBtn;

// Add shuffle button to controls
function addShuffleButton() {
    // Add button HTML in controls div
    const controls = document.querySelector('.controls');
    shuffleBtn = document.createElement('button');
    shuffleBtn.className = 'control-btn shuffle-btn';
    shuffleBtn.setAttribute('aria-label', 'Shuffle');
    shuffleBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/></svg>';
    controls.insertBefore(shuffleBtn, prevBtn);
    
    shuffleBtn.addEventListener('click', toggleShuffle);
}

function toggleShuffle() {
    isShuffled = !isShuffled;
    shuffleBtn.classList.toggle('active', isShuffled);
    shuffleBtn.setAttribute('aria-pressed', isShuffled);
}

// ===== REPEAT FEATURE =====
let repeatMode = 'none'; // 'none', 'all', 'one'
let repeatBtn;

// Add repeat button to controls
function addRepeatButton() {
    // Similar to shuffle button
}

function toggleRepeat() {
    // Cycle through: none → all → one → none
}

// ===== ALBUM ART =====
function updateAlbumArt(url) {
    // Update album art image
    const albumArtImg = document.createElement('img');
    albumArtImg.src = url;
    albumArtImg.alt = 'Album art';
    albumArtEl.innerHTML = '';
    albumArtEl.appendChild(albumArtImg);
}

// ===== LOCAL STORAGE PERSISTENCE =====
function saveLastPlayed() {
    localStorage.setItem('lastPlayedSong', currentSongIndex);
    localStorage.setItem('lastPlayedTime', audioPlayer.currentTime);
}

function loadLastPlayed() {
    const lastSong = localStorage.getItem('lastPlayedSong');
    const lastTime = localStorage.getItem('lastPlayedTime');
    
    if (lastSong !== null) {
        currentSongIndex = parseInt(lastSong);
        loadSong(playlist[currentSongIndex]);
        
        if (lastTime) {
            audioPlayer.currentTime = parseFloat(lastTime);
        }
    }
}

// Save periodically
audioPlayer.addEventListener('timeupdate', () => {
    // Throttle to avoid too many writes
    if (Math.floor(audioPlayer.currentTime) % 5 === 0) {
        saveLastPlayed();
    }
});
*/

// ================================================
// START THE APPLICATION
// ================================================

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);

