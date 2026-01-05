// --- ALETHEIA v2.2: LIQUID ENTROPY ENGINE ---

const ENGINE = {
    settings: {
        capacity: 2.0,     // SPS
        sensitivity: 1.0,
        thermalMass: 0.9   // Increased smoothing for stability
    },
    
    // Physics State
    lastScrollY: window.scrollY,
    lastTime: performance.now(),
    currentJ: 0,
    isLocked: false,
    rafId: null,
    
    // Entropy State
    observer: null,
    processedSet: new WeakSet(), // Memory-safe tracking
    
    // UI References
    shadowHost: null,
    shadowRoot: null,
    overlay: null
};

// --- 1. INITIALIZATION ---
function init() {
    initSensor();
    initObserver(); // The new "Eye" of the system
    
    // Load Settings
    chrome.storage.sync.get(['capacity', 'sensitivity'], (items) => {
        if (items.capacity) ENGINE.settings.capacity = parseFloat(items.capacity);
        if (items.sensitivity) ENGINE.settings.sensitivity = parseFloat(items.sensitivity);
    });
}

// --- 2. THE SENSOR (Physics) ---
function initSensor() {
    window.addEventListener('scroll', onScroll, { passive: true });
}

function onScroll() {
    if (ENGINE.rafId) return;
    ENGINE.rafId = requestAnimationFrame(calculatePhysics);
}

function calculatePhysics(timestamp) {
    const dt = (timestamp - ENGINE.lastTime) / 1000;
    
    if (dt < 0.016 || dt > 0.5) { // Filter glitches
        ENGINE.lastTime = timestamp;
        ENGINE.lastScrollY = window.scrollY;
        ENGINE.rafId = null;
        return;
    }

    const dy = Math.abs(window.scrollY - ENGINE.lastScrollY);
    const viewportHeight = window.innerHeight || 1; 
    const screensMoved = dy / viewportHeight;
    const instantaneousJ = screensMoved / dt;

    // Thermal Mass Smoothing
    ENGINE.currentJ = (ENGINE.currentJ * ENGINE.settings.thermalMass) + 
                      (instantaneousJ * (1 - ENGINE.settings.thermalMass));

    ENGINE.lastTime = timestamp;
    ENGINE.lastScrollY = window.scrollY;
    ENGINE.rafId = null;

    processGateLogic();
}

// --- 3. THE ENTROPY OBSERVER (The "Density Scanner") ---
function initObserver() {
    // We watch the document body for added nodes (Infinite Scroll loading)
    ENGINE.observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === 1) { // Element node
                    scanNode(node);
                }
            });
        });
    });

    ENGINE.observer.observe(document.body, { childList: true, subtree: true });
    
    // Initial scan
    scanNode(document.body);
}

function scanNode(rootNode) {
    // Identify feed items efficiently
    // Twitter: article, [data-testid="tweet"]
    // Reddit: shreddit-post, .Post
    // Generic: Any large block with text
    const selectors = 'article, [data-testid="tweet"], .Post, .feed-item';
    
    // Check root
    if (rootNode.matches && rootNode.matches(selectors)) {
        processItem(rootNode);
    }
    
    // Check children
    const candidates = rootNode.querySelectorAll ? rootNode.querySelectorAll(selectors) : [];
    candidates.forEach(processItem);
}

function processItem(el) {
    if (ENGINE.processedSet.has(el)) return;
    ENGINE.processedSet.add(el);

    // 1. Calculate Voltage
    const text = el.innerText || "";
    const hasMedia = el.querySelector('img, video, svg'); // SVG often implies icons/media
    const voltage = calculateVoltage(text, hasMedia);

    // 2. Apply Entropy (Dilution + Cooling)
    if (voltage > 0.4) {
        applyLiquidEntropy(el, voltage);
    }
}

function calculateVoltage(text, hasMedia) {
    let score = 0.0;
    
    // A. Visual Weight (Media captures attention instantly)
    if (hasMedia) score += 0.25;
    
    // B. Semantic Triggers (Regex for Outrage)
    const triggers = /BREAKING|ALERT|WTF|INSANE|DESTROYED|EMERGENCY|SHOCKING|URGENT|WARNING|FAIL|CRISIS/i;
    if (triggers.test(text)) score += 0.25;
    
    // C. Caps Lock Ratio (Yelling)
    const cleanText = text.replace(/[^a-zA-Z]/g, "");
    if (cleanText.length > 10) {
        const upper = (cleanText.match(/[A-Z]/g) || []).length;
        if ((upper / cleanText.length) > 0.4) score += 0.2;
    }
    
    // D. Punctuation Density (Panic)
    if ((text.match(/!{2,}/) || []).length > 0) score += 0.15;
    if ((text.match(/\?{2,}/) || []).length > 0) score += 0.15;

    return Math.min(score, 1.0);
}

