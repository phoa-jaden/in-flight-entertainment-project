// --- CONFIGURATION ---
const TOTAL_FLIGHT_MINUTES = 150; 
let minutesRemaining = 99; // Starts at 1h 39m

// --- CLOCK SETUP ---
let simulatedTime = new Date();
simulatedTime.setHours(1, 23, 0); // Start at 01:23

// Coordinates
const SINGAPORE = [1.3521, 103.8198];
const SHENZHEN = [22.5431, 114.0579];

// --- MAP SETUP ---
const map = L.map('map', {
    zoomControl: false,
    scrollWheelZoom: false,
    dragging: false,
    doubleClickZoom: false,
    attributionControl: false
}).setView([12, 110], 5);

// Standard Light Tiles (We invert these in CSS for dark mode)
L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    maxZoom: 19
}).addTo(map);

// --- ROUTE & MARKERS ---
const flightPath = [SINGAPORE, SHENZHEN];

// 1. Grey Dashed Line (Background Track)
L.polyline(flightPath, {
    color: '#666', 
    weight: 4,
    opacity: 0.5,
    dashArray: '10, 15',
    lineCap: 'round'
}).addTo(map);

// 2. Green Solid Line (Progress Track)
const flownRouteLine = L.polyline([], {
    color: '#4ade80', 
    weight: 5, 
    opacity: 1,
    lineCap: 'round'
}).addTo(map);

// 3. Plane Marker
const planeIcon = L.divIcon({
    className: 'map-plane-wrapper',
    html: '<i class="fa-solid fa-plane"></i>',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
});

const planeMarker = L.marker(SINGAPORE, {icon: planeIcon, zIndexOffset: 2000}).addTo(map);

// Fit map to show route
map.fitBounds(flightPath, {padding: [80, 80]});


// --- BEARING CALCULATION ---
function getBearing(start, end) {
    const startLat = start[0] * Math.PI / 180;
    const startLng = start[1] * Math.PI / 180;
    const endLat = end[0] * Math.PI / 180;
    const endLng = end[1] * Math.PI / 180;

    const y = Math.sin(endLng - startLng) * Math.cos(endLat);
    const x = Math.cos(startLat) * Math.sin(endLat) -
              Math.sin(startLat) * Math.cos(endLat) * Math.cos(endLng - startLng);
    
    const bearing = Math.atan2(y, x) * 180 / Math.PI;
    return (bearing + 360) % 360;
}

// Calculate bearing once for straight line
const bearing = getBearing(SINGAPORE, SHENZHEN);

// Apply Rotation immediately
const icon = planeMarker.getElement().querySelector('i');
if(icon) {
    // Subtract 90 degrees to align "Up" icon to "East" bearing
    icon.style.transform = `rotate(${bearing - 90}deg)`;
    icon.style.color = "#ffffff";
}

// --- DOM ELEMENTS ---
const timeDisplay = document.getElementById('time-remaining');
const headerTimeDisplay = document.getElementById('header-time');
const timeLabel = document.querySelector('.time-label');
const progressBar = document.getElementById('flight-progress');
const progressFill = document.querySelector('.progress-fill');

// --- MAIN UPDATE FUNCTION ---
function updateDashboard() {
    // 1. Calculate Percentage
    const timeElapsed = TOTAL_FLIGHT_MINUTES - minutesRemaining;
    let percentageFlown = (timeElapsed / TOTAL_FLIGHT_MINUTES) * 100;
    
    // Clamp
    if (percentageFlown > 100) percentageFlown = 100;
    if (percentageFlown < 0) percentageFlown = 0;

    // 2. Update Bottom Progress Bar
    progressFill.style.width = `${percentageFlown}%`;

    // 3. Update Text
    let displayString = "";
    if (minutesRemaining > 0) {
        const h = Math.floor(minutesRemaining / 60);
        const m = minutesRemaining % 60;
        const mString = m < 10 ? `0${m}` : m;
        
        displayString = h > 0 ? `${h}h ${mString}m` : `${m}m`;
        timeLabel.innerText = "remaining";
        timeDisplay.className = displayString.includes("h") ? "time-big time-long" : "time-big";
        timeDisplay.style.color = "#ffffff";
    } else {
        displayString = "Arriving";
        timeLabel.innerText = "shortly";
        timeDisplay.className = "time-big time-arriving";
        timeDisplay.style.color = "#4ade80";
    }
    timeDisplay.innerText = displayString;

    // 4. Update Header Clock
    const clockH = simulatedTime.getHours().toString().padStart(2, '0');
    const clockM = simulatedTime.getMinutes().toString().padStart(2, '0');
    headerTimeDisplay.innerText = `${clockH}:${clockM}`;

    // 5. Update Map Position (Linear Interpolation)
    const lat = SINGAPORE[0] + (SHENZHEN[0] - SINGAPORE[0]) * (percentageFlown / 100);
    const lng = SINGAPORE[1] + (SHENZHEN[1] - SINGAPORE[1]) * (percentageFlown / 100);
    const currentPos = [lat, lng];

    planeMarker.setLatLng(currentPos);
    flownRouteLine.setLatLngs([SINGAPORE, currentPos]);
}

// Initial Run
updateDashboard();

// --- SIMULATION LOOP ---
const timer = setInterval(() => {
    if (minutesRemaining > 0) {
        minutesRemaining--;
        // Add 1 minute to the simulated clock
        simulatedTime.setMinutes(simulatedTime.getMinutes() + 1);
        updateDashboard();
    } else {
        minutesRemaining = 0;
        updateDashboard();
        clearInterval(timer);
    }
}, 6000); // 100ms = 1 game minute

// --- VOLUME LOGIC ---
let currentVolume = 100;
let volumeTimer;
const volPopup = document.getElementById('volume-popup');
const volFill = document.querySelector('.vol-fill');
const volText = document.querySelector('.vol-text');
const volIcon = document.querySelector('.vol-icon i');

function updateVolume(change) {
    currentVolume += change;
    if (currentVolume > 100) currentVolume = 100;
    if (currentVolume < 0) currentVolume = 0;

    volFill.style.width = `${currentVolume}%`;
    volText.innerText = `${currentVolume}%`;

    if (currentVolume === 0) volIcon.className = "fa-solid fa-volume-xmark";
    else if (currentVolume < 50) volIcon.className = "fa-solid fa-volume-low";
    else volIcon.className = "fa-solid fa-volume-high";

    volPopup.classList.add('active');
    clearTimeout(volumeTimer);
    volumeTimer = setTimeout(() => {
        volPopup.classList.remove('active');
    }, 2000);
}

document.getElementById('vol-up').addEventListener('click', () => updateVolume(10));
document.getElementById('vol-down').addEventListener('click', () => updateVolume(-10));

// --- MENU LOGIC ---
const menuOverlay = document.getElementById('main-menu');
const menuButton = document.querySelector('.menu-btn');
const closeMenuButton = document.querySelector('.close-menu-btn');

menuButton.addEventListener('click', () => menuOverlay.classList.add('active'));
closeMenuButton.addEventListener('click', () => menuOverlay.classList.remove('active'));
menuOverlay.addEventListener('click', (e) => {
    if (e.target === menuOverlay) menuOverlay.classList.remove('active');
});