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
   * 原创环境音乐，用 Web Audio 实时合成：Am9 → Fmaj7 → Cmaj7 → G6 的慢速分解和弦。
   * 默认尝试自动播放；浏览器拦截自动播放时，页面任意一次点击/按键后开始。
   * 用户点过暂停后就记住不再自动播放；切回标签页会自动继续（除非用户暂停过）。
   */

  var musicBtn = document.getElementById('musicToggle');
  var musicLabel = musicBtn ? musicBtn.querySelector('.music-label') : null;
  if (musicBtn) {
    var AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) {
      musicBtn.hidden = true;
    } else {
      var music = (function () {
        var ctx = null;
        var master = null;
        var padFilter = null;
        var convolver = null;
        var delay = null;
        var timer = null;
        var running = false;
        var wanted = true;
        var nextTime = 0;
        var chordIndex = 0;
        var BPM = 72;
        var beat = 60 / BPM;
        var chordBeats = 8;
        var chordDur = beat * chordBeats;
        var chords = [
          { root: 110.0, pad: [220.0, 261.63, 329.63, 493.88] },
          { root: 87.31, pad: [174.61, 220.0, 261.63, 329.63] },
          { root: 130.81, pad: [261.63, 329.63, 392.0, 493.88] },
          { root: 98.0, pad: [196.0, 246.94, 293.66, 329.63] }
        ];

        try {
          wanted = localStorage.getItem('portfolio-music-paused') !== '1';
        } catch (e) {
          wanted = true;
        }

        function makeImpulse(seconds, decay) {
          var rate = ctx.sampleRate;
          var length = Math.floor(rate * seconds);
          var buffer = ctx.createBuffer(2, length, rate);
          for (var ch = 0; ch < 2; ch += 1) {
            var data = buffer.getChannelData(ch);
            for (var i = 0; i < length; i += 1) {
              data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
            }
          }
          return buffer;
        }

        function build() {
          ctx = new AudioCtor();
          ctx.onstatechange = syncUI;
          master = ctx.createGain();
          master.gain.value = 0.0001;
          master.connect(ctx.destination);

          padFilter = ctx.createBiquadFilter();
          padFilter.type = 'lowpass';
          padFilter.frequency.value = 1500;
          padFilter.Q.value = 0.4;
          padFilter.connect(master);

          convolver = ctx.createConvolver();
          convolver.buffer = makeImpulse(2.6, 2.6);
          var wet = ctx.createGain();
          wet.gain.value = 0.5;
          convolver.connect(wet);
          wet.connect(master);
          padFilter.connect(convolver);

          delay = ctx.createDelay(1.0);
          delay.delayTime.value = 0.42;
          var feedback = ctx.createGain();
          feedback.gain.value = 0.28;
          delay.connect(feedback);
          feedback.connect(delay);
          var delayOut = ctx.createGain();
          delayOut.gain.value = 0.35;
          delay.connect(delayOut);
          delayOut.connect(master);
          delay.connect(convolver);
        }

        function pad(freq, at, dur, level) {
          for (var d = 0; d < 2; d += 1) {
            var osc = ctx.createOscillator();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            osc.detune.value = d === 0 ? 0 : -5;
            var gain = ctx.createGain();
            gain.gain.setValueAtTime(0.0001, at);
            gain.gain.exponentialRampToValueAtTime(level, at + 1.3);
            gain.gain.setValueAtTime(level, at + dur - 2);
            gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
            osc.connect(gain);
            gain.connect(padFilter);
            osc.start(at);
            osc.stop(at + dur + 0.1);
          }
        }

        function bassNote(freq, at, dur, level) {
          var osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          var gain = ctx.createGain();
          gain.gain.setValueAtTime(0.0001, at);
          gain.gain.exponentialRampToValueAtTime(level, at + 0.8);
          gain.gain.setValueAtTime(level, at + dur - 1.2);
          gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
          osc.connect(gain);
          gain.connect(master);
          osc.start(at);
          osc.stop(at + dur + 0.1);
        }

        function pluck(freq, at, dur, level) {
          var osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = freq;
          var gain = ctx.createGain();
          gain.gain.setValueAtTime(0.0001, at);
          gain.gain.exponentialRampToValueAtTime(level, at + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
          osc.connect(gain);
          gain.connect(master);
          gain.connect(delay);
          osc.start(at);
          osc.stop(at + dur + 0.05);
        }

        function scheduleChord(index, at) {
          var chord = chords[index];
          for (var i = 0; i < chord.pad.length; i += 1) {
            pad(chord.pad[i], at, chordDur + 1.6, 0.026);
          }
          bassNote(chord.root, at, chordDur, 0.05);
          for (var step = 0; step < chordBeats; step += 1) {
            var note = chord.pad[(step * 2 + index) % chord.pad.length] * 2;
            pluck(note, at + step * beat, 0.85, 0.032);
          }
        }

        function tick() {
          if (!ctx) return;
          while (nextTime < ctx.currentTime + 1.5) {
            scheduleChord(chordIndex, nextTime);
            nextTime += chordDur;
            chordIndex = (chordIndex + 1) % chords.length;
          }
        }

        function syncUI() {
          var active = running && ctx !== null && ctx.state === 'running';
          musicBtn.classList.toggle('is-playing', active);
          musicBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
          musicBtn.setAttribute('aria-label', active ? '暂停背景音乐' : '播放背景音乐');
          if (musicLabel) musicLabel.textContent = active ? '暂停背景音乐' : '播放背景音乐';
        }

        function beginSchedule() {
          if (running) return;
          running = true;
          nextTime = ctx.currentTime + 0.15;
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
          master.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 1.4);
          tick();
          timer = window.setInterval(tick, 400);
        }

        function endSchedule() {
          if (!running) return;
          running = false;
          if (timer) {
            window.clearInterval(timer);
            timer = null;
          }
          if (ctx) {
            master.gain.cancelScheduledValues(ctx.currentTime);
            master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
            master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);
          }
        }

        function ensurePlaying() {
          if (!wanted) return;
          if (!ctx) build();
          if (ctx.state === 'suspended') {
            var resumed = ctx.resume();
            if (resumed && typeof resumed.then === 'function') {
              resumed.then(syncUI, function () {});
            }
          }
          beginSchedule();
          syncUI();
        }

        function pauseByUser() {
          wanted = false;
          try {
            localStorage.setItem('portfolio-music-paused', '1');
          } catch (e) {
            /* 隐私模式忽略 */
          }
          endSchedule();
          syncUI();
          if (ctx) {
            window.setTimeout(function () {
              if (!running && ctx.state === 'running') {
                var paused = ctx.suspend();
                if (paused && typeof paused.catch === 'function') paused.catch(function () {});
              }
            }, 800);
          }
        }

        function resumeByUser() {
          wanted = true;
          try {
            localStorage.removeItem('portfolio-music-paused');
          } catch (e) {
            /* 隐私模式忽略 */
          }
          ensurePlaying();
        }

        return {
          toggle: function () {
            var active = running && ctx !== null && ctx.state === 'running';
            if (active) pauseByUser();
            else resumeByUser();
          },
          ensure: ensurePlaying,
          autoPause: function () {
            if (ctx && running && ctx.state === 'running') {
              var paused = ctx.suspend();
              if (paused && typeof paused.catch === 'function') paused.catch(function () {});
            }
          },
          sync: syncUI,
          isWanted: function () {
            return wanted;
          }
        };
      })();

      musicBtn.addEventListener('click', function () {
        music.toggle();
      });

      // 浏览器拦截自动播放时，任意一次点击/按键后补启动（按钮自身的点击除外）
      ['pointerdown', 'keydown'].forEach(function (eventName) {
        document.addEventListener(
          eventName,
          function (event) {
            if (musicBtn.contains(event.target)) return;
            if (music.isWanted()) music.ensure();
          },
          { passive: true }
        );
      });

      // 切回标签页时自动继续；用户手动暂停过就不再自动播放
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
          music.autoPause();
        } else if (music.isWanted()) {
          music.ensure();
        }
      });

      // 首次进入页面先尝试自动播放
      if (music.isWanted()) music.ensure();
      else music.sync();
    }
  }
})();