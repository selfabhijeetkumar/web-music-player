/**
 * script.js – Web Music Player
 * ============================================================
 * Pure vanilla JavaScript (ES6+). No frameworks required.
 *
 * HOW TO RUN
 * ----------
 * 1. Drop your .mp3 files into a folder called  music/
 *    next to index.html, or set the `file` property to any
 *    HTTP/HTTPS URL.
 * 2. Open index.html in any modern browser.  No server needed.
 * ============================================================
 */

/* ----------------------------------------------------------
   1. Playlist Data
   Add / edit songs here. Each object has:
     title  – display name shown in the UI
     artist – artist / band name
     file   – relative path or full URL to the audio file
   ---------------------------------------------------------- */
const playlist = [
  {
    title: "Sample Song",
    artist: "Unknown Artist",
    file: "music/song1.mp3"
  }
  /*
   * ── ADD MORE SONGS BELOW ──────────────────────────────────
   * { title: "My Track",  artist: "Artist Name", file: "music/track.mp3" },
   * { title: "Another",   artist: "Someone Else", file: "https://example.com/song.mp3" },
   *
   * ── OPTIONAL: Album art support ──────────────────────────
   * Add an `art` property (relative path or URL to an image):
   * { title: "...", artist: "...", file: "...", art: "covers/song1.jpg" },
   * ─────────────────────────────────────────────────────── */
];

/* ----------------------------------------------------------
   2. State
   ---------------------------------------------------------- */
let currentIndex = 0;   // index into playlist[]
let isPlaying    = false;

/* ----------------------------------------------------------
   3. DOM References
   Cache all frequently-used elements once on startup.
   ---------------------------------------------------------- */
const audio         = document.getElementById("audio-player");
const playPauseBtn  = document.getElementById("btn-play-pause");
const prevBtn       = document.getElementById("btn-prev");
const nextBtn       = document.getElementById("btn-next");
const progressBar   = document.getElementById("progress-bar");
const currentTimeEl = document.getElementById("current-time");
const totalDurEl    = document.getElementById("total-duration");
const volumeSlider  = document.getElementById("volume-slider");
const volumeDisplay = document.getElementById("volume-display");
const songTitle     = document.getElementById("song-title");
const songArtist    = document.getElementById("song-artist");
const iconPlay      = document.getElementById("icon-play");
const iconPause     = document.getElementById("icon-pause");
const playlistEl    = document.getElementById("playlist");

/* ----------------------------------------------------------
   4. Helper – Format seconds as  M:SS
   ---------------------------------------------------------- */
/**
 * Converts a number of seconds into a "M:SS" string.
 * @param {number} seconds
 * @returns {string}
 */
