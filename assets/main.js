/* 交互：主题切换、移动端菜单、滚动出现动画。 */
(function () {
  'use strict';

  var root = document.documentElement;
  var themeToggle = document.getElementById('themeToggle');
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');
  var year = document.getElementById('year');

  /* ------------------------------ 主题切换 ------------------------------ */

  var THEME_COLORS = { dark: '#0b0f17', light: '#f5f8fc' };

  function applyTheme(theme) {
    root.dataset.theme = theme === 'light' ? 'light' : 'dark';
    try {
      localStorage.setItem('theme', root.dataset.theme);
    } catch (e) {
      /* 隐私模式下忽略 */
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_COLORS[root.dataset.theme]);
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
    });
  }

  /* ------------------------------ 移动端菜单 ------------------------------ */

  function setMenu(open) {
    if (!nav || !menuBtn) return;
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      setMenu(!nav.classList.contains('open'));
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') setMenu(false);
    });

    document.addEventListener('click', function (event) {
      if (!nav.classList.contains('open')) return;
      if (nav.contains(event.target) || menuBtn.contains(event.target)) return;
      setMenu(false);
    });
  }

  /* ------------------------------ 出现动画 ------------------------------ */

  var reveals = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    reveals.forEach(function (node) {
      observer.observe(node);
    });
  } else {
    /* 旧浏览器直接显示 */
    reveals.forEach(function (node) {
      node.classList.add('in');
    });
  }

  /* ------------------------------ 动漫风背景 ------------------------------ */

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var starsBox = document.getElementById('sceneStars');
  var petalsBox = document.getElementById('scenePetals');

  if (starsBox && !reduceMotion) {
    var starsFrag = document.createDocumentFragment();
    for (var si = 0; si < 90; si += 1) {
      var star = document.createElement('span');
      var size = Math.random() < 0.16 ? 2.6 : 1.4;
      star.style.left = (Math.random() * 100).toFixed(2) + '%';
      star.style.top = (Math.random() * 68).toFixed(2) + '%';
      star.style.setProperty('--s', size + 'px');
      star.style.setProperty('--d', (2 + Math.random() * 4).toFixed(2) + 's');
      star.style.setProperty('--delay', (Math.random() * 6).toFixed(2) + 's');
      starsFrag.appendChild(star);
    }
    starsBox.appendChild(starsFrag);
  }

  if (petalsBox && !reduceMotion) {
    var petalCount = window.innerWidth < 700 ? 8 : 16;
    var petalsFrag = document.createDocumentFragment();
    for (var pi = 0; pi < petalCount; pi += 1) {
      var petal = document.createElement('span');
      petal.style.setProperty('--x', (Math.random() * 100).toFixed(2) + '%');
      petal.style.setProperty('--d', (11 + Math.random() * 9).toFixed(2) + 's');
      petal.style.setProperty('--delay', (-Math.random() * 20).toFixed(2) + 's');
      petal.style.setProperty('--scale', (0.6 + Math.random() * 0.7).toFixed(2));
      petalsFrag.appendChild(petal);
    }
    petalsBox.appendChild(petalsFrag);
  }

  /* ------------------------------ 页脚年份 ------------------------------ */

  if (year) year.textContent = String(new Date().getFullYear());

  /* ------------------------------ 背景音乐 ------------------------------ */
  /*
   * 使用 assets/background-music.mp3（192 kbps）作为背景音乐。
   * 默认尝试自动播放；浏览器拦截时，第一次点击/按键后开始。
   * 点暂停会记住选择；切回标签页自动继续（除非手动暂停过）。
   */

  var musicBtn = document.getElementById('musicToggle');
  var musicLabel = musicBtn ? musicBtn.querySelector('.music-label') : null;
  var musicEl = document.getElementById('bgMusic');

  if (musicBtn && musicEl) {
    var MUSIC_VOLUME = 0.55;
    var fadeTimer = null;
    var started = false;
    var wanted = true;

    try {
      wanted = localStorage.getItem('portfolio-music-paused') !== '1';
    } catch (e) {
      wanted = true;
    }

    musicEl.volume = 0;

    function persistPaused(paused) {
      try {
        if (paused) localStorage.setItem('portfolio-music-paused', '1');
        else localStorage.removeItem('portfolio-music-paused');
      } catch (e) {
        /* 隐私模式忽略 */
      }
    }

    function syncUI() {
      var active = started && !musicEl.paused;
      musicBtn.classList.toggle('is-playing', active);
      musicBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      musicBtn.setAttribute('aria-label', active ? '暂停背景音乐' : '播放背景音乐');
      if (musicLabel) musicLabel.textContent = active ? '暂停背景音乐' : '播放背景音乐';
    }

    function fadeTo(target, done) {
      if (fadeTimer) {
        window.clearInterval(fadeTimer);
        fadeTimer = null;
      }
      var from = musicEl.volume;
      var steps = 20;
      var i = 0;
      if (Math.abs(target - from) < 0.01) {
        musicEl.volume = target;
        if (done) done();
        return;
      }
      fadeTimer = window.setInterval(function () {
        i += 1;
        var value = from + (target - from) * (i / steps);
        musicEl.volume = Math.max(0, Math.min(1, value));
        if (i >= steps) {
          window.clearInterval(fadeTimer);
          fadeTimer = null;
          musicEl.volume = target;
          if (done) done();
        }
      }, 30);
    }

    function attemptPlay() {
      if (!wanted) return;
      var playing = musicEl.play();
      if (playing && typeof playing.catch === 'function') {
        playing.catch(function () {
          started = false;
          syncUI();
        });
      }
    }

    musicEl.addEventListener('playing', function () {
      started = true;
      fadeTo(MUSIC_VOLUME);
      syncUI();
    });

    musicEl.addEventListener('pause', function () {
      started = false;
      syncUI();
    });

    musicEl.addEventListener('play', syncUI);

    function pauseByUser() {
      wanted = false;
      persistPaused(true);
      fadeTo(0, function () {
        musicEl.pause();
        syncUI();
      });
      syncUI();
    }

    function resumeByUser() {
      wanted = true;
      persistPaused(false);
      musicEl.volume = 0;
      attemptPlay();
      syncUI();
    }

    musicBtn.addEventListener('click', function () {
      if (started && !musicEl.paused) pauseByUser();
      else resumeByUser();
    });

    // 浏览器拦截自动播放时，任意一次点击/按键后补启动（按钮自身的点击除外）
    ['pointerdown', 'keydown'].forEach(function (eventName) {
      document.addEventListener(
        eventName,
        function (event) {
          if (musicBtn.contains(event.target)) return;
          if (!wanted || !musicEl.paused) return;
          musicEl.volume = 0;
          attemptPlay();
        },
        { passive: true }
      );
    });

    // 切回标签页自动继续；手动暂停过则保持暂停
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (!musicEl.paused) musicEl.pause();
      } else if (wanted && musicEl.paused) {
        musicEl.volume = 0;
        attemptPlay();
      }
    });

    if (wanted) attemptPlay();
    syncUI();
  }
})();