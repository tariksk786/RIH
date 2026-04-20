/* ============================================================
   BrainyBot — AI Terminal (Floating + Sidebar)
   Smart offline knowledge base + Gemini API integration
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'eduai_user';
  const GEMINI_KEY_STORAGE = 'bb_gemini_key';

  /* ── KNOWLEDGE BASE ─────────────────────────────────────── */
  const KB = {
    // Patterns → [title, explanation, code?]
    'pointer': ['Pointers in C', 'A pointer stores the memory address of another variable. Use `*` to declare and dereference, `&` to get an address.',
      `int x = 10;\nint *ptr = &x;   // ptr stores address of x\nprintf("%d", *ptr); // prints 10 (dereference)\nprintf("%p", ptr);  // prints memory address`],

    'array': ['Arrays', 'An array stores multiple values of the same type in contiguous memory.',
      `int arr[5] = {10, 20, 30, 40, 50};\nprintf("%d", arr[2]);  // 30\nfor(int i=0; i<5; i++) printf("%d ", arr[i]);`],

    'recursion': ['Recursion', 'A function calling itself. Always needs a base case to stop.',
      `int factorial(int n) {\n  if (n <= 1) return 1;   // base case\n  return n * factorial(n-1); // recursive call\n}\n// factorial(5) = 120`],

    'loop': ['Loops', 'Loops repeat a block of code. C has for, while, and do-while.',
      `// FOR loop\nfor (int i = 0; i < 5; i++) printf("%d ", i);\n\n// WHILE loop\nint n = 3;\nwhile (n > 0) { printf("%d ", n); n--; }\n\n// DO-WHILE (runs at least once)\ndo { printf("runs!"); } while(0);`],

    'struct': ['Structs (C)', 'A struct groups related variables of different types.',
      `struct Student {\n  char name[50];\n  int roll;\n  float gpa;\n};\nstruct Student s = {"Kajal", 42, 9.2};\nprintf("%s GPA: %.1f", s.name, s.gpa);`],

    'oop': ['OOP Principles', 'OOP has 4 pillars: Encapsulation, Inheritance, Polymorphism, Abstraction.',
      `// Encapsulation — hide data\nclass Account { private: double bal; public: void deposit(double a){bal+=a;} };\n\n// Inheritance\nclass Animal { public: void eat(){} };\nclass Dog : public Animal { public: void bark(){} };\n\n// Polymorphism\nvirtual void sound(); // overridden in subclass`],

    'inheritance': ['Inheritance (OOP)', 'Child class inherits properties/methods from parent class.',
      `class Vehicle { public:\n  string brand;\n  void honk() { cout << "Beep!"; }\n};\nclass Car : public Vehicle {\n  int doors;\n};\nCar c; c.brand = "Honda"; c.honk();`],

    'sort': ['Sorting Algorithms', 'Key sorting algorithms and their complexities.',
      `// Bubble Sort — O(n²)\n// Selection Sort — O(n²)\n// Insertion Sort — O(n²) best O(n)\n// Merge Sort — O(n log n) always\n// Quick Sort — O(n log n) avg, O(n²) worst\n\n// Merge Sort in C (recursive divide-and-conquer)`],

    'binary search': ['Binary Search', 'O(log n) search on sorted arrays. Halves search space each step.',
      `int binarySearch(int arr[], int n, int target) {\n  int lo = 0, hi = n - 1;\n  while (lo <= hi) {\n    int mid = (lo + hi) / 2;\n    if (arr[mid] == target) return mid;\n    if (arr[mid] < target)  lo = mid + 1;\n    else                    hi = mid - 1;\n  }\n  return -1; // not found\n}`],

    'linked list': ['Linked List', 'A dynamic data structure where each node points to the next.',
      `struct Node {\n  int data;\n  struct Node* next;\n};\n// Inserting at head:\nstruct Node* newNode = malloc(sizeof(struct Node));\nnewNode->data = 42;\nnewNode->next = head;\nhead = newNode;`],

    'stack': ['Stack (LIFO)', 'Last In, First Out. push/pop operations.',
      `// Using array as stack\nint stack[100], top = -1;\nvoid push(int x) { stack[++top] = x; }\nint pop() { return stack[top--]; }\nint peek() { return stack[top]; }`],

    'queue': ['Queue (FIFO)', 'First In, First Out. enqueue/dequeue operations.',
      `// Using array as queue\nint q[100], front = 0, rear = 0;\nvoid enqueue(int x) { q[rear++] = x; }\nint dequeue() { return q[front++]; }`],

    'tree': ['Binary Tree', 'A tree where each node has at most 2 children.',
      `struct Node {\n  int data;\n  struct Node *left, *right;\n};\n\n// Inorder traversal (Left → Root → Right)\nvoid inorder(struct Node* root) {\n  if (!root) return;\n  inorder(root->left);\n  printf("%d ", root->data);\n  inorder(root->right);\n}`],

    'sql': ['SQL Basics', 'Structured Query Language for relational databases.',
      `-- Create table\nCREATE TABLE Students (id INT PRIMARY KEY, name VARCHAR(50), marks FLOAT);\n\n-- CRUD\nINSERT INTO Students VALUES (1, 'Kajal', 92.5);\nSELECT * FROM Students WHERE marks > 80 ORDER BY marks DESC;\nUPDATE Students SET marks = 95 WHERE id = 1;\nDELETE FROM Students WHERE id = 1;`],

    'deadlock': ['Deadlock (OS)', 'Two or more processes permanently blocked, each waiting for a resource held by another.',
      `// Conditions for deadlock:\n// 1. Mutual Exclusion\n// 2. Hold and Wait\n// 3. No Preemption\n// 4. Circular Wait\n\n// Prevention: Break any one condition\n// Detection: Resource Allocation Graph`],

    'python list': ['Python Lists', 'Dynamic arrays in Python with many built-in methods.',
      `my_list = [1, 2, 3, 4, 5]\nmy_list.append(6)        # add to end\nmy_list.insert(0, 0)     # insert at index\nmy_list.remove(3)        # remove by value\nprint(my_list[1:4])      # slicing\n# List comprehension:\nsquares = [x**2 for x in range(10)]`],

    'javascript': ['JavaScript Basics', 'JS is the language of the web — dynamic, event-driven.',
      `// Variables\nlet name = "Kajal"; const PI = 3.14;\n\n// Arrow function\nconst greet = (name) => \`Hello, \${name}!\`;\n\n// Array methods\nconst nums = [1,2,3,4,5];\nconst evens = nums.filter(n => n % 2 === 0); // [2,4]\nconst doubled = nums.map(n => n * 2);         // [2,4,6,8,10]`],

    'complexity': ['Big-O Notation', 'Measures how algorithm performance scales with input size.',
      `O(1)       — Constant   — Array index, Hash lookup\nO(log n)   — Logarithmic — Binary Search\nO(n)       — Linear      — Linear Search\nO(n log n) — Loglinear   — Merge Sort, Quick Sort (avg)\nO(n²)      — Quadratic   — Bubble/Selection Sort\nO(2^n)     — Exponential — Fibonacci (naive)\nO(n!)      — Factorial   — All permutations`],

    'hello': ['👋 Hello!', "I'm BrainyBot, your adaptive AI tutor. Ask me anything about C, C++, Java, Python, JavaScript, DSA, OOP, DBMS, OS, or SQL!", null],
  };

  /* ── FIND ANSWER IN KB ──────────────────────────────────── */
  function findKBAnswer(query) {
    const q = query.toLowerCase();
    for (const [key, val] of Object.entries(KB)) {
      if (q.includes(key)) return val;
    }
    return null;
  }

  /* ── GENERIC TOPIC FALLBACK ─────────────────────────────── */
  function genericAnswer(query) {
    return [
      '🤖 BrainyBot (Offline Mode)',
      `I'd love to help with "${query}"! For live AI responses using Gemini, please enter your API key in the Gemini sidebar on the Dashboard. Meanwhile, try asking about: pointers, recursion, OOP, sorting, linked lists, SQL, deadlock, binary search, or Python lists!`,
      null
    ];
  }

  /* ── RENDER RESPONSE ────────────────────────────────────── */
  function renderAIResponse(output, answer) {
    const [title, explanation, code] = answer;
    const block = document.createElement('div');
    block.className = 'ai-response-block';
    block.innerHTML = `
      <div class="ai-label">🤖 BrainyBot — ${title}</div>
      <div class="ai-explanation">${explanation.replace(/\n/g, '<br>')}</div>
      ${code ? `<div class="code-block-terminal">
        <pre>${escHtml(code)}</pre>
      </div>` : ''}
      <div class="ai-actions">
        ${code ? `<button class="ai-action-btn copy-btn" onclick="copyCode(this)">📋 Copy Code</button>` : ''}
        <button class="ai-action-btn" onclick="this.closest('.ai-response-block').nextElementSibling?.scrollIntoView({behavior:'smooth'})">💡 More</button>
      </div>
    `;
    output.appendChild(block);
    output.scrollTop = output.scrollHeight;
  }

  window.copyCode = function (btn) {
    const code = btn.closest('.ai-response-block').querySelector('pre')?.textContent;
    if (!code) return;
    navigator.clipboard.writeText(code).then(() => {
      btn.textContent = '✅ Copied!';
      setTimeout(() => { btn.innerHTML = '📋 Copy Code'; }, 2000);
    });
  };

  function escHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function addLine(output, text, cls = 't-response') {
    const div = document.createElement('div');
    div.className = `t-line ${cls}`;
    div.innerHTML = text;
    output.appendChild(div);
    output.scrollTop = output.scrollHeight;
  }

  /* ── FLOATING TERMINAL ──────────────────────────────────── */
  function initFloatingTerminal() {
    const openBtn   = document.getElementById('open-terminal-btn');
    const overlay   = document.getElementById('terminal-overlay');
    if (!openBtn || !overlay) return;

    const output    = overlay.querySelector('.terminal-output');
    const inputEl   = overlay.querySelector('.terminal-input');
    const sendBtn   = overlay.querySelector('.terminal-send-btn');
    const clearBtn  = overlay.querySelector('.clear-btn');
    const chips     = overlay.querySelectorAll('.suggestion-chip');

    // Startup boot message
    function boot() {
      output.innerHTML = '';
      addLine(output, '╔══════════════════════════════════════╗', 't-system');
      addLine(output, '║  🧠  BrainyBot AI Terminal v2.0        ║', 't-system');
      addLine(output, '║  Adaptive Programming Tutor — Online   ║', 't-system');
      addLine(output, '╚══════════════════════════════════════╝', 't-system');
      addLine(output, '', 't-empty');
      addLine(output, 'Ask anything: pointers, sorting, OOP, SQL...', 't-info');
      addLine(output, 'Type a question or pick a chip below ⬇', 't-system');
      addLine(output, '', 't-empty');
    }

    // Toggle open/close
    let isOpen = false;
    openBtn.addEventListener('click', () => {
      isOpen = !isOpen;
      overlay.style.display = isOpen ? 'flex' : 'none';
      overlay.style.flexDirection = 'column';
      openBtn.textContent = isOpen ? '✕' : '🤖';
      if (isOpen && !output.children.length) boot();
    });

    // Close button inside terminal
    const closeBtn = overlay.querySelector('.terminal-btn:last-child');
    if (closeBtn) closeBtn.addEventListener('click', () => {
      isOpen = false;
      overlay.style.display = 'none';
      openBtn.textContent = '🤖';
    });

    if (clearBtn) clearBtn.addEventListener('click', () => {
      output.innerHTML = '';
      boot();
    });

    // Send query
    async function sendQuery(q) {
      if (!q.trim()) return;
      if (inputEl) inputEl.value = '';

      addLine(output, `> ${q}`, 't-prompt');
      addLine(output, '⏳ BrainyBot is thinking...', 't-thinking');

      setTimeout(() => {
        // Remove thinking
        const thinking = output.querySelector('.t-thinking');
        if (thinking) thinking.remove();

        const answer = findKBAnswer(q) || genericAnswer(q);
        renderAIResponse(output, answer);

        // XP for asking
        if (typeof XP !== 'undefined') XP.add(5, 'Asked a question!');
      }, 600);
    }

    if (sendBtn) sendBtn.addEventListener('click', () => sendQuery(inputEl.value));
    if (inputEl) {
      inputEl.addEventListener('keydown', e => {
        if (e.key === 'Enter') sendQuery(inputEl.value);
      });
    }

    chips.forEach(chip => {
      chip.addEventListener('click', () => sendQuery(chip.textContent));
    });

    // Store global reference
    window.aiTerminal = { input: inputEl, send: sendQuery };
  }

  /* ── MAIN INIT ───────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', initFloatingTerminal);

  // Export for external use
  window.AITerminal = {
    query: (q) => {
      const send = window.aiTerminal?.send;
      if (send) send(q);
    }
  };

})();
