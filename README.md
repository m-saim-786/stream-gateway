# Stream Sniffer & Ad Blocker 🛡️🎥

![Manifest V3](https://img.shields.io/badge/Manifest-V3-34a853?style=flat-square&logo=google-chrome)
![License](https://img.shields.io/badge/License-MIT-1a73e8?style=flat-square)
![Open Source](https://img.shields.io/badge/Open_Source-Yes-fbbc04?style=flat-square)

A powerful, hybrid Chrome Extension built completely on **Manifest V3**. It combines a massive, high-performance ad blocker with a media stream network sniffer. Perfect for detecting hidden `.m3u8` HLS streams and playing them instantly in a built-in premium media player!

## ✨ Features

- 🛑 **Native Ad Blocking:** Uses Chrome's highly efficient `declarativeNetRequest` API to instantly block over 154,000 known ad and tracker domains at the network level without executing JavaScript.
- 🕵️ **Stream Sniffing:** Passively listens to network traffic (via `webRequest`) and captures any `.m3u8` (HLS playlists) or `.vtt` (subtitles) requests triggered by websites.
- 📺 **Built-in HLS Player:** Features a gorgeous, dark-mode glassmorphic player page powered by `hls.js` to play the captured streams natively in a new tab.
- 🔄 **Auto-updating Rulesets:** Includes a Node.js build script to fetch the latest massive blocklist from the [BlockListProject](https://github.com/blocklistproject/Lists) and compile it into MV3-compliant chunked JSON files.
- 📊 **Live Stats Dashboard:** The popup UI dynamically shows real-time counts of both Ads Blocked and Streams Detected as you browse!

## 🚀 Installation (Developer Mode)

Since this is an open-source tool, you will need to load it into Chrome locally:

1. Clone or download this repository to your computer.
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** using the toggle switch in the top right corner.
4. Click the **Load unpacked** button in the top left.
5. Select the folder where you downloaded this project.
6. The extension is now installed and active! 🎉

## 📖 How to Use

### 1. Sniffing Streams
Simply browse the web as usual. Whenever you visit a page with an embedded video player (like a live stream or movie site), the extension icon's badge will tick up. 
Click the extension icon to see a list of captured streams. From there, you can **Copy URL** or click **Play** to launch the built-in media player!

### 2. Updating the Ad Block List
Ad domains change frequently. To keep your blocker up to date, you can run the included update script at any time to pull the latest 150k+ domains:

```bash
# Make sure you have Node.js installed, then run:
node update_rules.js
```
After the script completes, just hit the **Reload** icon on the extension card in `chrome://extensions/`.

## 🛠️ Technical Architecture

This extension was built as an educational deep-dive into Manifest V3:
- **`declarativeNetRequest` vs `webRequest`**: Old ad blockers used `webRequest` to intercept and pause traffic to run JS checks, which caused performance and privacy issues. This extension uses `declarativeNetRequest` for blocking (providing Chrome with static rules ahead of time for native C++ evaluation) and only uses `webRequest` passively to observe and log `.m3u8` URLs.
- **CSP & Local Libraries**: To comply with Manifest V3's strict Content Security Policy (which forbids external remote code), the `hls.min.js` library is packaged entirely locally inside the extension.
- **Chunked Rulesets**: MV3 limits static ruleset files to ~30,000 rules each. The `update_rules.js` script elegantly handles this by chunking the 154,000+ domains into `rules_1.json`, `rules_2.json`, etc.

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

---
*Disclaimer: This tool is built as an educational hobby project to understand browser networking and Manifest V3 constraints.*
