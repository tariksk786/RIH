/* ============================================================
   BrainyBot — Toast Notification System
   ============================================================ */

(function () {
  'use strict';

  const container = document.getElementById('toast-container');

  const ICONS = {
    success: '✅',
    error: '❌',
    info: '💡',
    ai: '🤖',
    warning: '⚠️',
    xp: '⚡',
    badge: '🏆',
  };

  function createToast(type, title, message, duration = 4000) {
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    toast.innerHTML = `
      <div class="toast-icon">${ICONS[type] || '🔔'}</div>
      <div class="toast-body">
        <div class="toast-title">${title}</div>
        ${message ? `<div class="toast-msg">${message}</div>` : ''}
      </div>
      <button class="toast-close" aria-label="Close">✕</button>
    `;

    container.appendChild(toast);

    // Force reflow then animate in
    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('toast-visible'));
    });

    const close = () => {
      toast.classList.remove('toast-visible');
      toast.classList.add('toast-exit');
      toast.addEventListener('animationend', () => toast.remove(), { once: true });
    };

    toast.querySelector('.toast-close').addEventListener('click', close);
    const timer = setTimeout(close, duration);
    toast.addEventListener('click', () => { clearTimeout(timer); close(); });

    return toast;
  }

  // Global Toast API
  window.Toast = {
    success: (title, msg, d) => createToast('success', title, msg, d),
    error:   (title, msg, d) => createToast('error',   title, msg, d),
    info:    (title, msg, d) => createToast('info',    title, msg, d),
    ai:      (title, msg, d) => createToast('ai',      title, msg, d),
    warning: (title, msg, d) => createToast('warning', title, msg, d),
    xp:      (title, msg, d) => createToast('xp',      title, msg, d),
    badge:   (title, msg, d) => createToast('badge',   title, msg, d),
  };

  // Inject toast CSS dynamically
  const style = document.createElement('style');
  style.textContent = `
    #toast-container {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 99999;
      display: flex;
      flex-direction: column;
      gap: 12px;
      pointer-events: none;
      max-width: 360px;
    }
    .toast {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 16px;
      border-radius: 14px;
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(255,255,255,0.12);
      box-shadow: 0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04);
      pointer-events: all;
      cursor: pointer;
      opacity: 0;
      transform: translateX(110%);
      transition: opacity 0.35s cubic-bezier(0.34,1.56,0.64,1),
                  transform 0.35s cubic-bezier(0.34,1.56,0.64,1);
      min-width: 280px;
    }
    .toast-visible { opacity: 1; transform: translateX(0); }
    .toast-exit { animation: toastOut 0.28s ease forwards; }
    @keyframes toastOut {
      to { opacity: 0; transform: translateX(110%); }
    }
    .toast-success { background: rgba(10,25,15,0.9); border-color: rgba(34,197,94,0.3); }
    .toast-error   { background: rgba(25,10,10,0.9); border-color: rgba(239,68,68,0.3); }
    .toast-info    { background: rgba(10,15,35,0.9); border-color: rgba(34,211,238,0.3); }
    .toast-ai      { background: rgba(15,10,35,0.9); border-color: rgba(168,85,247,0.3); }
    .toast-warning { background: rgba(25,20,5,0.9);  border-color: rgba(251,191,36,0.3); }
    .toast-xp      { background: rgba(20,10,35,0.9); border-color: rgba(99,102,241,0.3); }
    .toast-badge   { background: rgba(25,15,5,0.9);  border-color: rgba(251,191,36,0.3); }
    .toast-icon { font-size: 1.2rem; flex-shrink: 0; margin-top: 1px; }
    .toast-body { flex: 1; min-width: 0; }
    .toast-title { font-size: 0.88rem; font-weight: 700; color: #f8fafc; margin-bottom: 2px; }
    .toast-msg { font-size: 0.78rem; color: #94a3b8; line-height: 1.4; }
    .toast-close {
      background: none; border: none; color: #64748b; font-size: 0.75rem;
      cursor: pointer; padding: 2px 4px; flex-shrink: 0; transition: color 0.15s;
    }
    .toast-close:hover { color: #f8fafc; }
    @media (max-width: 480px) {
      #toast-container { right: 12px; left: 12px; max-width: 100%; }
      .toast { min-width: unset; }
    }
  `;
  document.head.appendChild(style);

})();
