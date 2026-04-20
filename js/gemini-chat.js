/* ============================================================
   BrainyBot — Gemini AI Chat Sidebar (gemini-chat.js)
   Real Gemini API integration + fallback to offline KB
   ============================================================ */

(function () {
  'use strict';

  const GEMINI_KEY_STORAGE = 'bb_gemini_key';
  const STORAGE_KEY = 'eduai_user';

  let conversationHistory = [];
  let apiKey = localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  let isLoading = false;

  /* ── DOM REFS ────────────────────────────────────────────── */
  const sidebar     = document.getElementById('gemini-chat-container');
  const setupPanel  = document.getElementById('gemini-api-setup');
  const messagesDiv = document.getElementById('gemini-messages');
  const apiInput    = document.getElementById('gemini-api-input');
  const apiSaveBtn  = document.getElementById('gemini-api-save');
  const clearBtn    = document.getElementById('gemini-clear-btn');
  const userInput   = document.getElementById('terminal-input');
  const sendBtn     = document.getElementById('terminal-send-btn');
  const micBtn      = document.getElementById('terminal-mic-btn');

  if (!messagesDiv) return; // Not on dashboard page

  /* ── API KEY MANAGEMENT ──────────────────────────────────── */
  function showSetup(show) {
    if (!setupPanel || !messagesDiv) return;
    setupPanel.style.display = show ? 'block' : 'none';
    messagesDiv.style.display = show ? 'none' : 'flex';
    const inputArea = document.querySelector('.gemini-input-area');
    if (inputArea) inputArea.style.display = show ? 'none' : 'flex';
  }

  function initAPIKey() {
    if (apiKey) {
      showSetup(false);
      showWelcomeMessage();
    } else {
      showSetup(true);
    }
  }

  if (apiSaveBtn) {
    apiSaveBtn.addEventListener('click', () => {
      const key = apiInput?.value.trim();
      if (!key || key.length < 10) {
        Toast.error('Invalid Key', 'Please paste a valid Gemini API key.');
        return;
      }
      apiKey = key;
      localStorage.setItem(GEMINI_KEY_STORAGE, key);
      showSetup(false);
      showWelcomeMessage();
      Toast.success('API Key Saved ✅', 'Gemini AI is now active!');
    });
  }

  /* ── MESSAGES ────────────────────────────────────────────── */
  function addMessage(role, content, isError = false) {
    if (!messagesDiv) return;
    const div = document.createElement('div');
    div.className = `gemini-message gemini-${role}${isError ? ' gemini-error' : ''}`;

    const formatted = formatContent(content);

    div.innerHTML = `
      <div class="gm-avatar">${role === 'user' ? '👤' : '🤖'}</div>
      <div class="gm-bubble">
        <div class="gm-content">${formatted}</div>
        ${role === 'ai' ? `<div class="gm-actions">
          <button class="gm-copy-btn" onclick="copyGeminiMessage(this)" title="Copy">📋</button>
          <button class="gm-speak-btn" onclick="speakMessage(this)" title="Read aloud">🔊</button>
        </div>` : ''}
      </div>
    `;

    messagesDiv.appendChild(div);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    return div;
  }

  function formatContent(text) {
    // Convert markdown-like formatting
    return text
      .replace(/```([\s\S]*?)```/g, '<pre class="gm-code"><code>$1</code></pre>')
      .replace(/`([^`]+)`/g, '<code class="gm-inline-code">$1</code>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
  }

  function showWelcomeMessage() {
    if (!messagesDiv) return;
    conversationHistory = [];
    messagesDiv.innerHTML = '';
    addMessage('ai', `👋 **Hello! I'm BrainyBot AI**, powered by Gemini.

I'm your adaptive programming tutor. I know about:
- **C, C++, Java, Python, JavaScript**
- **DSA**: Arrays, Linked Lists, Trees, Sorting, Searching
- **OOP**: Encapsulation, Inheritance, Polymorphism
- **DBMS**: SQL, Normalization, Transactions
- **OS**: Processes, Threads, Deadlock, Memory Management

Ask me anything! I'll explain with examples, hint at bugs Socratically, and adapt to your level.`);
  }

  /* ── TYPING INDICATOR ────────────────────────────────────── */
  function showTyping() {
    if (!messagesDiv) return null;
    const div = document.createElement('div');
    div.className = 'gemini-message gemini-ai gemini-typing';
    div.innerHTML = `
      <div class="gm-avatar">🤖</div>
      <div class="gm-bubble">
        <div class="gm-typing-dots">
          <span></span><span></span><span></span>
        </div>
      </div>
    `;
    messagesDiv.appendChild(div);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
    return div;
  }

  /* ── GEMINI API CALL ─────────────────────────────────────── */
  async function callGemini(userMessage) {
    const SYSTEM_PROMPT = `You are BrainyBot, an adaptive AI programming tutor. 
You teach programming (C, C++, Java, Python, JavaScript), DSA, OOP, DBMS, and OS concepts.
- Adapt explanations based on the student's apparent level.
- Use the Socratic method: give hints rather than full solutions when the student seems to be learning.
- Format code in triple backticks with the language name.
- Keep responses concise but complete. Use **bold** for key terms.
- If someone seems frustrated or confused, be extra encouraging.
- Always provide working code examples.`;

    conversationHistory.push({ role: 'user', parts: [{ text: userMessage }] });

    const payload = {
      contents: conversationHistory,
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024,
      },
    };

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message || `API error ${res.status}`);
    }

    const data = await res.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) throw new Error('Empty response from Gemini');

    conversationHistory.push({ role: 'model', parts: [{ text: reply }] });
    return reply;
  }

  /* ── OFFLINE FALLBACK ────────────────────────────────────── */
  function offlineFallback(query) {
    const KB_MAP = {
      'pointer': 'In C, a pointer stores the memory address of another variable.\n```c\nint x = 10;\nint *ptr = &x;   // ptr holds address of x\nprintf("%d", *ptr); // dereferences to get 10\n```\n**Key operators:** `&` (address-of) · `*` (dereference)',
      'recursion': 'Recursion is a function that calls itself. It needs a **base case** to stop.\n```c\nint factorial(int n) {\n  if (n <= 1) return 1;    // base case\n  return n * factorial(n-1); // recursive call\n}\n```',
      'sort': '**Sorting Algorithms:**\n- Bubble Sort: O(n²)\n- Selection Sort: O(n²)\n- Insertion Sort: O(n²), O(n) best\n- **Merge Sort: O(n log n)** ← best for large data\n- Quick Sort: O(n log n) avg, O(n²) worst',
      'loop': '**Loop Types in C:**\n```c\n// for loop\nfor (int i=0; i<5; i++) printf("%d ",i);\n// while\nwhile (n>0) n--;\n// do-while (runs at least once)\ndo { action(); } while(condition);\n```',
    };
    const q = query.toLowerCase();
    for (const [k, v] of Object.entries(KB_MAP)) {
      if (q.includes(k)) return v;
    }
    return `I need my Gemini API key to fully answer "${query}". Please configure it above, or try asking about: **pointers, recursion, sorting, loops, OOP, SQL**. I have detailed offline answers for those!`;
  }

  /* ── SEND MESSAGE ────────────────────────────────────────── */
  async function sendMessage(query) {
    if (!query.trim() || isLoading) return;

    // Get context from editor if available
    const editorCode = window.codeEditor?.getValue?.() || '';
    const contextMsg = editorCode
      ? `[Student's current code:\n\`\`\`\n${editorCode.slice(0, 500)}\n\`\`\`]\n\n${query}`
      : query;

    isLoading = true;
    if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = '⏳'; }

    addMessage('user', query);
    const typingEl = showTyping();

    try {
      let reply;
      if (apiKey) {
        reply = await callGemini(contextMsg);
      } else {
        await new Promise(r => setTimeout(r, 700));
        reply = offlineFallback(query);
      }
      typingEl?.remove();
      addMessage('ai', reply);

      // XP reward
      if (typeof XP !== 'undefined') XP.add(10, 'Asked AI tutor!');

    } catch (err) {
      typingEl?.remove();
      console.error('Gemini error:', err);

      if (err.message.includes('API_KEY_INVALID') || err.message.includes('401')) {
        apiKey = '';
        localStorage.removeItem(GEMINI_KEY_STORAGE);
        addMessage('ai', '🔑 Your API key seems invalid. Please re-enter it above.', true);
        showSetup(true);
      } else {
        const fallback = offlineFallback(query);
        addMessage('ai', `⚠️ *Gemini unavailable — using offline mode:*\n\n${fallback}`);
      }
    } finally {
      isLoading = false;
      if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = '⚡ Ask'; }
    }
  }

  /* ── VOICE INPUT (Speech Recognition) ───────────────────── */
  let recognition = null;

  function initVoice() {
    if (!micBtn) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      micBtn.title = 'Voice not supported in this browser';
      micBtn.style.opacity = '0.4';
      return;
    }

    recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = e => {
      const transcript = e.results[0][0].transcript;
      if (userInput) userInput.value = transcript;
      micBtn.classList.remove('listening');
      sendMessage(transcript);
    };

    recognition.onerror = () => {
      micBtn.classList.remove('listening');
      Toast.error('Voice Error', 'Could not capture voice. Try again.');
    };

    recognition.onend = () => micBtn.classList.remove('listening');

    micBtn.addEventListener('click', () => {
      if (micBtn.classList.contains('listening')) {
        recognition.stop();
        micBtn.classList.remove('listening');
      } else {
        recognition.start();
        micBtn.classList.add('listening');
        Toast.info('🎤 Listening...', 'Speak your question');
      }
    });
  }

  /* ── TEXT TO SPEECH ──────────────────────────────────────── */
  window.speakMessage = function (btn) {
    const bubble = btn.closest('.gm-bubble');
    const text = bubble.querySelector('.gm-content')?.innerText || '';
    if (!text) return;
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      btn.textContent = '🔊';
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    btn.textContent = '⏹';
    utterance.onend = () => { btn.textContent = '🔊'; };
    window.speechSynthesis.speak(utterance);
  };

  /* ── COPY MESSAGE ────────────────────────────────────────── */
  window.copyGeminiMessage = function (btn) {
    const text = btn.closest('.gm-bubble').querySelector('.gm-content')?.innerText || '';
    navigator.clipboard.writeText(text).then(() => {
      btn.textContent = '✅';
      setTimeout(() => { btn.textContent = '📋'; }, 2000);
    });
  };

  /* ── EVENT LISTENERS ─────────────────────────────────────── */
  if (sendBtn) {
    sendBtn.addEventListener('click', () => {
      const val = userInput?.value.trim() || '';
      if (val) { if (userInput) userInput.value = ''; sendMessage(val); }
    });
  }

  if (userInput) {
    userInput.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const val = userInput.value.trim();
        if (val) { userInput.value = ''; sendMessage(val); }
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      conversationHistory = [];
      showWelcomeMessage();
    });
  }

  /* ── INJECT GEMINI CSS ───────────────────────────────────── */
  const style = document.createElement('style');
  style.textContent = `
    .gemini-sidebar { display: flex; flex-direction: column; }
    .gemini-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px 12px; border-bottom: 1px solid rgba(255,255,255,0.07); flex-shrink: 0; }
    .gemini-title { font-size: 0.9rem; font-weight: 700; display: flex; align-items: center; gap: 8px; }
    .gemini-title-icon { font-size: 1.1rem; }
    .gemini-clear-btn { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.2); color: #f87171; padding: 4px 10px; border-radius: 6px; font-size: 0.72rem; cursor: pointer; transition: all 0.2s; }
    .gemini-clear-btn:hover { background: rgba(239,68,68,0.2); }
    .gemini-api-setup { padding: 20px; flex: 1; display: flex; flex-direction: column; gap: 12px; }
    .gemini-api-setup h3 { font-size: 1rem; font-weight: 700; }
    .gemini-api-setup p { font-size: 0.8rem; color: var(--text-muted); line-height: 1.5; }
    .gemini-messages { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 16px; scrollbar-width: thin; }
    .gemini-message { display: flex; gap: 10px; align-items: flex-start; }
    .gemini-user { flex-direction: row-reverse; }
    .gm-avatar { width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.85rem; flex-shrink: 0; background: rgba(99,102,241,0.15); border: 1px solid rgba(99,102,241,0.2); }
    .gemini-user .gm-avatar { background: rgba(34,211,238,0.15); border-color: rgba(34,211,238,0.2); }
    .gm-bubble { max-width: 85%; }
    .gm-content { font-size: 0.82rem; line-height: 1.65; color: var(--text-primary); }
    .gemini-user .gm-content { color: var(--text-secondary); }
    .gm-code { background: rgba(0,0,0,0.5); border-radius: 8px; padding: 10px 12px; font-size: 0.75rem; color: #a3e635; font-family: 'JetBrains Mono', monospace; overflow-x: auto; margin: 8px 0; border-left: 3px solid var(--indigo); white-space: pre; }
    .gm-inline-code { background: rgba(99,102,241,0.15); color: var(--cyan); padding: 1px 5px; border-radius: 4px; font-family: 'JetBrains Mono', monospace; font-size: 0.8em; }
    .gm-actions { display: flex; gap: 6px; margin-top: 6px; }
    .gm-copy-btn, .gm-speak-btn { background: none; border: 1px solid rgba(255,255,255,0.1); border-radius: 6px; color: var(--text-muted); font-size: 0.75rem; padding: 2px 7px; cursor: pointer; transition: all 0.15s; }
    .gm-copy-btn:hover, .gm-speak-btn:hover { color: var(--text-primary); background: rgba(255,255,255,0.07); }
    .gemini-error .gm-content { color: #f87171; }
    .gemini-typing .gm-bubble { display: flex; align-items: center; padding: 12px; }
    .gm-typing-dots { display: flex; gap: 5px; }
    .gm-typing-dots span { width: 7px; height: 7px; border-radius: 50%; background: var(--indigo-light); animation: typingBounce 1.2s ease infinite; }
    .gm-typing-dots span:nth-child(2) { animation-delay: 0.2s; }
    .gm-typing-dots span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes typingBounce { 0%,80%,100%{ transform: scale(0.8); opacity: 0.5; } 40%{ transform: scale(1.1); opacity: 1; } }
    .gemini-input-area { padding: 12px 16px; border-top: 1px solid rgba(255,255,255,0.07); flex-shrink: 0; }
    .gemini-input-wrapper { display: flex; gap: 8px; align-items: center; }
    .gemini-input { flex: 1; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 9px 14px; color: var(--text-primary); font-size: 0.83rem; outline: none; font-family: inherit; transition: border-color 0.2s; }
    .gemini-input:focus { border-color: rgba(99,102,241,0.4); }
    .gemini-input::placeholder { color: var(--text-muted); }
  `;
  document.head.appendChild(style);

  /* ── INIT ────────────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    initAPIKey();
    initVoice();
  });

  // Export for other scripts
  window.GeminiChat = { send: sendMessage };

})();
