// --- MUSIC LOGIC (456 THE EP - ALIGNED FOR M4A ERA) ---
const songs = [
    { title: "BILLI 4 BILLI", file: "billi.m4a" },       // Matched to lowercase file on disk
    { title: "CAST (Ft. Chief Cy)", file: "CAST.m4a" },
    { title: "DELIAH", file: "Deliah.m4a" },
    { title: "DIANA", file: "diana.m4a" },               // Updated to match clean lowercase file
    { title: "GOAT", file: "GOAT.m4a" },
    { title: "MATRIMONY", file: "MATRIMONY.m4a" }
];

const musicList = document.getElementById('music-list');
const audioPlayer = document.getElementById('main-audio');
let currentSongIndex = -1; // -1 ensures no track glows or plays prematurely on boot

function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function getFormattedTitle(title) {
    const featureMatch = title.match(/\((Ft\..*?)\)/i);
    if (featureMatch) {
        const mainTitle = title.replace(featureMatch[0], '').trim();
        const featureText = featureMatch[1]; 
        return `${mainTitle} <span class="song-feature">${featureText}</span>`;
    }
    return title; 
}

function displaySongs() {
    if (!musicList) return; 
    musicList.innerHTML = ''; 
    
    songs.forEach((song, index) => {
        const div = document.createElement('div');
        div.classList.add('song-item');
        div.setAttribute('data-index', index);
        
        div.addEventListener('touchstart', function() {}, {passive: true});

        div.innerHTML = `
            <div class="progress-fill" style="pointer-events: none; width: 0%;"></div>
            <div class="song-info">
                <img src="images/skiddo.jpg" class="song-thumb" alt="456 Cover">
                <span class="song-title">${getFormattedTitle(song.title)}</span>
            </div>
            <div class="controls-container">
                <span class="song-duration" id="duration-${index}">0:00</span>
                <span class="play-icon" id="icon-${index}">▶</span>
            </div>
        `;

        const tempAudio = new Audio(`audio/${song.file}`);
        tempAudio.addEventListener('loadedmetadata', () => {
            const durationSpan = document.getElementById(`duration-${index}`);
            if (durationSpan) durationSpan.innerText = formatTime(tempAudio.duration);
        });
        
        div.addEventListener('click', (e) => {
            const rect = div.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clickX = clientX - rect.left;
            const width = rect.width;
            
            if (clickX > (width - 80)) {
                handleToggle(index);
            } else if (currentSongIndex === index && audioPlayer.src) {
                const seekPercentage = Math.max(0, Math.min(1, clickX / width));
                audioPlayer.currentTime = seekPercentage * audioPlayer.duration;
            } else {
                playSong(index);
            }
        });
        musicList.appendChild(div);
    });
}

function handleToggle(index) {
    if (currentSongIndex !== index) {
        playSong(index);
        return;
    }
    const icon = document.getElementById(`icon-${index}`);
    if (audioPlayer.paused) {
        audioPlayer.play().catch(() => {});
        if (icon) icon.innerText = '⏸';
    } else {
        audioPlayer.pause();
        if (icon) icon.innerText = '▶';
    }
}

function playSong(index) {
    currentSongIndex = index;
    const song = songs[index];

    document.querySelectorAll('.song-item').forEach((item, i) => {
        item.classList.remove('playing');
        item.querySelector('.progress-fill').style.width = '0%'; 
        const icon = document.getElementById(`icon-${i}`);
        if (icon) icon.innerText = '▶';
    });

    audioPlayer.src = `audio/${song.file}`;
    audioPlayer.load(); 
    audioPlayer.play().catch(e => console.log("User interaction needed to trigger media initialization"));
    
    const activeItem = document.querySelector(`[data-index="${index}"]`);
    if (activeItem) {
        activeItem.classList.add('playing');
        const icon = document.getElementById(`icon-${index}`);
        if (icon) icon.innerText = '⏸';
    }
}

audioPlayer.addEventListener('timeupdate', () => {
    if (isNaN(audioPlayer.duration)) return;
    const progress = (audioPlayer.currentTime / audioPlayer.duration) * 100;
    const activeItem = document.querySelector(`[data-index="${currentSongIndex}"]`);
    
    if (activeItem) {
        const fill = activeItem.querySelector('.progress-fill');
        const durationSpan = document.getElementById(`duration-${currentSongIndex}`);
        if (fill) fill.style.width = `${progress}%`;
        if (durationSpan) {
            durationSpan.innerText = `${formatTime(audioPlayer.currentTime)} / ${formatTime(audioPlayer.duration)}`;
        }
    }
});

audioPlayer.onended = () => {
    let nextIndex = (currentSongIndex + 1) % songs.length;
    playSong(nextIndex);
};

document.addEventListener('DOMContentLoaded', displaySongs);