/* ============================================================
   BrainyBot — Core Engine (main.js)
   Stars • Scroll Reveal • Navbar • Counter Animations
   ============================================================ */

(function () {
  'use strict';

  /* ── STAR CANVAS ─────────────────────────────────────────── */
  function initStars() {
    const canvas = document.getElementById('star-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let stars = [];
    let W, H;

    function resize() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }

    function makeStars(n) {
      stars = [];
      for (let i = 0; i < n; i++) {
        stars.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: Math.random() * 1.5 + 0.3,
          a: Math.random(),
          speed: Math.random() * 0.003 + 0.001,
          dx: (Math.random() - 0.5) * 0.08,
          dy: (Math.random() - 0.5) * 0.08,
        });
      }
    }

    let raf;
    function draw() {
      ctx.clearRect(0, 0, W, H);
      stars.forEach(s => {
        s.a += s.speed;
        const alpha = (Math.sin(s.a) + 1) / 2;
        ctx.beginPath();
        ctx.arc(s.x + Math.sin(s.a * 0.5) * 2, s.y + Math.cos(s.a * 0.3) * 1.5, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${alpha * 0.7})`;
        ctx.fill();
        s.x += s.dx;
        s.y += s.dy;
        if (s.x < 0) s.x = W;
        if (s.x > W) s.x = 0;
        if (s.y < 0) s.y = H;
        if (s.y > H) s.y = 0;
      });
      raf = requestAnimationFrame(draw);
    }

    resize();
    makeStars(160);
    draw();

    window.addEventListener('resize', () => {
      resize();
      makeStars(160);
    });
  }

  /* ── SCROLL REVEAL ───────────────────────────────────────── */
  function initScrollReveal() {
    const targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(t => io.observe(t));
  }

  /* ── COUNTER ANIMATION ───────────────────────────────────── */
  function initCounters() {
    const counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = parseInt(el.dataset.counter, 10);
        const suffix = el.dataset.suffix || '';
        const duration = 1800;
        const start = performance.now();
        io.unobserve(el);

        function tick(now) {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 4);
          el.textContent = Math.floor(eased * target).toLocaleString() + suffix;
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.5 });

    counters.forEach(c => io.observe(c));
  }

  /* ── NAVBAR ──────────────────────────────────────────────── */
  function initNavbar() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger-btn');
    const navLinks = document.getElementById('nav-links');

    if (!navbar) return;

    // Scroll effect
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });

    // Hamburger toggle
    if (hamburger && navLinks) {
      hamburger.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        hamburger.textContent = open ? '✕' : '☰';
        hamburger.setAttribute('aria-expanded', open);
      });

      // Close on nav-link click
      navLinks.querySelectorAll('.nav-link').forEach(a => {
        a.addEventListener('click', () => {
          navLinks.classList.remove('open');
          hamburger.textContent = '☰';
        });
      });

      // Close on outside click
      document.addEventListener('click', e => {
        if (!navbar.contains(e.target)) {
          navLinks.classList.remove('open');
          hamburger.textContent = '☰';
        }
      });
    }
  }

  /* ── HERO AI WORD ANIMATION ──────────────────────────────── */
  function initHeroAIWord() {
    const word = document.querySelector('.ai-word');
    if (!word) return;
    const words = ['AI', 'Adaptive', 'Smart', 'Personal'];
    let idx = 0;
    setInterval(() => {
      word.style.opacity = '0';
      setTimeout(() => {
        idx = (idx + 1) % words.length;
        word.textContent = words[idx];
        word.style.opacity = '1';
      }, 300);
    }, 2500);
  }

  /* ── XP SYSTEM ───────────────────────────────────────────── */
  window.XP = {
    get() {
      return parseInt(localStorage.getItem('bb_xp') || '0', 10);
    },
    add(amount, reason) {
      const current = this.get();
      const next = current + amount;
      localStorage.setItem('bb_xp', next);
      if (typeof Toast !== 'undefined') {
        Toast.xp(`+${amount} XP!`, reason || 'Keep going!', 3000);
      }
      this.checkLevelUp(current, next);
      return next;
    },
    level() {
      const xp = this.get();
      if (xp >= 5000) return { name: 'Architect', icon: '🏗️', min: 5000, max: Infinity };
      if (xp >= 2000) return { name: 'Senior Dev', icon: '🚀', min: 2000, max: 5000 };
      if (xp >= 800)  return { name: 'Intermediate', icon: '⚡', min: 800,  max: 2000 };
      return { name: 'Beginner', icon: '🌱', min: 0, max: 800 };
    },
    checkLevelUp(prev, next) {
      const levels = [800, 2000, 5000];
      levels.forEach(l => {
        if (prev < l && next >= l) {
          if (typeof Toast !== 'undefined') {
            Toast.badge('🎉 Level Up!', `You reached a new level: ${this.level().name}`, 6000);
          }
        }
      });
    }
  };

  /* ── STREAK SYSTEM ───────────────────────────────────────── */
  function checkStreak() {
    const today = new Date().toDateString();
    const data = JSON.parse(localStorage.getItem('bb_streak') || '{"streak":0,"last":""}');
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    if (data.last === today) return data.streak;
    if (data.last === yesterday) {
      data.streak++;
    } else if (data.last !== today) {
      data.streak = 1;
    }
    data.last = today;
    localStorage.setItem('bb_streak', JSON.stringify(data));
    return data.streak;
  }

  window.getStreak = checkStreak;

  /* ── EMOTION DETECTOR ────────────────────────────────────── */
  window.EmotionEngine = (function () {
    let stuckTimer = null;
    let lastActivity = Date.now();
    let currentEmotion = 'neutral';
    const STUCK_THRESHOLD = 90000; // 90s

    function reset() {
      lastActivity = Date.now();
      clearTimeout(stuckTimer);
      startTimer();
    }

    function startTimer() {
      stuckTimer = setTimeout(() => {
        currentEmotion = 'confused';
        if (typeof Toast !== 'undefined') {
          Toast.ai('👀 Stuck?', 'Click the AI Tutor for a hint — no judgment, just help!', 7000);
        }
        // Dispatch event for other modules to react
        document.dispatchEvent(new CustomEvent('brainybot:emotion', { detail: { emotion: 'confused' } }));
      }, STUCK_THRESHOLD);
    }

    // Track any user interaction
    ['keydown', 'mousedown', 'touchstart', 'scroll'].forEach(evt => {
      document.addEventListener(evt, reset, { passive: true });
    });

    startTimer();

    return {
      get: () => currentEmotion,
      reset,
    };
  })();

  /* ── INIT ────────────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    initStars();
    initScrollReveal();
    initCounters();
    initNavbar();
    initHeroAIWord();
  });

})();
