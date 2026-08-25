# 🎵 Music Player

A modern, responsive **web-based music player** built using **HTML, CSS, and JavaScript**. The application provides standard audio controls along with playlist management and additional music-player features.

## 🚀 Features

### 🎧 Core Features

* ▶️ Play and pause songs
* ⏮️ Previous and ⏭️ Next song controls
* 🎵 Displays song title and artist
* 🖼️ Album artwork
* ⏱️ Displays current playback time and total duration
* 🎚️ Seekable progress bar
* 🔊 Volume control
* 🔇 Mute/unmute functionality
* 📱 Responsive design for desktop and mobile devices

### ⭐ Bonus Features

* 📋 Playlist management
* 🔀 Shuffle mode
* 🔁 Repeat mode
* ▶️ Automatic next-song playback
* ❤️ Favorite songs
* 💾 Songs remain available after page refresh using browser storage
* 🔀 Shuffle and repeat modes are mutually exclusive

## 🛠️ Technologies Used

* **HTML5** – Structure and audio element
* **CSS3** – Styling, responsive layout, gradients and animations
* **JavaScript** – Music-player functionality and controls
* **IndexedDB** – Persistent storage for uploaded audio files

## 📂 Project Structure

```text
music-player/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## ▶️ How to Run

1. Clone or download this repository.
2. Open the project folder in **VS Code**.
3. Open `index.html` using a browser or **Live Server**.
4. Click **＋ Add Songs**.
5. Select one or more audio files from your computer.
6. Use the player controls to play and manage your music.

## 🎵 How It Works

The player uses the browser's HTML5 `<audio>` element for playback.

Uploaded audio files are stored in **IndexedDB**, allowing the playlist to remain available even after refreshing the page.

Song information is obtained from the filename. For example:

```text
Believer - Imagine Dragons.mp3
```

will be displayed as:

```text
Song: Believer
Artist: Imagine Dragons
```

If the filename does not contain an artist name, the artist is displayed as **Local Music**.

## 🎛️ Controls

| Control      | Function                           |
| ------------ | ---------------------------------- |
| ▶ / ⏸        | Play / Pause                       |
| ⏮            | Previous song                      |
| ⏭            | Next song                          |
| 🔀           | Shuffle                            |
| 🔁           | Repeat                             |
| 🔊           | Volume                             |
| 🔇           | Mute / Unmute                      |
| ❤️           | Add/remove favorite                |
| Progress Bar | Seek through the song              |
| Add Songs    | Add audio files to the playlist    |
| Clear        | Remove all songs from the playlist |

## 📱 Responsive Design

The interface adapts to different screen sizes.

* Desktop: two-column player and playlist layout
* Tablet/mobile: single-column layout
* Mobile-friendly controls and spacing

## 📌 Task Information

This project was developed as **Task 4 – Music Player** for the **CodeSoft Web Development Internship**.

The implementation covers the specified core requirements as well as the listed bonus functionality.

## 👨‍💻 Author

**Raushan Kumar Singh**

Computer Science Engineering Student
