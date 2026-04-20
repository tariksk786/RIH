/* ============================================================
   BrainyBot — Smart Study Planner (study-planner.js)
   Spaced repetition • Weekly plan • XP integration
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'bb_study_plan';

  const TOPICS = {
    C: [
      { id: 'c1', name: 'Variables & Data Types', difficulty: 1, xp: 50 },
      { id: 'c2', name: 'Loops & Conditions',     difficulty: 1, xp: 50 },
      { id: 'c3', name: 'Functions',               difficulty: 2, xp: 75 },
      { id: 'c4', name: 'Arrays & Strings',        difficulty: 2, xp: 75 },
      { id: 'c5', name: 'Pointers',                difficulty: 3, xp: 100 },
      { id: 'c6', name: 'Structs & Unions',        difficulty: 3, xp: 100 },
      { id: 'c7', name: 'File I/O',                difficulty: 3, xp: 100 },
      { id: 'c8', name: 'Dynamic Memory',          difficulty: 4, xp: 125 },
    ],
    CPP: [
      { id: 'cpp1', name: 'Classes & Objects',     difficulty: 2, xp: 75 },
      { id: 'cpp2', name: 'Inheritance',            difficulty: 3, xp: 100 },
      { id: 'cpp3', name: 'Polymorphism',           difficulty: 3, xp: 100 },
      { id: 'cpp4', name: 'STL Containers',         difficulty: 3, xp: 100 },
      { id: 'cpp5', name: 'Templates',              difficulty: 4, xp: 125 },
    ],
    Python: [
      { id: 'py1', name: 'Lists & Dicts',           difficulty: 1, xp: 50 },
      { id: 'py2', name: 'List Comprehension',      difficulty: 2, xp: 75 },
      { id: 'py3', name: 'Functions & Lambdas',     difficulty: 2, xp: 75 },
      { id: 'py4', name: 'OOP in Python',           difficulty: 3, xp: 100 },
      { id: 'py5', name: 'File Handling',           difficulty: 2, xp: 75 },
      { id: 'py6', name: 'Decorators',              difficulty: 4, xp: 125 },
    ],
    DSA: [
      { id: 'dsa1', name: 'Arrays & Searching',     difficulty: 2, xp: 75 },
      { id: 'dsa2', name: 'Sorting Algorithms',     difficulty: 2, xp: 75 },
      { id: 'dsa3', name: 'Linked Lists',           difficulty: 3, xp: 100 },
      { id: 'dsa4', name: 'Stack & Queue',          difficulty: 2, xp: 75 },
      { id: 'dsa5', name: 'Trees & BST',            difficulty: 4, xp: 125 },
      { id: 'dsa6', name: 'Graphs',                 difficulty: 4, xp: 125 },
      { id: 'dsa7', name: 'Dynamic Programming',    difficulty: 5, xp: 150 },
    ],
  };

  /* ── SPACED REPETITION SCHEDULER ────────────────────────── */
  function getNextReviewDate(interval, ease) {
    // SM-2 algorithm simplified
    const days = Math.round(interval * ease);
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toDateString();
  }

  function loadPlan() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
    catch { return {}; }
  }

  function savePlan(plan) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
  }

  /* ── GENERATE WEEKLY PLAN ────────────────────────────────── */
  function generateWeeklyPlan(userLevel = 'beginner', goal = 'academic', weakTopics = []) {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const plan = {};

    const allTopics = Object.values(TOPICS).flat();
    let filtered;

    if (userLevel === 'beginner')      filtered = allTopics.filter(t => t.difficulty <= 2);
    else if (userLevel === 'intermediate') filtered = allTopics.filter(t => t.difficulty <= 3);
    else                               filtered = allTopics;

    // Prioritize weak topics
    const sorted = [
      ...filtered.filter(t => weakTopics.includes(t.id)),
      ...filtered.filter(t => !weakTopics.includes(t.id)),
    ].slice(0, 14); // 2 topics per day max

    days.forEach((day, i) => {
      plan[day] = {
        topics: sorted.slice(i * 2, i * 2 + 2),
        practice: i % 2 === 0 ? 'Quiz' : 'Code Challenge',
        estimatedMinutes: 45,
      };
    });

    return plan;
  }

  /* ── RENDER PLANNER UI ───────────────────────────────────── */
  function renderPlannerCard() {
    const container = document.getElementById('study-planner-card');
    if (!container) return;

    const user = JSON.parse(localStorage.getItem('eduai_user') || '{}');
    const plan = generateWeeklyPlan(user.level || 'beginner', user.goal || 'academic');
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });

    const todayPlan = plan[today];

    container.innerHTML = `
      <div style="margin-bottom:16px;">
        <div style="font-size:0.75rem; color:var(--cyan); font-weight:700; text-transform:uppercase; letter-spacing:.06em; margin-bottom:6px;">📅 Today — ${today}</div>
        ${todayPlan ? `
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            ${todayPlan.topics.map(t => `
              <div style="flex:1;min-width:120px;padding:14px;background:rgba(99,102,241,0.08);border:1px solid rgba(99,102,241,0.2);border-radius:12px;">
                <div style="font-size:0.82rem;font-weight:700;margin-bottom:4px;">${t.name}</div>
                <div style="font-size:0.7rem;color:var(--text-muted);">${'⭐'.repeat(t.difficulty)} · +${t.xp} XP</div>
                <button class="btn btn-primary btn-sm" style="margin-top:10px;width:100%;" onclick="startTopic('${t.id}','${t.name}')">Start →</button>
              </div>
            `).join('')}
          </div>
          <div style="margin-top:12px;font-size:0.78rem;color:var(--text-muted);">📝 Today's Practice: <strong style="color:var(--text-secondary)">${todayPlan.practice}</strong> · ~${todayPlan.estimatedMinutes} min</div>
        ` : '<p style="color:var(--text-muted)">Rest day! 🌟 Review yesterday\'s topics.</p>'}
      </div>
      <button class="btn btn-ghost btn-sm" onclick="openFullPlanner()" style="width:100%;">📅 View Full Week Plan</button>
    `;
  }

  window.startTopic = function (id, name) {
    if (typeof XP !== 'undefined') XP.add(10, `Started: ${name}`);
    if (typeof Toast !== 'undefined') Toast.ai(`📚 Starting: ${name}`, 'Your AI tutor is ready!');
    if (window.GeminiChat) {
      setTimeout(() => GeminiChat.send(`Explain "${name}" with a simple example and a practice exercise.`), 400);
    }
  };

  window.openFullPlanner = function () {
    if (typeof Toast !== 'undefined') {
      Toast.info('Full Planner', 'Full week planner coming soon with spaced repetition!');
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    renderPlannerCard();
  });

  window.StudyPlanner = { generateWeeklyPlan, renderPlannerCard };

})();
