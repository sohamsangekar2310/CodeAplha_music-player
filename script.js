const songs = [
  {
    title: "Alfaz",
    artist: "Hamza Malik x Zain Zohaib",
    src: "Alfaz.mp3",
    cover: "Alphaz.jpg",
  },
  {
    title: "Dhurandhar (Title Track)",
    artist: "Shashwat Sachdev",
    src: "Dhurandar.mp3",
    cover: "Dhurandar.jpg",
  },
];

const player = document.querySelector(".player");
const audio = document.getElementById("audio");
const cover = document.getElementById("cover");
const titleEl = document.getElementById("title");
const artistEl = document.getElementById("artist");
const progress = document.getElementById("progress");
const currentTimeEl = document.getElementById("current-time");
const durationEl = document.getElementById("duration");
const playBtn = document.getElementById("play");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const volume = document.getElementById("volume");
const volIcon = document.getElementById("vol-icon");
const autoplay = document.getElementById("autoplay");
const playlistEl = document.getElementById("playlist");

let current = 0;

function formatTime(seconds) {
  if (isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function setFill(slider) {
  const pct = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
  slider.style.setProperty("--fill", pct + "%");
}

function loadSong(index) {
  current = index;
  const song = songs[index];
  audio.src = song.src;
  cover.src = song.cover;
  titleEl.textContent = song.title;
  artistEl.textContent = song.artist;
  progress.value = 0;
  setFill(progress);
  currentTimeEl.textContent = "0:00";
  durationEl.textContent = "0:00";
  highlightPlaylist();
}

function playSong() {
  audio.play();
  playBtn.textContent = "⏸";
  playBtn.setAttribute("aria-label", "Pause");
  player.classList.add("playing");
}

function pauseSong() {
  audio.pause();
  playBtn.textContent = "▶";
  playBtn.setAttribute("aria-label", "Play");
  player.classList.remove("playing");
}

function nextSong() {
  loadSong((current + 1) % songs.length);
  playSong();
}

function prevSong() {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  loadSong((current - 1 + songs.length) % songs.length);
  playSong();
}

playBtn.addEventListener("click", () => (audio.paused ? playSong() : pauseSong()));
nextBtn.addEventListener("click", nextSong);
prevBtn.addEventListener("click", prevSong);
audio.addEventListener("loadedmetadata", () => {
  durationEl.textContent = formatTime(audio.duration);
  renderPlaylist(); // refresh durations in playlist
});

audio.addEventListener("timeupdate", () => {
  if (!audio.duration) return;
  progress.value = (audio.currentTime / audio.duration) * 100;
  setFill(progress);
  currentTimeEl.textContent = formatTime(audio.currentTime);
});

progress.addEventListener("input", () => {
  audio.currentTime = (progress.value / 100) * audio.duration;
  setFill(progress);
});
volume.addEventListener("input", () => {
  audio.volume = volume.value;
  setFill(volume);
  volIcon.textContent = audio.volume === 0 ? "🔇" : audio.volume < 0.5 ? "🔉" : "🔊";
});
audio.addEventListener("ended", () => {
  if (autoplay.checked) {
    nextSong();
  } else {
    pauseSong();
    audio.currentTime = 0;
  }
});
const durations = {}; // stores each song's length once known

function renderPlaylist() {
  if (audio.duration) durations[current] = audio.duration;

  playlistEl.innerHTML = "";
  songs.forEach((song, i) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <img src="${song.cover}" alt="" />
      <div class="info">
        <div class="name">${song.title}</div>
        <div class="by">${song.artist}</div>
      </div>
      <span class="len">${durations[i] ? formatTime(durations[i]) : ""}</span>
    `;
    li.addEventListener("click", () => {
      loadSong(i);
      playSong();
    });
    playlistEl.appendChild(li);
  });
  highlightPlaylist();
}

function highlightPlaylist() {
  [...playlistEl.children].forEach((li, i) => {
    li.classList.toggle("active", i === current);
  });
}
songs.forEach((song, i) => {
  const temp = new Audio(song.src);
  temp.addEventListener("loadedmetadata", () => {
    durations[i] = temp.duration;
    renderPlaylist();
  });
});
audio.volume = volume.value;
setFill(volume);
renderPlaylist();
loadSong(0);
