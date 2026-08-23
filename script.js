const $ = id => document.getElementById(id);

const audio = $("audio"),
      play = $("playBtn"),
      prev = $("prevBtn"),
      next = $("nextBtn"),
      shuffle = $("shuffleBtn"),
      repeat = $("repeatBtn"),
      mute = $("muteBtn"),
      progress = $("progress"),
      volume = $("volume"),
      current = $("currentTime"),
      duration = $("duration"),
      title = $("title"),
      artist = $("artist"),
      artwork = $("artwork"),
      playlist = $("playlist"),
      files = $("fileInput"),
      count = $("songCount"),
      status = $("status");

let songs = [], index = -1;
let shuffled = false, repeated = false;
let db, objectURL;


/* DATABASE */

const DB = "MusicPlayerDB";

function database() {
    return new Promise((resolve, reject) => {
        const r = indexedDB.open(DB, 1);

        r.onupgradeneeded = e => {
            e.target.result.createObjectStore("songs", {
                keyPath: "id",
                autoIncrement: true
            });
        };

        r.onsuccess = () => {
            db = r.result;
            resolve();
        };

        r.onerror = () => reject(r.error);
    });
}

const store = (mode = "readonly") =>
    db.transaction("songs", mode).objectStore("songs");

function getSongs() {
    return new Promise(resolve => {
        const r = store().getAll();
        r.onsuccess = () => resolve(r.result);
    });
}

function save(song) {
    return new Promise(resolve => {
        const r = store("readwrite").add(song);
        r.onsuccess = () => {
            song.id = r.result;
            resolve();
        };
    });
}

function update(song) {
    store("readwrite").put(song);
}

function clearDB() {
    return new Promise(resolve => {
        const r = store("readwrite").clear();
        r.onsuccess = resolve;
    });
}


/* ARTWORK */

