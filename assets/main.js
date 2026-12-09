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
})();
