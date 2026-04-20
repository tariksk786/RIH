/* ============================================================
   BrainyBot — Admin / Instructor Dashboard (admin.js)
   Charts, live feed, at-risk students, heatmap
   ============================================================ */

(function () {
  'use strict';

  /* ── AT-RISK STUDENTS ────────────────────────────────────── */
  const AT_RISK = [
    { name: 'Rahul S.',  issue: 'Pointers — 3 failed attempts', risk: 'high',   avatar: 'R', color: '#ef4444' },
    { name: 'Priya M.',  issue: 'Recursion — stuck 12 min',     risk: 'medium', avatar: 'P', color: '#f59e0b' },
    { name: 'Kiran T.',  issue: 'SQL JOINs — weak quiz score',  risk: 'medium', avatar: 'K', color: '#f59e0b' },
    { name: 'Anjali K.', issue: 'Not active for 3 days',        risk: 'low',    avatar: 'A', color: '#22d3ee' },
  ];

  function renderAtRisk() {
    const list = document.getElementById('at-risk-list');
    if (!list) return;
    list.innerHTML = AT_RISK.map(s => `
      <div class="at-risk-item" style="border-color:${s.color}22">
        <div class="at-risk-avatar" style="background:${s.color}22;color:${s.color}">${s.avatar}</div>
        <div class="at-risk-info">
          <h4>${s.name}</h4>
          <p>${s.issue}</p>
        </div>
        <div style="margin-left:auto;display:flex;flex-direction:column;gap:4px;align-items:flex-end;">
          <span class="status-badge status-${s.risk === 'high' ? 'risk' : 'good'}">${s.risk.toUpperCase()}</span>
          <button class="action-btn-sm" onclick="alertStudent('${s.name}')">🤖 Help</button>
        </div>
      </div>
    `).join('');
  }

  window.alertStudent = function (name) {
    const modal = document.getElementById('intervention-modal');
    if (modal) {
      document.getElementById('intervene-student-name').textContent = name;
      modal.classList.add('open');
    }
  };

  window.executeIntervention = function() {
    const name = document.getElementById('intervene-student-name').textContent;
    const type = document.getElementById('intervention-type').options[document.getElementById('intervention-type').selectedIndex].text;
    if (typeof Toast !== 'undefined') {
      Toast.success(`Intervention Deployed ⚡`, `Sent "${type}" to ${name}'s session.`);
    }
    document.getElementById('intervention-modal').classList.remove('open');
  };

  /* ── HEATMAP ─────────────────────────────────────────────── */
  const HEATMAP_TOPICS = [
    { name: 'Pointers',      level: 5 },
    { name: 'Recursion',     level: 4 },
    { name: 'Trees',         level: 4 },
    { name: 'DP',            level: 5 },
    { name: 'SQL JOINs',     level: 3 },
    { name: 'OOP',           level: 2 },
    { name: 'Loops',         level: 1 },
    { name: 'Arrays',        level: 2 },
    { name: 'Linked Lists',  level: 3 },
    { name: 'Sorting',       level: 2 },
    { name: 'Binary Search', level: 3 },
    { name: 'Graphs',        level: 4 },
    { name: 'Memory Mgmt',   level: 4 },
    { name: 'OS Scheduling', level: 3 },
    { name: 'Deadlock',      level: 3 },
  ];

  function renderHeatmap() {
    const grid = document.getElementById('heatmap-grid');
    if (!grid) return;
    grid.innerHTML = HEATMAP_TOPICS.map(t => `
      <div class="heatmap-cell lvl-${t.level}" title="${t.name}: Difficulty ${t.level}/5">
        <span style="font-size:0.62rem;font-weight:600;">${t.name}</span>
        <span style="font-size:0.6rem;opacity:0.7;">${'●'.repeat(t.level)}</span>
      </div>
    `).join('');
  }

  /* ── LIVE ACTIVITY FEED ──────────────────────────────────── */
  const ACTIVITIES = [
    'Rahul S. asked about pointers in C',
    'Priya M. completed Recursion quiz (60%)',
    'Kiran T. is stuck on SQL JOINs (8 min)',
    'New student: Anjali K. joined BrainyBot',
    'Arjun S. earned "Streak Master" badge 🏆',
    'BrainyBot sent auto-hint to 3 students',
    'Sneha P. completed C Language module 🎉',
    'System: Adaptive quiz difficulty adjusted',
    'Vikram R. asked about BST traversal',
    'Meera J. started Python OOP track',
  ];

  function initLiveFeed() {
    const monitor = document.getElementById('live-monitor');
    if (!monitor) return;

    let idx = 0;
    function addLog() {
      const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      const div = document.createElement('div');
      div.className = 'log-entry';
      div.innerHTML = `<span class="log-time">[${now}]</span> ${ACTIVITIES[idx % ACTIVITIES.length]}`;
      monitor.insertBefore(div, monitor.firstChild);
      if (monitor.children.length > 20) monitor.removeChild(monitor.lastChild);
      idx++;
    }

    // Initial entries
    for (let i = 0; i < 5; i++) addLog();
    setInterval(addLog, 3500);
  }

  /* ── CHART ───────────────────────────────────────────────── */
  function initChart() {
    const canvas = document.getElementById('performanceChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const ctx = canvas.getContext('2d');

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
          {
            label: 'Avg Quiz Score',
            data: [62, 68, 71, 74, 70, 78, 82],
            borderColor: '#6366f1',
            backgroundColor: 'rgba(99,102,241,0.1)',
            tension: 0.4,
            fill: true,
            pointBackgroundColor: '#6366f1',
            pointRadius: 5,
          },
          {
            label: 'Problems Solved',
            data: [24, 31, 28, 40, 38, 52, 48],
            borderColor: '#22d3ee',
            backgroundColor: 'rgba(34,211,238,0.1)',
            tension: 0.4,
            fill: true,
            pointBackgroundColor: '#22d3ee',
            pointRadius: 5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#94a3b8', font: { family: 'Inter', size: 12 } } },
          tooltip: {
            backgroundColor: 'rgba(10,15,35,0.95)',
            borderColor: 'rgba(99,102,241,0.3)',
            borderWidth: 1,
            titleColor: '#f8fafc',
            bodyColor: '#94a3b8',
          },
        },
        scales: {
          x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' } },
          y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' } },
        },
      },
    });
  }

  /* ── AI KNOWLEDGE BASE TABLE ─────────────────────────────── */
  const KB_RULES = [
    { pattern: 'Segmentation Fault', strategy: 'Show pointer diagram + memory layout', trust: 95 },
    { pattern: 'Infinite Loop',      strategy: 'Ask student to trace variables',       trust: 88 },
    { pattern: 'Off-by-one Error',   strategy: 'Highlight boundary conditions',        trust: 92 },
    { pattern: 'Missing await',      strategy: 'Explain async/await with diagram',     trust: 85 },
    { pattern: 'Null Reference',     strategy: 'Show guard clause pattern',            trust: 90 },
  ];

  function renderKBTable() {
    const tbody = document.getElementById('ai-kb-table-body');
    if (!tbody) return;
    tbody.innerHTML = KB_RULES.map((r, i) => `
      <tr>
        <td><code style="color:var(--cyan);font-size:0.78rem;">${r.pattern}</code></td>
        <td style="font-size:0.78rem;color:var(--text-secondary);">${r.strategy}</td>
        <td>
          <div style="display:flex;align-items:center;gap:8px;">
            <div style="flex:1;height:4px;background:rgba(255,255,255,0.1);border-radius:10px;overflow:hidden;">
              <div style="width:${r.trust}%;height:100%;background:var(--gradient-btn);border-radius:10px;"></div>
            </div>
            <span style="font-size:0.72rem;color:var(--text-muted)">${r.trust}%</span>
          </div>
        </td>
        <td>
          <button class="action-btn-sm" onclick="editKBRule(${i})">✏️ Edit</button>
        </td>
      </tr>
    `).join('');
  }

  window.editKBRule = function (i) {
    if (typeof Toast !== 'undefined') {
      Toast.info('Edit Rule', `Editing rule: "${KB_RULES[i].pattern}" (UI coming soon)`);
    }
  };

  /* ── LIVE COUNTER ANIMATION ──────────────────────────────── */
  function animateCounter(el, target) {
    if (!el) return;
    let start = 0;
    const step = Math.ceil(target / 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { el.textContent = target; clearInterval(timer); return; }
      el.textContent = start;
    }, 16);
  }

  /* ── ADD NEW RULE BUTTON ─────────────────────────────────── */
  function initAddRule() {
    const btn = document.getElementById('add-kb-btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (typeof Toast !== 'undefined') Toast.info('Add Rule', 'Rule editor coming in next update!');
    });
  }

  /* ── INIT ────────────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    renderAtRisk();
    renderHeatmap();
    initLiveFeed();
    initChart();
    renderKBTable();
    initAddRule();

    const activeUsersEl = document.getElementById('active-users-count');
    if (activeUsersEl) {
      let base = 124;
      animateCounter(activeUsersEl, base);
      setInterval(() => {
        base += Math.floor(Math.random() * 3) - 1;
        activeUsersEl.textContent = base;
      }, 4000);
    }
  });

})();