function applyLiquidEntropy(el, voltage) {
    // Entropy Formula: Gap size proportional to Voltage
    // 0.4 Voltage -> 10vh gap
    // 1.0 Voltage -> 70vh gap
    const gapSize = Math.floor(voltage * 70); 
    
    // Safety: Ensure we don't break layout flow context
    // We add a class that handles the transition
    el.classList.add('aletheia-diluted');
    
    // Inject the gap via CSS variable or direct style (safer for dynamic calculation)
    el.style.setProperty('margin-bottom', `${gapSize}vh`, 'important');
    
    // Visual Cooling: Greyscale the outrage
    if (voltage > 0.6) {
        el.classList.add('aletheia-cooled');
        injectMarker(el, "HIGH VOLTAGE // COOLED");
    } else {
        injectMarker(el, "DENSITY DETECTED");
    }
}

function injectMarker(el, msg) {
    // We insert a marker into the gap so the user knows WHY there is empty space
    // We use a safe check to ensure we don't duplicate
    if (el.querySelector('.aletheia-marker')) return;

    const marker = document.createElement('div');
    marker.className = 'aletheia-marker';
    marker.innerText = `[ ${msg} ]`;
    el.appendChild(marker);
}

// --- 4. THE GATE LOGIC (Same as v2.1, proven stable) ---
function processGateLogic() {
    const alpha = (ENGINE.currentJ * ENGINE.settings.sensitivity) / ENGINE.settings.capacity;

    if (alpha > 1.2 && !ENGINE.isLocked) {
        engageFaradayBreak(alpha);
    } else if (alpha < 0.5 && ENGINE.isLocked) {
        disengageFaradayBreak();
    }

    // Telemetry
    if (Math.random() > 0.95) {
        chrome.runtime.sendMessage({
            type: "STATS",
            data: { j: ENGINE.currentJ.toFixed(1), alpha: alpha.toFixed(2), locked: ENGINE.isLocked }
        }).catch(() => {});
    }
}

// --- 5. THE ACTUATOR (Shadow DOM Overlay) ---
function ensureOverlayExists() {
    if (ENGINE.shadowHost) return;
    ENGINE.shadowHost = document.createElement('div');
    ENGINE.shadowHost.id = 'aletheia-host';
    ENGINE.shadowHost.style.cssText = 'position:fixed; top:0; left:0; width:0; height:0; z-index:2147483647; pointer-events:none;';
    ENGINE.shadowRoot = ENGINE.shadowHost.attachShadow({ mode: 'closed' });
    
    const style = document.createElement('style');
    style.textContent = `
        .overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.9); backdrop-filter: blur(15px); display: flex; flex-direction: column; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.3s ease; pointer-events: auto; }
        .visible { opacity: 1; }
        .warning { color: #ff4444; font-family: 'Courier New', monospace; font-weight: bold; font-size: 24px; border: 2px solid #ff4444; padding: 30px; text-align: center; box-shadow: 0 0 50px rgba(255,0,0,0.3); background: #000; }
        .meta { margin-top: 15px; color: #666; font-size: 12px; font-family: sans-serif; letter-spacing: 1px; }
        .stat { color: #fff; font-size: 32px; font-weight: bold; margin: 10px 0; }
    `;
    ENGINE.shadowRoot.appendChild(style);

    ENGINE.overlay = document.createElement('div');
    ENGINE.overlay.className = 'overlay';
    // Logic will update innerHTML dynamically in engage
    ENGINE.shadowRoot.appendChild(ENGINE.overlay);
    document.documentElement.appendChild(ENGINE.shadowHost);
}

function engageFaradayBreak(currentAlpha) {
    ENGINE.isLocked = true;
    ensureOverlayExists();
    document.documentElement.style.filter = "blur(12px) grayscale(100%)";
    document.documentElement.style.transition = "filter 0.4s cubic-bezier(0.2, 0, 0, 1)";
    
    // Dynamic Stats in Overlay
    ENGINE.overlay.innerHTML = `
        <div class="warning">
            ⚠️ VELOCITY EXCEEDS COGNITION
            <div class="stat">α = ${currentAlpha.toFixed(2)}</div>
            <span style="font-size:14px; opacity:0.7">FARADAY BREAK ENGAGED</span>
        </div>
        <div class="meta">WAIT FOR DECAY TO RESTORE CONNECTION</div>
    `;
    
    setTimeout(() => ENGINE.overlay.classList.add('visible'), 10);
}

function disengageFaradayBreak() {
    ENGINE.isLocked = false;
    document.documentElement.style.filter = "";
    if (ENGINE.overlay) ENGINE.overlay.classList.remove('visible');
}

// Start
init();