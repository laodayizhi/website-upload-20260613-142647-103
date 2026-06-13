(function () {
    function ready(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
        } else {
            callback();
        }
    }

    function setupMobileMenu() {
        var toggle = document.querySelector(".menu-toggle");
        var panel = document.querySelector(".mobile-panel");
        if (!toggle || !panel) {
            return;
        }
        toggle.addEventListener("click", function () {
            var open = panel.classList.toggle("is-open");
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
        });
    }

    function setupHero() {
        var hero = document.querySelector(".hero-slider");
        if (!hero) {
            return;
        }
        var slides = Array.prototype.slice.call(hero.querySelectorAll(".hero-slide"));
        var dots = Array.prototype.slice.call(hero.querySelectorAll(".hero-dot"));
        if (slides.length < 2) {
            return;
        }
        var index = 0;
        var timer = null;
        function show(next) {
            index = (next + slides.length) % slides.length;
            slides.forEach(function (slide, itemIndex) {
                slide.classList.toggle("is-active", itemIndex === index);
            });
            dots.forEach(function (dot, itemIndex) {
                dot.classList.toggle("is-active", itemIndex === index);
            });
        }
        function start() {
            stop();
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5200);
        }
        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }
        dots.forEach(function (dot, itemIndex) {
            dot.addEventListener("click", function () {
                show(itemIndex);
                start();
            });
        });
        hero.addEventListener("mouseenter", stop);
        hero.addEventListener("mouseleave", start);
        show(0);
        start();
    }

    function setupGlobalSearchForms() {
        Array.prototype.slice.call(document.querySelectorAll(".global-search-form")).forEach(function (form) {
            form.addEventListener("submit", function (event) {
                var input = form.querySelector("input[name='q']");
                if (!input || !input.value.trim()) {
                    return;
                }
                event.preventDefault();
                window.location.href = "./search.html?q=" + encodeURIComponent(input.value.trim());
            });
        });
    }

    function setupFilters() {
        var panel = document.querySelector(".filter-panel");
        var list = document.querySelector(".filterable-list");
        if (!panel || !list) {
            return;
        }
        var input = panel.querySelector(".movie-filter-input");
        var typeSelect = panel.querySelector(".movie-filter-type");
        var regionSelect = panel.querySelector(".movie-filter-region");
        var yearSelect = panel.querySelector(".movie-filter-year");
        var clear = panel.querySelector(".filter-clear");
        var empty = document.querySelector(".empty-state");
        var cards = Array.prototype.slice.call(list.querySelectorAll(".movie-card"));
        var params = new URLSearchParams(window.location.search);
        var query = params.get("q") || "";
        if (input && query) {
            input.value = query;
        }
        function compare(value, expected) {
            return !expected || value === expected;
        }
        function apply() {
            var keyword = input ? input.value.trim().toLowerCase() : "";
            var typeValue = typeSelect ? typeSelect.value : "";
            var regionValue = regionSelect ? regionSelect.value : "";
            var yearValue = yearSelect ? yearSelect.value : "";
            var visible = 0;
            cards.forEach(function (card) {
                var searchText = (card.getAttribute("data-search") || "").toLowerCase();
                var matched = (!keyword || searchText.indexOf(keyword) !== -1)
                    && compare(card.getAttribute("data-type") || "", typeValue)
                    && compare(card.getAttribute("data-region") || "", regionValue)
                    && compare(card.getAttribute("data-year") || "", yearValue);
                card.style.display = matched ? "" : "none";
                if (matched) {
                    visible += 1;
                }
            });
            if (empty) {
                empty.classList.toggle("is-visible", visible === 0);
            }
        }
        [input, typeSelect, regionSelect, yearSelect].forEach(function (element) {
            if (element) {
                element.addEventListener("input", apply);
                element.addEventListener("change", apply);
            }
        });
        if (clear) {
            clear.addEventListener("click", function () {
                if (input) {
                    input.value = "";
                }
                if (typeSelect) {
                    typeSelect.value = "";
                }
                if (regionSelect) {
                    regionSelect.value = "";
                }
                if (yearSelect) {
                    yearSelect.value = "";
                }
                apply();
            });
        }
        apply();
    }

    window.initMoviePlayer = function (streamUrl, videoId, overlayId) {
        var video = document.getElementById(videoId);
        var overlay = document.getElementById(overlayId);
        if (!video || !streamUrl) {
            return;
        }
        var attached = false;
        var wantsPlay = false;
        var hlsObject = null;

        function attach() {
            if (attached) {
                return;
            }
            attached = true;
            if (video.canPlayType("application/vnd.apple.mpegurl")) {
                video.src = streamUrl;
                return;
            }
            if (window.Hls && window.Hls.isSupported()) {
                hlsObject = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hlsObject.loadSource(streamUrl);
                hlsObject.attachMedia(video);
                hlsObject.on(window.Hls.Events.MANIFEST_PARSED, function () {
                    if (wantsPlay) {
                        video.play().catch(function () {});
                    }
                });
                return;
            }
            video.src = streamUrl;
        }

        function play() {
            wantsPlay = true;
            attach();
            if (overlay) {
                overlay.classList.add("is-hidden");
            }
            video.play().catch(function () {});
        }

        if (overlay) {
            overlay.addEventListener("click", play);
        }
        video.addEventListener("click", function () {
            if (video.paused) {
                play();
            } else {
                video.pause();
            }
        });
        window.addEventListener("pagehide", function () {
            if (hlsObject) {
                hlsObject.destroy();
            }
        });
    };

    ready(function () {
        setupMobileMenu();
        setupHero();
        setupGlobalSearchForms();
        setupFilters();
    });
})();
