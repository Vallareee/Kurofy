const artistKey = new URLSearchParams(window.location.search).get("artist");
const artist = ARTISTS[artistKey];

if (!artist) {
  document.body.innerHTML = "<main class='not-found'><h1>Artist not found</h1><a href='home.html'>Back to playlists</a></main>";
  throw new Error("Artist not found");
}

const elements = {
  artistImage: document.getElementById("artistImage"), artistName: document.getElementById("artistName"), artistText: document.getElementById("artistText"), songList: document.getElementById("songList"), player: document.getElementById("player"), playPause: document.getElementById("playPause"), next: document.getElementById("next"), previous: document.getElementById("prev"), shuffle: document.getElementById("shuffle"), loop: document.getElementById("loop"), progress: document.getElementById("progressBar"), progressGif: document.querySelector(".progress-gif"), progressTrack: document.querySelector(".progress-track"), currentTime: document.getElementById("currentTime"), totalTime: document.getElementById("totalTime"), card: document.querySelector(".artist-card")
};
const audio = new Audio();
const songButtons = [];
let currentIndex = 0;
let shuffleEnabled = false;
let repeatMode = 0;

elements.artistName.textContent = artist.name;
elements.artistImage.src = artist.cover;
document.title = `Kurofy — ${artist.name}`;

artist.songs.forEach((song, index) => {
  const button = document.createElement("button");
  button.className = "song-item";
  button.type = "button";
  button.innerHTML = `<span class="song-title"></span><span class="song-duration"></span>`;
  button.querySelector(".song-title").textContent = song.title;
  button.querySelector(".song-duration").textContent = song.duration;
  button.addEventListener("click", () => playSong(index));
  elements.songList.appendChild(button);
  songButtons.push(button);
});

function formatTime(seconds) { if (!Number.isFinite(seconds)) return "0:00"; return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`; }
function setPlayIcon() { elements.playPause.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"></circle><polygon points="10,8 16,12 10,16"></polygon></svg>'; }
function setPauseIcon() { elements.playPause.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"></circle><line x1="10" y1="8" x2="10" y2="16"></line><line x1="14" y1="8" x2="14" y2="16"></line></svg>'; }
function updateActiveSong() { songButtons.forEach((button, index) => button.classList.toggle("active", index === currentIndex)); }
function updateArtwork(image) { elements.artistImage.classList.add("fade-out"); window.setTimeout(() => { elements.artistImage.src = image; elements.artistImage.classList.remove("fade-out"); }, 180); }
function playSong(index) { currentIndex = index; const song = artist.songs[index]; audio.src = song.file; audio.currentTime = 0; elements.player.classList.remove("hidden"); elements.artistText.hidden = true; updateActiveSong(); updateArtwork(song.album); audio.play().catch(() => setPlayIcon()); }
function nextSong() { if (shuffleEnabled && artist.songs.length > 1) { let nextIndex; do { nextIndex = Math.floor(Math.random() * artist.songs.length); } while (nextIndex === currentIndex); playSong(nextIndex); return; } playSong((currentIndex + 1) % artist.songs.length); }
function updateProgress() { const percent = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0; elements.progress.value = percent; elements.currentTime.textContent = formatTime(audio.currentTime); const trackWidth = elements.progressTrack.clientWidth; elements.progressGif.style.left = `${(percent / 100) * trackWidth}px`; }

elements.playPause.addEventListener("click", () => { if (!audio.src) playSong(currentIndex); else if (audio.paused) audio.play(); else audio.pause(); });
elements.next.addEventListener("click", nextSong);
elements.previous.addEventListener("click", () => playSong((currentIndex - 1 + artist.songs.length) % artist.songs.length));
elements.shuffle.addEventListener("click", () => { shuffleEnabled = !shuffleEnabled; elements.shuffle.classList.toggle("active", shuffleEnabled); });
elements.loop.addEventListener("click", () => { repeatMode = (repeatMode + 1) % 3; elements.loop.classList.toggle("active", repeatMode > 0); elements.loop.classList.toggle("repeat-one", repeatMode === 1); });
elements.progress.addEventListener("input", () => { if (audio.duration) { audio.currentTime = (elements.progress.value / 100) * audio.duration; updateProgress(); } });
audio.addEventListener("play", setPauseIcon); audio.addEventListener("pause", setPlayIcon); audio.addEventListener("timeupdate", updateProgress); audio.addEventListener("loadedmetadata", () => { elements.totalTime.textContent = formatTime(audio.duration); updateProgress(); });
audio.addEventListener("ended", () => { if (repeatMode === 1) { audio.currentTime = 0; audio.play(); } else if (shuffleEnabled || currentIndex < artist.songs.length - 1 || repeatMode === 2) { nextSong(); } else { setPlayIcon(); } });
elements.card.addEventListener("mousemove", event => { const rect = elements.card.getBoundingClientRect(); const x = (event.clientX - rect.left - rect.width / 2) / 50; const y = (event.clientY - rect.top - rect.height / 2) / 50; elements.artistImage.style.transform = `scale(1.03) translate(${x}px, ${y}px)`; });
elements.card.addEventListener("mouseleave", () => { elements.artistImage.style.transform = "scale(1)"; });