function formatTime(seconds) {
  if (isNaN(seconds) || !isFinite(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/* ----------------------------------------------------------
   5. loadSong( index )
   Loads song metadata into the UI and sets the audio source.
   Does NOT automatically play; call playSong() afterwards.
   ---------------------------------------------------------- */
/**
 * Prepares a song for playback without starting it.
 * @param {number} index – index in the playlist array
 */
function loadSong(index) {
  const song = playlist[index];
  if (!song) return;

  // Update song info display
  songTitle.textContent  = song.title;
  songArtist.textContent = song.artist;

  // Update the <audio> source
  audio.src = song.file;

  // Reset progress bar and time display
  progressBar.value = 0;
  updateProgressBarFill(0);
  currentTimeEl.textContent = "0:00";
  totalDurEl.textContent    = "0:00";

  // Update ARIA attributes on the progress bar
  progressBar.setAttribute("aria-valuenow",  0);
  progressBar.setAttribute("aria-valuetext", "0:00 of 0:00");

  // Highlight the active item in the playlist
  highlightPlaylistItem(index);

  /*
   * ── OPTIONAL: Album art support ──────────────────────────
   * If each playlist entry has an `art` property you can
   * update the image like so (add an <img> inside .album-art):
   *
   * const artEl = document.querySelector(".album-art img");
   * if (artEl) {
   *   artEl.src = song.art || "covers/default.jpg";
   *   artEl.alt = song.title + " album art";
   * }
   * ─────────────────────────────────────────────────────── */

  /*
   * ── OPTIONAL: localStorage – remember last played song ───
   * localStorage.setItem("lastIndex", index);
   * ─────────────────────────────────────────────────────── */
}

/* ----------------------------------------------------------
   6. playSong()
   Starts (or resumes) audio playback and updates the UI.
   ---------------------------------------------------------- */
function playSong() {
  audio.play().then(() => {
    isPlaying = true;
    // Swap icons
    iconPlay.classList.add("hidden");
    iconPause.classList.remove("hidden");
    // Update ARIA
    playPauseBtn.setAttribute("aria-label",   "Pause");
    playPauseBtn.setAttribute("aria-pressed", "true");
  }).catch(() => {
    /*
     * Playback can fail if the file is missing or the browser
     * blocks autoplay. Nothing to do but stay paused.
     */
  });
}

/* ----------------------------------------------------------
   7. pauseSong()
   Pauses playback and updates the UI.
   ---------------------------------------------------------- */
function pauseSong() {
  audio.pause();
  isPlaying = false;
  // Swap icons
  iconPlay.classList.remove("hidden");
  iconPause.classList.add("hidden");
  // Update ARIA
  playPauseBtn.setAttribute("aria-label",   "Play");
  playPauseBtn.setAttribute("aria-pressed", "false");
}

/* ----------------------------------------------------------
   8. nextSong()
   Advances to the next song, wrapping around the playlist.
   ---------------------------------------------------------- */
function nextSong() {
  currentIndex = (currentIndex + 1) % playlist.length;
  loadSong(currentIndex);
  if (isPlaying) playSong();

  /*
   * ── OPTIONAL: Shuffle mode ───────────────────────────────
   * if (shuffleEnabled) {
   *   currentIndex = Math.floor(Math.random() * playlist.length);
   * } else {
   *   currentIndex = (currentIndex + 1) % playlist.length;
   * }
   * ─────────────────────────────────────────────────────── */
}

/* ----------------------------------------------------------
   9. prevSong()
   Goes back to the previous song (or restarts current song
   if more than 3 seconds have elapsed).
   ---------------------------------------------------------- */
function prevSong() {
  // If we're more than 3 s into a song, restart it first
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  currentIndex = (currentIndex - 1 + playlist.length) % playlist.length;
  loadSong(currentIndex);
  if (isPlaying) playSong();
}

/* ----------------------------------------------------------
   10. selectSong( index )
   Lets the user pick any song from the playlist UI.
   ---------------------------------------------------------- */
/**
 * Loads and plays the song at the given playlist index.
 * @param {number} index
 */
function selectSong(index) {
  currentIndex = index;
  loadSong(index);
  playSong();
}

/* ----------------------------------------------------------
   11. updateProgressBar()
   Called on the audio "timeupdate" event.
   Syncs the range input and time labels with audio state.
   ---------------------------------------------------------- */
function updateProgressBar() {
  const { currentTime, duration } = audio;
  if (!duration) return;

  const percent = (currentTime / duration) * 100;

  // Update range input value
  progressBar.value = percent;
  updateProgressBarFill(percent);

  // Update time labels
  currentTimeEl.textContent = formatTime(currentTime);
  totalDurEl.textContent    = formatTime(duration);

  // Update ARIA attributes
  progressBar.setAttribute("aria-valuenow",  Math.round(percent));
  progressBar.setAttribute("aria-valuetext",
    `${formatTime(currentTime)} of ${formatTime(duration)}`);
}

/* ----------------------------------------------------------
   12. updateProgressBarFill( percent )
   Applies a CSS gradient to visually fill the range track.
   ---------------------------------------------------------- */
/**
 * Paints the "filled" portion of a range input using a
 * CSS background gradient.
 * @param {number} percent – 0-100
 */
function updateProgressBarFill(percent) {
  const fill = `linear-gradient(to right,
    var(--track-filled) 0%,
    var(--track-filled) ${percent}%,
    var(--track-bg) ${percent}%,
    var(--track-bg) 100%)`;
  progressBar.style.background = fill;
}

/* ----------------------------------------------------------
   13. setProgress( event )
   Called when the user drags / clicks the progress bar.
   Seeks the audio to the chosen position.
   ---------------------------------------------------------- */
/**
 * Seeks audio to the position represented by the range value.
 * @param {Event} event – input / change event from the range input
 */
function setProgress(event) {
  const { duration } = audio;
  if (!duration) return;
  const percent = parseFloat(event.target.value);
  audio.currentTime = (percent / 100) * duration;
  updateProgressBarFill(percent);
}

/* ----------------------------------------------------------
   14. changeVolume( event )
   Called when the volume slider changes.
   ---------------------------------------------------------- */
/**
 * Sets the audio volume and updates the percentage display.
 * @param {Event} event – input event from the volume range input
 */
function changeVolume(event) {
  const value = parseFloat(event.target.value);  // 0.0 – 1.0
  audio.volume = value;

  const pct = Math.round(value * 100);
  volumeDisplay.textContent = `${pct}%`;

  // Update ARIA
  volumeSlider.setAttribute("aria-valuenow",  pct);
  volumeSlider.setAttribute("aria-valuetext", `Volume ${pct}%`);

  // Re-apply fill gradient for volume slider
  const fill = `linear-gradient(to right,
    var(--accent-2) 0%,
    var(--accent-2) ${pct}%,
    var(--track-bg) ${pct}%,
    var(--track-bg) 100%)`;
  volumeSlider.style.background = fill;
}

/* ----------------------------------------------------------
   15. highlightPlaylistItem( index )
   Marks the currently-playing item in the playlist.
   ---------------------------------------------------------- */
/**
 * Adds the active CSS class to the current item and removes
 * it from all others; also updates ARIA selection state.
 * @param {number} index
 */
function highlightPlaylistItem(index) {
  const items = playlistEl.querySelectorAll(".playlist__item");
  items.forEach((item, i) => {
    const isActive = (i === index);
    item.classList.toggle("playlist__item--active", isActive);
    item.setAttribute("aria-selected", isActive);
    // Scroll the active item into view smoothly
    if (isActive) {
      item.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  });
}

/* ----------------------------------------------------------
   16. buildPlaylist()
   Dynamically renders <li> elements from the playlist array.
   ---------------------------------------------------------- */
function buildPlaylist() {
  playlistEl.innerHTML = "";  // clear any previous content

  playlist.forEach((song, index) => {
    const li = document.createElement("li");
    li.className  = "playlist__item";
    li.setAttribute("role",         "option");
    li.setAttribute("aria-selected", "false");
    li.setAttribute("tabindex",      "0");
    li.setAttribute("data-index",    index);

    li.innerHTML = `
      <span class="playlist__item-index" aria-hidden="true">${index + 1}</span>
      <span class="playlist__item-info">
        <span class="playlist__item-title">${escapeHTML(song.title)}</span>
        <span class="playlist__item-artist">${escapeHTML(song.artist)}</span>
      </span>
      <span class="playlist__item-duration" aria-hidden="true"></span>
    `;

    // Click to select song
    li.addEventListener("click", () => selectSong(index));

    // Keyboard: Enter or Space activates the item
    li.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectSong(index);
      }
    });

    playlistEl.appendChild(li);
  });
}

/* ----------------------------------------------------------
   17. escapeHTML( str )
   Prevents XSS when injecting playlist data into innerHTML.
   ---------------------------------------------------------- */
/**
 * Escapes special HTML characters in a string.
 * @param {string} str
 * @returns {string}
 */
function escapeHTML(str) {
  return String(str)
    .replace(/&/g,  "&amp;")
    .replace(/</g,  "&lt;")
    .replace(/>/g,  "&gt;")
    .replace(/"/g,  "&quot;")
    .replace(/'/g, "&#39;");
}

/* ----------------------------------------------------------
   18. Keyboard Shortcuts
   Space     → Play / Pause
   ArrowRight → Next song
   ArrowLeft  → Previous song
   ArrowUp    → Volume up  (+5%)
   ArrowDown  → Volume down (−5%)
   ---------------------------------------------------------- */
document.addEventListener("keydown", (e) => {
  // Ignore shortcuts when focus is inside an interactive widget
  // (e.g., a text input or another range slider)
  const tag = document.activeElement.tagName.toLowerCase();
  const isInteractive = (tag === "input" || tag === "textarea" || tag === "select");
  // Allow ArrowUp/Down for volume only when not on the progress bar
  const onProgressBar = (document.activeElement === progressBar);

  switch (e.key) {
    case " ":
      // Prevent the page from scrolling on Space
      e.preventDefault();
      if (isPlaying) {
        pauseSong();
      } else {
        playSong();
      }
      break;

    case "ArrowRight":
      if (!isInteractive) {
        e.preventDefault();
        nextSong();
      }
      break;

    case "ArrowLeft":
      if (!isInteractive) {
        e.preventDefault();
        prevSong();
      }
      break;

    case "ArrowUp":
      if (!isInteractive && !onProgressBar) {
        e.preventDefault();
        adjustVolume(0.05);
      }
      break;

    case "ArrowDown":
      if (!isInteractive && !onProgressBar) {
        e.preventDefault();
        adjustVolume(-0.05);
      }
      break;
  }
});

/* ----------------------------------------------------------
   19. adjustVolume( delta )
   Helper used by keyboard shortcuts to change volume ±delta.
   ---------------------------------------------------------- */
/**
 * Changes the audio volume by `delta` (clamped to 0–1).
 * @param {number} delta – positive to increase, negative to decrease
 */
function adjustVolume(delta) {
  const newVol = Math.min(1, Math.max(0, audio.volume + delta));
  audio.volume       = newVol;
  volumeSlider.value = newVol;
  // Reuse changeVolume logic to update the display
  changeVolume({ target: { value: newVol } });
}

/* ----------------------------------------------------------
   20. Audio Event Listeners
   ---------------------------------------------------------- */

// Sync progress bar while song plays
audio.addEventListener("timeupdate", updateProgressBar);

// When audio metadata loads, update duration display
audio.addEventListener("loadedmetadata", () => {
  totalDurEl.textContent = formatTime(audio.duration);

  /*
   * ── OPTIONAL: Show duration in playlist items ─────────────
   * const items = playlistEl.querySelectorAll(".playlist__item");
   * if (items[currentIndex]) {
   *   const durEl = items[currentIndex].querySelector(".playlist__item-duration");
   *   if (durEl) durEl.textContent = formatTime(audio.duration);
   * }
   * ─────────────────────────────────────────────────────── */
});

// Auto-next: when a song ends, play the next one
audio.addEventListener("ended", () => {
  /*
   * ── OPTIONAL: Repeat single-song mode ────────────────────
   * if (repeatEnabled) { audio.currentTime = 0; playSong(); return; }
   * ─────────────────────────────────────────────────────── */
  nextSong();
});

/* ----------------------------------------------------------
   21. Control Button Event Listeners
   ---------------------------------------------------------- */
playPauseBtn.addEventListener("click", () => {
  if (isPlaying) {
    pauseSong();
  } else {
    playSong();
  }
});

prevBtn.addEventListener("click", prevSong);
nextBtn.addEventListener("click", nextSong);

/* ----------------------------------------------------------
   22. Progress Bar & Volume Event Listeners
   ---------------------------------------------------------- */
progressBar.addEventListener("input", setProgress);
volumeSlider.addEventListener("input", changeVolume);

/* ----------------------------------------------------------
   23. init()
   Bootstraps the player: builds the playlist UI, loads the
   first song, and applies the initial volume fill.
   ---------------------------------------------------------- */
function init() {
  if (playlist.length === 0) {
    songTitle.textContent  = "No songs in playlist";
    songArtist.textContent = "Add entries to the playlist array in script.js";
    return;
  }

  // Build playlist UI
  buildPlaylist();

  /*
   * ── OPTIONAL: Restore last played song from localStorage ──
   * const saved = parseInt(localStorage.getItem("lastIndex"), 10);
   * if (!isNaN(saved) && saved < playlist.length) {
   *   currentIndex = saved;
   * }
   * ─────────────────────────────────────────────────────── */

  // Load first (or restored) song without auto-playing
  loadSong(currentIndex);

  // Set initial audio volume (matches the HTML default of 0.8)
  audio.volume = parseFloat(volumeSlider.value);

  // Paint initial volume fill
  changeVolume({ target: { value: volumeSlider.value } });
}

// Start the player when the DOM is ready
document.addEventListener("DOMContentLoaded", init);
