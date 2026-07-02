document.addEventListener("DOMContentLoaded", () => {
    const video = document.getElementById("video");
    const sourceUrlElement = document.getElementById("sourceUrl");
    const statusElement = document.getElementById("status");
    const errorMessage = document.getElementById("errorMessage");

    // Get URL from query parameters
    const urlParams = new URLSearchParams(window.location.search);
    const streamUrl = urlParams.get('url');

    if (!streamUrl) {
        showError("No stream URL provided.");
        return;
    }

    sourceUrlElement.textContent = streamUrl;

    function showError(msg) {
        statusElement.textContent = "Error";
        statusElement.style.background = "rgba(239, 68, 68, 0.2)";
        statusElement.style.color = "#f87171";
        statusElement.style.border = "1px solid rgba(239, 68, 68, 0.3)";
        errorMessage.textContent = msg;
        errorMessage.style.display = "block";
    }

    if (Hls.isSupported()) {
        const hls = new Hls({
            debug: false,
        });

        hls.loadSource(streamUrl);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, function () {
            statusElement.textContent = "Live";
            statusElement.style.background = "rgba(34, 197, 94, 0.2)";
            statusElement.style.color = "#4ade80";
            statusElement.style.border = "1px solid rgba(34, 197, 94, 0.3)";
            video.play().catch(e => console.log("Auto-play prevented:", e));
        });

        hls.on(Hls.Events.ERROR, function (event, data) {
            if (data.fatal) {
                switch (data.type) {
                    case Hls.ErrorTypes.NETWORK_ERROR:
                        showError("Fatal network error encountered, try to recover.");
                        hls.startLoad();
                        break;
                    case Hls.ErrorTypes.MEDIA_ERROR:
                        showError("Fatal media error encountered, try to recover.");
                        hls.recoverMediaError();
                        break;
                    default:
                        showError("Fatal error: " + data.details);
                        hls.destroy();
                        break;
                }
            }
        });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // Fallback for Safari which has native HLS support
        video.src = streamUrl;
        video.addEventListener('loadedmetadata', function () {
            statusElement.textContent = "Live (Native)";
            statusElement.style.background = "rgba(34, 197, 94, 0.2)";
            statusElement.style.color = "#4ade80";
            statusElement.style.border = "1px solid rgba(34, 197, 94, 0.3)";
            video.play().catch(e => console.log("Auto-play prevented:", e));
        });
    } else {
        showError("Your browser does not support HLS streaming.");
    }
});
