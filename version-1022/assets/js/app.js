(function () {
    function ready(callback) {
        if (document.readyState !== "loading") {
            callback();
            return;
        }
        document.addEventListener("DOMContentLoaded", callback);
    }

    function toggleMenu() {
        var toggle = document.querySelector("[data-menu-toggle]");
        var panel = document.querySelector("[data-mobile-panel]");
        if (!toggle || !panel) {
            return;
        }
        toggle.addEventListener("click", function () {
            panel.classList.toggle("is-open");
            toggle.setAttribute("aria-expanded", panel.classList.contains("is-open") ? "true" : "false");
        });
    }

    function heroCarousel() {
        var slides = Array.prototype.slice.call(document.querySelectorAll("[data-hero-slide]"));
        var dots = Array.prototype.slice.call(document.querySelectorAll("[data-hero-dot]"));
        var previous = document.querySelector("[data-hero-prev]");
        var next = document.querySelector("[data-hero-next]");
        if (!slides.length) {
            return;
        }
        var index = 0;
        var timer = null;

        function show(nextIndex) {
            index = (nextIndex + slides.length) % slides.length;
            slides.forEach(function (slide, position) {
                slide.classList.toggle("is-active", position === index);
            });
            dots.forEach(function (dot, position) {
                dot.classList.toggle("is-active", position === index);
            });
        }

        function move(step) {
            show(index + step);
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                move(1);
            }, 5200);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        dots.forEach(function (dot, position) {
            dot.addEventListener("click", function () {
                show(position);
                start();
            });
        });
        if (previous) {
            previous.addEventListener("click", function () {
                move(-1);
                start();
            });
        }
        if (next) {
            next.addEventListener("click", function () {
                move(1);
                start();
            });
        }
        var hero = document.querySelector("[data-hero]");
        if (hero) {
            hero.addEventListener("mouseenter", stop);
            hero.addEventListener("mouseleave", start);
        }
        show(0);
        start();
    }

    function renderSearchResults(results, target) {
        target.innerHTML = "";
        results.slice(0, 24).forEach(function (movie) {
            var link = document.createElement("a");
            link.className = "search-result-card";
            link.href = movie.url;
            link.innerHTML = [
                "<img src=\"" + movie.cover + "\" alt=\"" + movie.title.replace(/\"/g, "&quot;") + "\">",
                "<span><strong>" + movie.title + "</strong><span>" + movie.year + " · " + movie.type + " · " + movie.category + "</span></span>"
            ].join("");
            target.appendChild(link);
        });
    }

    function globalSearch() {
        var input = document.querySelector("[data-global-search]");
        var button = document.querySelector("[data-search-button]");
        var results = document.querySelector("[data-search-results]");
        if (!input || !results || !window.SiteSearchIndex) {
            return;
        }

        function runSearch() {
            var keyword = input.value.trim().toLowerCase();
            if (!keyword) {
                results.innerHTML = "";
                return;
            }
            var filtered = window.SiteSearchIndex.filter(function (movie) {
                return [movie.title, movie.year, movie.type, movie.region, movie.genre, movie.category, movie.tags]
                    .join(" ")
                    .toLowerCase()
                    .indexOf(keyword) !== -1;
            });
            renderSearchResults(filtered, results);
        }

        input.addEventListener("input", runSearch);
        input.addEventListener("keydown", function (event) {
            if (event.key === "Enter") {
                event.preventDefault();
                runSearch();
            }
        });
        if (button) {
            button.addEventListener("click", runSearch);
        }
    }

    function localFilter() {
        var input = document.querySelector("[data-local-filter]");
        var typeSelect = document.querySelector("[data-type-filter]");
        var yearSelect = document.querySelector("[data-year-filter]");
        var cards = Array.prototype.slice.call(document.querySelectorAll("[data-movie-card]"));
        if (!cards.length) {
            return;
        }

        function valueOf(element) {
            return element ? element.value.trim().toLowerCase() : "";
        }

        function apply() {
            var keyword = valueOf(input);
            var typeValue = valueOf(typeSelect);
            var yearValue = valueOf(yearSelect);
            cards.forEach(function (card) {
                var haystack = [
                    card.getAttribute("data-title"),
                    card.getAttribute("data-region"),
                    card.getAttribute("data-genre"),
                    card.getAttribute("data-tags")
                ].join(" ").toLowerCase();
                var typeMatch = !typeValue || card.getAttribute("data-type").toLowerCase() === typeValue;
                var yearMatch = !yearValue || card.getAttribute("data-year").toLowerCase() === yearValue;
                var textMatch = !keyword || haystack.indexOf(keyword) !== -1;
                card.classList.toggle("hidden-card", !(typeMatch && yearMatch && textMatch));
            });
        }

        [input, typeSelect, yearSelect].forEach(function (element) {
            if (element) {
                element.addEventListener("input", apply);
                element.addEventListener("change", apply);
            }
        });
    }

    ready(function () {
        toggleMenu();
        heroCarousel();
        globalSearch();
        localFilter();
    });
})();
