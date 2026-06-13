(function () {
    window.SitePlayer = {
        start: function (options) {
            var video = document.getElementById(options.videoId);
            var trigger = document.querySelector(options.triggerSelector);
            if (!video || !options.source) {
                return;
            }
            var loaded = false;
            var hls = null;

            function attach() {
                if (loaded) {
                    return;
                }
                if (video.canPlayType("application/vnd.apple.mpegurl")) {
                    video.src = options.source;
                } else if (window.Hls && window.Hls.isSupported()) {
                    hls = new window.Hls({
                        enableWorker: true,
                        lowLatencyMode: true
                    });
                    hls.loadSource(options.source);
                    hls.attachMedia(video);
                } else {
                    video.src = options.source;
                }
                loaded = true;
            }

            function play(event) {
                if (event) {
                    event.preventDefault();
                    event.stopPropagation();
                }
                attach();
                if (trigger) {
                    trigger.classList.add("is-hidden");
                }
                video.controls = true;
                var promise = video.play();
                if (promise && typeof promise.catch === "function") {
                    promise.catch(function () {});
                }
            }

            if (trigger) {
                trigger.addEventListener("click", play);
            }
            video.addEventListener("click", function () {
                if (video.paused) {
                    play();
                }
            });
            video.addEventListener("play", function () {
                if (trigger) {
                    trigger.classList.add("is-hidden");
                }
            });
            window.addEventListener("pagehide", function () {
                if (hls) {
                    hls.destroy();
                    hls = null;
                }
            });
        }
    };
})();
