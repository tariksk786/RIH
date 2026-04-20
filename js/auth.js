/* ============================================================
   BrainyBot — Auth System (auth.js)
   Sign In • Sign Up • Tab switching • Password toggle
   Uses localStorage key: 'eduai_user' (unified key)
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'eduai_user';

  /* ── HELPERS ─────────────────────────────────────────────── */
  function getUser() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); }
    catch { return null; }
  }

  function saveUser(u) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
  }

  function setLoading(btn, loading) {
    const spinner = btn.querySelector('.btn-spinner');
    const text    = btn.querySelector('.btn-text');
    btn.disabled = loading;
    if (spinner) spinner.style.display = loading ? 'inline-block' : 'none';
    if (text) text.style.opacity = loading ? '0.6' : '1';
  }

  function showInputError(input, msg) {
    input.style.borderColor = '#ef4444';
    let err = input.parentElement.parentElement.querySelector('.field-error');
    if (!err) {
      err = document.createElement('div');
      err.className = 'field-error';
      err.style.cssText = 'color:#f87171;font-size:0.75rem;margin-top:4px;';
      input.parentElement.parentElement.appendChild(err);
    }
    err.textContent = msg;
  }

  function clearInputError(input) {
    input.style.borderColor = '';
    const err = input.parentElement.parentElement.querySelector('.field-error');
    if (err) err.remove();
  }

  /* ── TAB SWITCHING ───────────────────────────────────────── */
  function initTabs() {
    const tabs   = document.querySelectorAll('.auth-tab');
    const forms  = document.querySelectorAll('.auth-form');

    function activateTab(tabId) {
      tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === tabId));
      forms.forEach(f => f.classList.toggle('active', f.id === tabId));
    }

    tabs.forEach(tab => {
      tab.addEventListener('click', () => activateTab(tab.dataset.tab));
    });

    // Switch links inside forms
    document.querySelectorAll('[data-switch-tab]').forEach(a => {
      a.style.cursor = 'pointer';
      a.style.color = 'var(--cyan)';
      a.addEventListener('click', e => {
        e.preventDefault();
        activateTab(a.dataset.switchTab);
      });
    });
  }

  /* ── PASSWORD TOGGLE ─────────────────────────────────────── */
  function initPasswordToggles() {
    document.querySelectorAll('.password-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const wrapper = btn.closest('.input-wrapper');
        const input = wrapper.querySelector('input');
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        btn.textContent = isPassword ? '🙈' : '👁';
      });
    });
  }

  /* ── SIGN IN ─────────────────────────────────────────────── */
  function handleSignIn(e) {
    e.preventDefault();
    const email = document.getElementById('signin-email');
    const pass  = document.getElementById('signin-password');
    const btn   = document.querySelector('#signin-form .submit-btn');

    [email, pass].forEach(clearInputError);
    let valid = true;

    if (!email.value.trim() || !email.value.includes('@')) {
      showInputError(email, 'Please enter a valid email address.');
      valid = false;
    }
    if (!pass.value || pass.value.length < 4) {
      showInputError(pass, 'Please enter your password.');
      valid = false;
    }
    if (!valid) return;

    setLoading(btn, true);

    setTimeout(() => {
      const stored = getUser();

      // If user exists with same email, sign them in
      if (stored && stored.email === email.value.trim()) {
        stored.isNew = false;
        saveUser(stored);
        Toast.success('Welcome back! 👋', `Signed in as ${stored.name}`);
        setTimeout(() => {
          window.location.href = stored.onboarded ? 'dashboard.html' : 'onboarding.html';
        }, 900);
      } else if (!stored) {
        // Demo mode: create account on sign-in
        const name = email.value.split('@')[0].replace(/[^a-zA-Z]/g, ' ').trim() || 'Student';
        const user = {
          name: capitalise(name),
          email: email.value.trim(),
          isNew: true,
          onboarded: false,
          joinDate: new Date().toISOString(),
          bestScore: 0,
          xp: 0,
        };
        saveUser(user);
        Toast.success('Signed in! ✨', `Welcome, ${user.name}!`);
        setTimeout(() => window.location.href = 'onboarding.html', 900);
      } else {
        showInputError(email, 'No account found with this email.');
      }

      setLoading(btn, false);
    }, 900);
  }

  /* ── SIGN UP ─────────────────────────────────────────────── */
  function handleSignUp(e) {
    e.preventDefault();
    const name    = document.getElementById('signup-name');
    const email   = document.getElementById('signup-email');
    const pass    = document.getElementById('signup-password');
    const confirm = document.getElementById('signup-confirm');
    const btn     = document.querySelector('#signup-form .submit-btn');

    [name, email, pass, confirm].forEach(clearInputError);
    let valid = true;

    if (!name.value.trim() || name.value.trim().length < 2) {
      showInputError(name, 'Name must be at least 2 characters.');
      valid = false;
    }
    if (!email.value.trim() || !email.value.includes('@')) {
      showInputError(email, 'Please enter a valid email address.');
      valid = false;
    }
    if (!pass.value || pass.value.length < 6) {
      showInputError(pass, 'Password must be at least 6 characters.');
      valid = false;
    }
    if (pass.value !== confirm.value) {
      showInputError(confirm, 'Passwords do not match.');
      valid = false;
    }
    if (!valid) return;

    setLoading(btn, true);

    setTimeout(() => {
      const user = {
        name: name.value.trim(),
        email: email.value.trim(),
        isNew: true,
        onboarded: false,
        joinDate: new Date().toISOString(),
        bestScore: 0,
        xp: 0,
        streak: 0,
        goal: '',
        level: 'beginner',
      };
      saveUser(user);
      Toast.success('Account Created! 🎉', `Welcome to BrainyBot, ${user.name}!`);
      setTimeout(() => window.location.href = 'onboarding.html', 900);
      setLoading(btn, false);
    }, 1000);
  }

  function capitalise(str) {
    return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }

  /* ── INIT ────────────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    // If already logged in → redirect
    const user = getUser();
    if (user && window.location.pathname.includes('auth.html')) {
      // still let them see the page (they might want to log in as someone else)
    }

    initTabs();
    initPasswordToggles();

    const signinForm = document.getElementById('signin-form');
    const signupForm = document.getElementById('signup-form');

    if (signinForm) signinForm.addEventListener('submit', handleSignIn);
    if (signupForm) signupForm.addEventListener('submit', handleSignUp);
  });

})();
