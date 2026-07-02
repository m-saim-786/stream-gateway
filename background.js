chrome.runtime.onInstalled.addListener(() => {
  console.log("Stream Sniffer & Ad Blocker installed.");
  
  // Set initial state
  chrome.storage.local.get(["streams", "blockedCount"], (result) => {
    const count = (result.streams || []).length;
    if (count > 0) {
      chrome.action.setBadgeText({ text: count.toString() });
    } else {
      chrome.action.setBadgeText({ text: "" });
    }
    chrome.action.setBadgeBackgroundColor({ color: "#4688F1" });
    
    if (result.blockedCount === undefined) {
      chrome.storage.local.set({ blockedCount: 0 });
    }
  });
});

// Listen for blocked ads via declarativeNetRequest
if (chrome.declarativeNetRequest.onRuleMatchedDebug) {
  chrome.declarativeNetRequest.onRuleMatchedDebug.addListener((info) => {
    chrome.storage.local.get(["blockedCount"], (result) => {
      let count = result.blockedCount || 0;
      count++;
      chrome.storage.local.set({ blockedCount: count });
    });
  });
}

// Sniff for .m3u8 and .vtt files
chrome.webRequest.onBeforeRequest.addListener(
  (details) => {
    const url = details.url;
    if (url.includes(".m3u8") || url.includes(".vtt")) {
      chrome.storage.local.get(["streams"], (result) => {
        let streams = result.streams || [];
        if (!streams.includes(url)) {
          streams.push(url);
          chrome.storage.local.set({ streams: streams }, () => {
            console.log("Saved new stream:", url);
            chrome.action.setBadgeText({ text: streams.length.toString() });
          });
        }
      });
    }
  },
  { urls: ["<all_urls>"] }
);