function cover(name, artist = "") {
    const a = name[0]?.toUpperCase() || "♪";
    const b = artist[0]?.toUpperCase() || "♫";

    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg"
             width="500" height="500">
            <defs>
                <linearGradient id="g">
                    <stop stop-color="#667eea"/>
                    <stop offset="1" stop-color="#764ba2"/>
                </linearGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#g)"/>
            <circle cx="250" cy="250" r="150"
                    fill="white" opacity=".12"/>
            <text x="250" y="285"
                  text-anchor="middle"
                  font-size="150"
                  font-family="Arial"
                  fill="white">${a}</text>
            <text x="250" y="400"
                  text-anchor="middle"
                  font-size="55"
                  font-family="Arial"
                  fill="white"
                  opacity=".8">${b}</text>
        </svg>`;

    return "data:image/svg+xml;charset=UTF-8," +
           encodeURIComponent(svg);
}


/* LOAD */

function load(playSong = false) {
    if (index < 0 || !songs.length) return;

    const song = songs[index];

    if (objectURL) URL.revokeObjectURL(objectURL);

    objectURL = URL.createObjectURL(song.blob);
    audio.src = objectURL;

    title.textContent = song.name;
    artist.textContent = song.artist;
    artwork.src = cover(song.name, song.artist);

    progress.value = 0;
    current.textContent = "0:00";
    duration.textContent = "0:00";

    fill(progress, 0, 100);
    render();

    if (playSong) audio.play();
}


/* PLAY */

play.onclick = () => {
    if (!songs.length) return;

    if (audio.paused) {
        audio.play();
        play.textContent = "⏸";
    } else {
        audio.pause();
        play.textContent = "▶";
    }
};

audio.onplay = () => play.textContent = "⏸";
audio.onpause = () => play.textContent = "▶";


/* NEXT / PREVIOUS */

function nextSong(auto = false) {
    if (!songs.length) return;

    if (shuffled && songs.length > 1) {
        let n;
        do n = Math.floor(Math.random() * songs.length);
        while (n === index);
        index = n;
    } else {
        index = (index + 1) % songs.length;
    }

    load(auto);
}

next.onclick = () => nextSong(true);

prev.onclick = () => {
    if (!songs.length) return;

    if (audio.currentTime > 3) {
        audio.currentTime = 0;
        return;
    }

    index = (index - 1 + songs.length) % songs.length;
    load(true);
};


/* AUDIO */

audio.ontimeupdate = () => {
    if (!audio.duration) return;

    const value =
        audio.currentTime / audio.duration * 100;

    progress.value = value;
    fill(progress, value, 100);

    current.textContent = time(audio.currentTime);
};

audio.onloadedmetadata = () => {
    duration.textContent = time(audio.duration);
};

audio.onended = () => {
    repeated ? load(true) : nextSong(true);
};

progress.oninput = () => {
    if (!audio.duration) return;

    audio.currentTime =
        progress.value / 100 * audio.duration;

    fill(progress, progress.value, 100);
};


/* SHUFFLE / REPEAT */

shuffle.onclick = () => {
    shuffled = !shuffled;

    if (shuffled) {
        repeated = false;
        repeat.classList.remove("active");
    }

    shuffle.classList.toggle("active", shuffled);
};

repeat.onclick = () => {
    repeated = !repeated;

    if (repeated) {
        shuffled = false;
        shuffle.classList.remove("active");
    }

    repeat.classList.toggle("active", repeated);
};


/* VOLUME */

volume.oninput = () => {
    audio.volume = volume.value;

    $("volumeValue").textContent =
        Math.round(volume.value * 100) + "%";

    fill(volume, volume.value, 1);

    if (volume.value > 0) {
        audio.muted = false;
        mute.textContent = "🔊";
    }
};

mute.onclick = () => {
    audio.muted = !audio.muted;
    mute.textContent = audio.muted ? "🔇" : "🔊";
};


/* SLIDER FILL */

function fill(el, value, max) {
    const p = Math.max(
        0,
        Math.min(100, value / max * 100)
    );

    el.style.background = `
        linear-gradient(
            to right,
            #6d7cff 0%,
            #6d7cff ${p}%,
            #ffffff26 ${p}%,
            #ffffff26 100%
        )`;
}


/* ADD SONGS */

files.onchange = async e => {
    for (const file of e.target.files) {
        if (!file.type.startsWith("audio/")) continue;

        const name = file.name.replace(/\.[^/.]+$/, "");
        const parts = name.split(" - ");

        const song = {
            name: parts[0],
            artist: parts.slice(1).join(" - ") || "Local Music",
            blob: file,
            favorite: false
        };

        await save(song);
        songs.push(song);
    }

    render();

    if (index === -1) {
        index = 0;
        load(true);
    }

    status.textContent =
        `${songs.length} song(s) in playlist`;

    files.value = "";
};


/* PLAYLIST */

function render() {
    count.textContent =
        `${songs.length} ${songs.length === 1 ? "song" : "songs"}`;

    if (!songs.length) {
        playlist.innerHTML = `
            <div class="empty">
                <div>
                    <div style="font-size:40px">🎵</div>
                    <h3>Your playlist is empty</h3>
                    <p>Add some audio files to start listening.</p>
                </div>
            </div>`;
        return;
    }

    playlist.innerHTML = songs.map((s, i) => `
        <div class="song ${i === index ? "active" : ""}"
             data-i="${i}">

            <img src="${cover(s.name, s.artist)}">

            <div class="song-info-list">
                <div class="song-name">${safe(s.name)}</div>
                <div class="song-artist">${safe(s.artist)}</div>
            </div>

            <button class="favorite ${
                s.favorite ? "active" : ""
            }" data-fav="${i}">
                ${s.favorite ? "♥" : "♡"}
            </button>
        </div>
    `).join("");

    document.querySelectorAll(".song").forEach(el => {
        el.onclick = () => {
            index = +el.dataset.i;
            load(true);
        };
    });

    document.querySelectorAll("[data-fav]").forEach(btn => {
        btn.onclick = e => {
            e.stopPropagation();

            const song = songs[+btn.dataset.fav];

            song.favorite = !song.favorite;
            update(song);
            render();
        };
    });
}


/* CLEAR */

$("clearBtn").onclick = async () => {
    if (!songs.length) return;

    if (!confirm("Remove all songs?")) return;

    audio.pause();
    audio.src = "";

    if (objectURL)
        URL.revokeObjectURL(objectURL);

    await clearDB();

    songs = [];
    index = -1;

    title.textContent = "No Song Selected";
    artist.textContent = "Add a song to begin";
    artwork.src = cover("Music", "Player");

    progress.value = 0;
    current.textContent = "0:00";
    duration.textContent = "0:00";

    fill(progress, 0, 100);
    render();
};


/* HELPERS */

function time(s) {
    if (!s || isNaN(s)) return "0:00";

    return `${Math.floor(s / 60)}:${String(
        Math.floor(s % 60)
    ).padStart(2, "0")}`;
}

function safe(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}


/* START */

(async () => {
    await database();

    songs = await getSongs();

    fill(volume, volume.value, 1);

    audio.volume = volume.value;

    render();

    if (songs.length) {
        index = 0;
        load();
    }
})();