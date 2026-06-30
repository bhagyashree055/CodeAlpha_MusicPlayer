const SONGS = [
  { title: "Midnight Drive",       artist: "Neon Pulse",       src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",  cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&h=400&fit=crop" },
  { title: "Velvet Skies",         artist: "Aurora Lane",      src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",  cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop" },
  { title: "Echoes of You",        artist: "Lumen",            src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",  cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=400&fit=crop" },
  { title: "Crystal Waves",        artist: "Ocean Theory",     src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",  cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop" },
  { title: "Golden Hour",          artist: "Sunset Boulevard", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",  cover: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=400&h=400&fit=crop" },
  { title: "Neon Lights",          artist: "Tokyo Static",     src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",  cover: "https://images.unsplash.com/photo-1493676304819-0d7a8d026dcf?w=400&h=400&fit=crop" },
  { title: "Lost in Reverie",      artist: "Dream Cassette",   src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",  cover: "https://images.unsplash.com/photo-1499415479124-43c32433a620?w=400&h=400&fit=crop" },
  { title: "Stargazer",            artist: "Cosmic Ash",       src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",  cover: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=400&h=400&fit=crop" },
  { title: "Paper Hearts",         artist: "The Quiet Hours",  src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",  cover: "https://images.unsplash.com/photo-1465225314224-587cd83d322b?w=400&h=400&fit=crop" },
  { title: "Until Forever",        artist: "Glass Animals",    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3", cover: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&h=400&fit=crop" },
  { title: "Open Roads",           artist: "Wanderlight",      src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3", cover: "https://images.unsplash.com/photo-1485579149621-3123dd979885?w=400&h=400&fit=crop" },
  { title: "Aurora Borealis",      artist: "Polar Bloom",      src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3", cover: "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=400&h=400&fit=crop" }
];

// --- Element refs ---
const $ = (id) => document.getElementById(id);
const audio = $("audio");
const playlistEl = $("playlist");
const recentEl = $("recent");
const songCountEl = $("songCount");
const searchInput = $("searchInput");
const cover = $("cover");
const art = $("art");
const titleEl = $("title");
const artistEl = $("artist");
const currentEl = $("current");
const durationEl = $("duration");
const progress = $("progress");
const progressFill = $("progressFill");
const progressThumb = $("progressThumb");
const playBtn = $("playBtn");
const playIcon = $("playIcon");
const pauseIcon = $("pauseIcon");
const prevBtn = $("prevBtn");
const nextBtn = $("nextBtn");
const shuffleBtn = $("shuffleBtn");
const repeatBtn = $("repeatBtn");
const favBtn = $("favBtn");
const muteBtn = $("muteBtn");
const volTrack = $("volTrack");
const volFill = $("volFill");
const volThumb = $("volThumb");
const eqEl = $("eq");
const toastEl = $("toast");
const themeBtn = $("themeBtn");
const miniBtn = $("miniBtn");

// --- State ---
let currentIndex = 0;
let isPlaying = false;
let isShuffle = false;
let repeatMode = 0; // 0 = off, 1 = all, 2 = one
let volume = 0.7;
let lastVolume = 0.7;
let favorites = new Set(JSON.parse(localStorage.getItem("aurora.favs") || "[]"));
let recent = JSON.parse(localStorage.getItem("aurora.recent") || "[]");
let filtered = [...SONGS];

// --- Helpers ---
const fmt = (s) => {
  if (!isFinite(s)) return "0:00";
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
};

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

// --- Render playlist ---
function renderPlaylist() {
  playlistEl.innerHTML = "";
  filtered.forEach((song) => {
    const idx = SONGS.indexOf(song);
    const li = document.createElement("li");
    li.className = "song-row" + (idx === currentIndex ? " active" : "");
    li.innerHTML = `
      <img src="${song.cover}" alt="" loading="lazy" />
      <div class="info"><b>${song.title}</b><span>${song.artist}</span></div>
      <span class="dur">${favorites.has(idx) ? "♥" : ""}</span>
    `;
    li.addEventListener("click", () => loadSong(idx, true));
    playlistEl.appendChild(li);
  });
  songCountEl.textContent = filtered.length;
  renderRecent();
}

function renderRecent() {
  recentEl.innerHTML = "";
  recent.slice(0, 5).forEach((idx) => {
    const song = SONGS[idx];
    if (!song) return;
    const li = document.createElement("li");
    li.className = "song-row" + (idx === currentIndex ? " active" : "");
    li.innerHTML = `
      <img src="${song.cover}" alt="" loading="lazy" />
      <div class="info"><b>${song.title}</b><span>${song.artist}</span></div>
    `;
    li.addEventListener("click", () => loadSong(idx, true));
    recentEl.appendChild(li);
  });
}

// --- Load + play ---
function loadSong(index, autoplay = false) {
  if (index < 0 || index >= SONGS.length) return;
  const song = SONGS[index];
  currentIndex = index;

  // fade text
  titleEl.classList.add("swap");
  artistEl.classList.add("swap");
  cover.style.opacity = "0";

  setTimeout(() => {
    titleEl.textContent = song.title;
    artistEl.textContent = song.artist;
    cover.src = song.cover;
    cover.onload = () => (cover.style.opacity = "1");
    titleEl.classList.remove("swap");
    artistEl.classList.remove("swap");
  }, 200);

  audio.src = song.src;
  updateFavBtn();
  renderPlaylist();

  // Track in recent
  recent = [index, ...recent.filter((i) => i !== index)].slice(0, 10);
  localStorage.setItem("aurora.recent", JSON.stringify(recent));

  if (autoplay) {
    audio.play().then(() => {
      setPlaying(true);
      toast(`Now Playing — ${song.title}`);
    }).catch(() => {});
  }
}

function setPlaying(state) {
  isPlaying = state;
  playIcon.style.display = state ? "none" : "block";
  pauseIcon.style.display = state ? "block" : "none";
  art.classList.toggle("spinning", state);
  eqEl.classList.toggle("on", state);
}

function togglePlay() {
  if (!audio.src) { loadSong(currentIndex, true); return; }
  if (audio.paused) {
    audio.play().then(() => setPlaying(true)).catch(() => {});
  } else {
    audio.pause();
    setPlaying(false);
  }
}

function next() {
  if (isShuffle) {
    let r;
    do { r = Math.floor(Math.random() * SONGS.length); } while (r === currentIndex && SONGS.length > 1);
    loadSong(r, true);
  } else {
    loadSong((currentIndex + 1) % SONGS.length, true);
  }
}

function prev() {
  if (audio.currentTime > 3) { audio.currentTime = 0; return; }
  loadSong((currentIndex - 1 + SONGS.length) % SONGS.length, true);
}

// --- Audio events ---
audio.addEventListener("loadedmetadata", () => {
  durationEl.textContent = fmt(audio.duration);
});
audio.addEventListener("timeupdate", () => {
  const pct = (audio.currentTime / (audio.duration || 1)) * 100;
  progressFill.style.width = pct + "%";
  progressThumb.style.left = pct + "%";
  currentEl.textContent = fmt(audio.currentTime);
  progress.setAttribute("aria-valuenow", Math.round(pct));
});
audio.addEventListener("ended", () => {
  if (repeatMode === 2) { audio.currentTime = 0; audio.play(); return; }
  if (repeatMode === 1 || isShuffle || currentIndex < SONGS.length - 1) next();
  else setPlaying(false);
});
audio.addEventListener("play", () => setPlaying(true));
audio.addEventListener("pause", () => setPlaying(false));

// --- Controls ---
playBtn.addEventListener("click", togglePlay);
nextBtn.addEventListener("click", next);
prevBtn.addEventListener("click", prev);

shuffleBtn.addEventListener("click", () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle("active", isShuffle);
  toast(`Shuffle ${isShuffle ? "On" : "Off"}`);
});

repeatBtn.addEventListener("click", () => {
  repeatMode = (repeatMode + 1) % 3;
  repeatBtn.classList.toggle("active", repeatMode > 0);
  repeatBtn.style.color = repeatMode === 2 ? "var(--accent-2)" : "";
  toast(`Repeat ${["Off", "All", "One"][repeatMode]}`);
});

favBtn.addEventListener("click", () => {
  if (favorites.has(currentIndex)) favorites.delete(currentIndex);
  else { favorites.add(currentIndex); toast("Added to favorites"); }
  localStorage.setItem("aurora.favs", JSON.stringify([...favorites]));
  updateFavBtn();
  renderPlaylist();
});

function updateFavBtn() {
  favBtn.classList.toggle("active", favorites.has(currentIndex));
}

// --- Progress seek ---
function seekFromEvent(e) {
  const rect = progress.getBoundingClientRect();
  const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
  const pct = Math.max(0, Math.min(1, x / rect.width));
  if (audio.duration) audio.currentTime = pct * audio.duration;
}
let seeking = false;
progress.addEventListener("mousedown", (e) => { seeking = true; seekFromEvent(e); });
window.addEventListener("mousemove", (e) => { if (seeking) seekFromEvent(e); });
window.addEventListener("mouseup", () => (seeking = false));
progress.addEventListener("touchstart", (e) => { seeking = true; seekFromEvent(e); }, { passive: true });
window.addEventListener("touchmove", (e) => { if (seeking) seekFromEvent(e); }, { passive: true });
window.addEventListener("touchend", () => (seeking = false));

// --- Volume ---
function setVolume(v) {
  volume = Math.max(0, Math.min(1, v));
  audio.volume = volume;
  volFill.style.width = volume * 100 + "%";
  volThumb.style.left = volume * 100 + "%";
  if (volume === 0) muteBtn.classList.add("active");
  else muteBtn.classList.remove("active");
}
function volFromEvent(e) {
  const rect = volTrack.getBoundingClientRect();
  const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
  setVolume(x / rect.width);
}
let vSeek = false;
volTrack.addEventListener("mousedown", (e) => { vSeek = true; volFromEvent(e); });
window.addEventListener("mousemove", (e) => { if (vSeek) volFromEvent(e); });
window.addEventListener("mouseup", () => (vSeek = false));
muteBtn.addEventListener("click", () => {
  if (volume > 0) { lastVolume = volume; setVolume(0); toast("Muted"); }
  else { setVolume(lastVolume || 0.7); toast("Unmuted"); }
});

// --- Search ---
searchInput.addEventListener("input", (e) => {
  const q = e.target.value.toLowerCase().trim();
  filtered = SONGS.filter((s) => s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q));
  renderPlaylist();
});

// --- Theme + mini ---
if (localStorage.getItem("aurora.theme") === "light") document.body.classList.add("light");
themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("light");
  localStorage.setItem("aurora.theme", document.body.classList.contains("light") ? "light" : "dark");
  toast(`${document.body.classList.contains("light") ? "Light" : "Dark"} mode`);
});
miniBtn.addEventListener("click", () => {
  document.body.classList.toggle("mini");
  toast(document.body.classList.contains("mini") ? "Mini player" : "Full player");
});

// --- Keyboard shortcuts ---
window.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;
  switch (e.code) {
    case "Space":     e.preventDefault(); togglePlay(); break;
    case "ArrowLeft":  prev(); break;
    case "ArrowRight": next(); break;
    case "ArrowUp":    e.preventDefault(); setVolume(volume + 0.05); break;
    case "ArrowDown":  e.preventDefault(); setVolume(volume - 0.05); break;
    case "KeyM":       muteBtn.click(); break;
    case "KeyS":       shuffleBtn.click(); break;
    case "KeyR":       repeatBtn.click(); break;
    case "KeyF":       favBtn.click(); break;
  }
});

// --- Ripple effect ---
document.querySelectorAll(".ripple").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const rect = btn.getBoundingClientRect();
    const r = document.createElement("span");
    r.className = "rip";
    const size = Math.max(rect.width, rect.height);
    r.style.width = r.style.height = size + "px";
    r.style.left = e.clientX - rect.left - size / 2 + "px";
    r.style.top = e.clientY - rect.top - size / 2 + "px";
    btn.appendChild(r);
    setTimeout(() => r.remove(), 600);
  });
});

// --- Init ---
setVolume(volume);
renderPlaylist();
loadSong(0, false);
titleEl.textContent = SONGS[0].title;
artistEl.textContent = SONGS[0].artist;
cover.src = SONGS[0].cover;
