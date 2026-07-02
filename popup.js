document.addEventListener("DOMContentLoaded", () => {
  const streamList = document.getElementById("streamList");
  const counter = document.getElementById("counter");
  const blockedCounter = document.getElementById("blockedCounter");
  const clearBtn = document.getElementById("clearBtn");

  // Load data from storage
  function loadData() {
    chrome.storage.local.get(["streams", "blockedCount"], (result) => {
      // Update blocked count
      blockedCounter.textContent = result.blockedCount || 0;

      // Update streams
      const streams = result.streams || [];
      counter.textContent = streams.length;
      
      streamList.innerHTML = ""; // Clear existing items

      if (streams.length === 0) {
        streamList.innerHTML = '<li class="empty-state">No streams detected yet.<br><br>Visit a streaming site to start capturing!</li>';
        // Only hide clear button if both counts are 0
        if ((result.blockedCount || 0) === 0) {
          clearBtn.style.display = "none";
        } else {
          clearBtn.style.display = "block";
        }
        return;
      }

      clearBtn.style.display = "block";

      streams.forEach((url) => {
        const li = document.createElement("li");
        li.className = "stream-item";

        const urlDiv = document.createElement("div");
        urlDiv.className = "stream-url";
        urlDiv.textContent = url;

        const actionsDiv = document.createElement("div");
        actionsDiv.className = "item-actions";

        const playBtn = document.createElement("button");
        playBtn.textContent = "Play";
        playBtn.className = "play-btn";
        playBtn.addEventListener("click", () => {
          chrome.tabs.create({ url: `player.html?url=${encodeURIComponent(url)}` });
        });

        const copyBtn = document.createElement("button");
        copyBtn.textContent = "Copy URL";
        copyBtn.addEventListener("click", () => {
          navigator.clipboard.writeText(url).then(() => {
            copyBtn.textContent = "Copied!";
            copyBtn.style.backgroundColor = "#188038"; // Green on success
            setTimeout(() => { 
              copyBtn.textContent = "Copy URL"; 
              copyBtn.style.backgroundColor = ""; 
            }, 2000);
          });
        });

        actionsDiv.appendChild(playBtn);
        actionsDiv.appendChild(copyBtn);
        li.appendChild(urlDiv);
        li.appendChild(actionsDiv);
        streamList.appendChild(li);
      });
    });
  }

  // Clear all data
  clearBtn.addEventListener("click", () => {
    chrome.storage.local.set({ streams: [], blockedCount: 0 }, () => {
      chrome.action.setBadgeText({ text: "" }); // Reset badge
      loadData(); // Refresh UI
    });
  });

  // Initial load
  loadData();

  // Listen for storage changes to update UI dynamically while popup is open
  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'local') {
      if (changes.blockedCount) {
        blockedCounter.textContent = changes.blockedCount.newValue || 0;
      }
      if (changes.streams) {
        loadData();
      }
    }
  });
});
