// Status Update Loop
chrome.runtime.onMessage.addListener((request) => {
    if (request.type === "STATS") {
        updateDisplay(request.data);
    }
});

function updateDisplay(data) {
    document.getElementById('j-val').innerText = data.j + " SPS";
    const alphaEl = document.getElementById('alpha-val');
    alphaEl.innerText = data.alpha;
    
    const statusEl = document.getElementById('status-indicator');
    
    if (data.locked) {
        alphaEl.style.color = "#ff4444";
        statusEl.innerText = "DAMPENING ACTIVE";
        statusEl.style.color = "#ff4444";
        statusEl.style.borderColor = "#ff4444";
    } else {
        alphaEl.style.color = "#00ff00";
        statusEl.innerText = "SYSTEM COHERENT";
        statusEl.style.color = "#666";
        statusEl.style.borderColor = "#333";
    }
}

// Settings Logic
const slider = document.getElementById('capacity-slider');
const display = document.getElementById('cap-display');

chrome.storage.sync.get(['capacity'], (items) => {
    // Default to 2.0 Screens Per Second
    const val = items.capacity || 2.0;
    slider.value = val;
    display.innerText = val + " SPS";
});

slider.addEventListener('input', (e) => {
    const val = e.target.value;
    display.innerText = val + " SPS";
    chrome.storage.sync.set({ capacity: val });
});