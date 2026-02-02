// Get DOM elements
const videoPlayer = document.getElementById('videoPlayer');
const statusText = document.getElementById('statusText');
const volumeText = document.getElementById('volumeText');
const eventLog = document.getElementById('eventLog');
const parallaxBg = document.getElementById('parallaxBg');
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');

// Parallax Effect
function handleParallax() {
    const scrolled = window.pageYOffset;
    const parallaxSpeed = 0.5;
    
    // Apply parallax transform
    if (parallaxBg) {
        parallaxBg.style.transform = `translateY(${scrolled * parallaxSpeed}px)`;
    }
}

// Add scroll event listener for parallax
window.addEventListener('scroll', handleParallax);

// Initialize parallax on load
handleParallax();

// Utility function to add event to log
function logEvent(message, eventType = 'default') {
    const eventItem = document.createElement('div');
    eventItem.className = `event-item ${eventType}`;
    
    // Add timestamp
    const timestamp = new Date().toLocaleTimeString();
    eventItem.textContent = `[${timestamp}] ${message}`;
    
    // Add to log
    eventLog.appendChild(eventItem);
    
    // Auto-scroll to bottom
    eventLog.scrollTop = eventLog.scrollHeight;
    
    // Limit log entries to prevent memory issues (keep last 50)
    const eventItems = eventLog.querySelectorAll('.event-item');
    if (eventItems.length > 50) {
        eventLog.removeChild(eventItems[0]);
    }
}

// Video Event Handlers
videoPlayer.addEventListener('play', function() {
    statusText.textContent = 'Playing';
    statusText.className = 'status-text playing';
    logEvent('PLAY event fired', 'play');
});

videoPlayer.addEventListener('pause', function() {
    statusText.textContent = 'Paused';
    statusText.className = 'status-text paused';
    logEvent('PAUSE event fired', 'pause');
});

videoPlayer.addEventListener('ended', function() {
    statusText.textContent = 'Ended';
    statusText.className = 'status-text ended';
    logEvent('ENDED event fired', 'ended');
});

videoPlayer.addEventListener('volumechange', function() {
    const volume = Math.round(videoPlayer.volume * 100);
    volumeText.textContent = `${volume}%`;
    
    // Only log if not muted (to avoid duplicate logs)
    if (!videoPlayer.muted) {
        logEvent(`VOLUME CHANGE event fired: ${volume}%`, 'volume');
    } else {
        logEvent('VOLUME CHANGE event fired: Muted', 'volume');
    }
});

// Additional video events for better tracking
videoPlayer.addEventListener('loadedmetadata', function() {
    logEvent('Video metadata loaded', 'default');
});

videoPlayer.addEventListener('canplay', function() {
    logEvent('Video ready to play', 'default');
});

videoPlayer.addEventListener('seeking', function() {
    logEvent('Seeking to new position', 'default');
});

videoPlayer.addEventListener('seeked', function() {
    const currentTime = Math.round(videoPlayer.currentTime);
    logEvent(`Seeked to ${currentTime}s`, 'default');
});

videoPlayer.addEventListener('timeupdate', function() {
    // Optional: Log time updates every 10 seconds (comment out if too verbose)
    const currentTime = Math.round(videoPlayer.currentTime);
    if (currentTime % 10 === 0 && currentTime !== lastLoggedTime) {
        lastLoggedTime = currentTime;
        // Uncomment the line below to log time updates
        // logEvent(`Playing at ${currentTime}s`, 'default');
    }
});

// Variable to track last logged time for timeupdate
let lastLoggedTime = -1;

// Sidebar Toggle Functionality
sidebarToggle.addEventListener('click', function() {
    sidebar.classList.toggle('closed');
    
    // Log sidebar state
    if (sidebar.classList.contains('closed')) {
        logEvent('Sidebar closed', 'default');
    } else {
        logEvent('Sidebar opened', 'default');
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // Space bar to play/pause
    if (event.code === 'Space' && event.target === document.body) {
        event.preventDefault();
        if (videoPlayer.paused) {
            videoPlayer.play();
        } else {
            videoPlayer.pause();
        }
    }
    
    // Arrow up to increase volume
    if (event.code === 'ArrowUp') {
        event.preventDefault();
        const newVolume = Math.min(videoPlayer.volume + 0.1, 1);
        videoPlayer.volume = newVolume;
    }
    
    // Arrow down to decrease volume
    if (event.code === 'ArrowDown') {
        event.preventDefault();
        const newVolume = Math.max(videoPlayer.volume - 0.1, 0);
        videoPlayer.volume = newVolume;
    }
    
    // M to mute/unmute
    if (event.code === 'KeyM') {
        event.preventDefault();
        videoPlayer.muted = !videoPlayer.muted;
    }
    
    // F to toggle fullscreen
    if (event.code === 'KeyF') {
        event.preventDefault();
        if (document.fullscreenElement) {
            document.exitFullscreen();
        } else {
            videoPlayer.requestFullscreen();
        }
    }
    
    // S to toggle sidebar
    if (event.code === 'KeyS') {
        event.preventDefault();
        sidebarToggle.click();
    }
});

// Suggested video click handlers
document.querySelectorAll('.suggested-item').forEach(function(item, index) {
    item.addEventListener('click', function() {
        const videoTitle = item.querySelector('h4').textContent;
        logEvent(`Suggested video clicked: ${videoTitle}`, 'default');
        
        // Optional: Load different video sources based on selection
        // This is a placeholder - you would implement actual video switching here
        const videoSources = [
            'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
            'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
            'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
            'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'
        ];
        
        if (videoSources[index]) {
            videoPlayer.src = videoSources[index];
            videoPlayer.load();
            logEvent(`Loading video: ${videoTitle}`, 'default');
        }
    });
});

// Error handling
videoPlayer.addEventListener('error', function(e) {
    logEvent('ERROR: Video failed to load', 'ended');
    statusText.textContent = 'Error';
    statusText.className = 'status-text ended';
});

// Page visibility change (pause when tab is hidden)
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        if (!videoPlayer.paused) {
            logEvent('Tab hidden - video continues in background', 'default');
        }
    } else {
        logEvent('Tab visible again', 'default');
    }
});

// Smooth scroll behavior for better UX
document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Initialize volume display on page load
window.addEventListener('load', function() {
    const initialVolume = Math.round(videoPlayer.volume * 100);
    volumeText.textContent = `${initialVolume}%`;
    logEvent('Page loaded - player ready', 'default');
});

// Optimize parallax performance with requestAnimationFrame
let ticking = false;

window.addEventListener('scroll', function() {
    if (!ticking) {
        window.requestAnimationFrame(function() {
            handleParallax();
            ticking = false;
        });
        ticking = true;
    }
});

// Console log for developers
console.log('%cMyTube Player Initialized', 'color: #ff3838; font-size: 20px; font-weight: bold;');
console.log('%cKeyboard Shortcuts:', 'color: #4CAF50; font-size: 14px; font-weight: bold;');
console.log('Space: Play/Pause');
console.log('Arrow Up/Down: Volume control');
console.log('M: Mute/Unmute');
console.log('F: Fullscreen');
console.log('S: Toggle sidebar');