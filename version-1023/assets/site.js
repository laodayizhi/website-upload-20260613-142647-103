(function () {
  var menuButton = document.querySelector('[data-menu-toggle]');
  var mobileMenu = document.querySelector('[data-mobile-menu]');

  if (menuButton && mobileMenu) {
    menuButton.addEventListener('click', function () {
      mobileMenu.classList.toggle('open');
    });
  }

  var hero = document.querySelector('[data-hero]');
  if (hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
    var prev = hero.querySelector('[data-hero-prev]');
    var next = hero.querySelector('[data-hero-next]');
    var index = 0;
    var timer = null;

    function showHero(nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('active', i === index);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('active', i === index);
      });
    }

    function startHero() {
      stopHero();
      timer = window.setInterval(function () {
        showHero(index + 1);
      }, 5000);
    }

    function stopHero() {
      if (timer) {
        window.clearInterval(timer);
      }
    }

    if (prev) {
      prev.addEventListener('click', function () {
        showHero(index - 1);
        startHero();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        showHero(index + 1);
        startHero();
      });
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        showHero(Number(dot.getAttribute('data-hero-dot')) || 0);
        startHero();
      });
    });

    hero.addEventListener('mouseenter', stopHero);
    hero.addEventListener('mouseleave', startHero);
    startHero();
  }

  var panel = document.querySelector('[data-filter-panel]');
  if (panel) {
    var searchInput = panel.querySelector('[data-list-search]');
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-card-list] .movie-card'));
    var empty = document.querySelector('[data-empty-state]');
    var year = '';
    var region = '';

    function setActive(selector, value) {
      panel.querySelectorAll(selector).forEach(function (button) {
        button.classList.toggle('active', button.getAttribute(selector.replace('[', '').replace(']', '')) === value);
      });
    }

    function filterCards() {
      var query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      var visible = 0;
      cards.forEach(function (card) {
        var text = [
          card.getAttribute('data-title'),
          card.getAttribute('data-region'),
          card.getAttribute('data-year'),
          card.getAttribute('data-genre'),
          card.getAttribute('data-tags'),
          card.textContent
        ].join(' ').toLowerCase();
        var ok = true;
        if (query && text.indexOf(query) === -1) {
          ok = false;
        }
        if (year && card.getAttribute('data-year') !== year) {
          ok = false;
        }
        if (region && card.getAttribute('data-region') !== region) {
          ok = false;
        }
        card.style.display = ok ? '' : 'none';
        if (ok) {
          visible += 1;
        }
      });
      if (empty) {
        empty.classList.toggle('show', visible === 0);
      }
    }

    panel.querySelectorAll('[data-filter-year]').forEach(function (button) {
      button.addEventListener('click', function () {
        year = button.getAttribute('data-filter-year') || '';
        panel.querySelectorAll('[data-filter-year]').forEach(function (item) {
          item.classList.toggle('active', item === button);
        });
        filterCards();
      });
    });

    panel.querySelectorAll('[data-filter-region]').forEach(function (button) {
      button.addEventListener('click', function () {
        region = button.getAttribute('data-filter-region') || '';
        panel.querySelectorAll('[data-filter-region]').forEach(function (item) {
          item.classList.toggle('active', item === button);
        });
        filterCards();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', filterCards);
    }

    var reset = panel.querySelector('[data-filter-reset]');
    if (reset) {
      reset.addEventListener('click', function () {
        year = '';
        region = '';
        if (searchInput) {
          searchInput.value = '';
        }
        panel.querySelectorAll('[data-filter-year], [data-filter-region]').forEach(function (button) {
          button.classList.toggle('active', button.getAttribute('data-filter-year') === '' || button.getAttribute('data-filter-region') === '');
        });
        filterCards();
      });
    }
  }

  var searchResults = document.getElementById('searchResults');
  if (searchResults && window.SEARCH_INDEX) {
    var searchInput = document.getElementById('searchInput');
    var searchTitle = document.getElementById('searchTitle');
    var searchIntro = document.getElementById('searchIntro');
    var searchEmpty = document.getElementById('searchEmpty');
    var params = new URLSearchParams(window.location.search);
    var q = params.get('q') || '';

    if (searchInput) {
      searchInput.value = q;
    }

    function cardTemplate(item) {
      var tags = item.tags.slice(0, 4).map(function (tag) {
        return '<span>' + escapeHtml(tag) + '</span>';
      }).join('');
      return [
        '<article class="movie-card movie-card-compact">',
        '<a class="poster-link" href="./' + encodeURI(item.file) + '" aria-label="' + escapeHtml(item.title) + '">',
        '<img src="' + escapeHtml(item.cover) + '" alt="' + escapeHtml(item.title) + '" loading="lazy">',
        '<span class="poster-badge">' + escapeHtml(item.category) + '</span>',
        '<span class="poster-score">' + escapeHtml(item.score) + '</span>',
        '</a>',
        '<div class="movie-body">',
        '<div class="movie-meta"><span>' + escapeHtml(item.year) + '</span><span>' + escapeHtml(item.region) + '</span><span>' + escapeHtml(item.type) + '</span></div>',
        '<h3><a href="./' + encodeURI(item.file) + '">' + escapeHtml(item.title) + '</a></h3>',
        '<p>' + escapeHtml(item.oneLine) + '</p>',
        '<div class="tag-row">' + tags + '</div>',
        '</div>',
        '</article>'
      ].join('');
    }

    function escapeHtml(value) {
      return String(value || '').replace(/[&<>"']/g, function (char) {
        return {
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;'
        }[char];
      });
    }

    function renderSearch(query) {
      var normalized = query.trim().toLowerCase();
      if (!normalized) {
        searchTitle.textContent = '推荐影片';
        searchIntro.textContent = '你可以通过片名、题材、地区或年份查找影片。';
        searchResults.innerHTML = window.SEARCH_INDEX.slice(0, 40).map(cardTemplate).join('');
        if (searchEmpty) {
          searchEmpty.classList.remove('show');
        }
        return;
      }
      var results = window.SEARCH_INDEX.filter(function (item) {
        return [item.title, item.region, item.type, item.year, item.genre, item.tags.join(' '), item.oneLine].join(' ').toLowerCase().indexOf(normalized) !== -1;
      }).slice(0, 120);
      searchTitle.textContent = '搜索结果';
      searchIntro.textContent = '关键词：' + query;
      searchResults.innerHTML = results.map(cardTemplate).join('');
      if (searchEmpty) {
        searchEmpty.classList.toggle('show', results.length === 0);
      }
    }

    renderSearch(q);

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        renderSearch(searchInput.value);
      });
    }
  }
}());
