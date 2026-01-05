chrome.runtime.onInstalled.addListener(() => {
    // Set defaults on install
    chrome.storage.sync.set({
        capacity: 2.0,    // 2 Screens Per Second
        sensitivity: 1.0  // Standard sensitivity
    });
    console.log("Aletheia Installed: Cognitive Defaults Set.");
});