// ===== LearnSphere Main JS =====

const state = {
  currentTopic: null,
  currentStyle: 'conceptual',
  currentLevel: 'beginner',
  chatHistory: [],
  quizData: null,
  quizIndex: 0,
  quizScore: 0,
  speech: null
};

// ===== DOM REFS =====
const sidebar = document.getElementById('sidebar');
const menuBtn = document.getElementById('menuBtn');
const sidebarClose = document.getElementById('sidebarClose');
const heroSection = document.getElementById('heroSection');
const learningPanel = document.getElementById('learningPanel');
const navTopic = document.getElementById('navTopic');
const stylePills = document.getElementById('stylePills');
const levelSlider = document.getElementById('levelSlider');
const topicsList = document.getElementById('topicsList');
const topicsCount = document.getElementById('topicsCount');
const quizCount = document.getElementById('quizCount');

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  drawNeuralNet();
  loadProfile();
  setupEventListeners();
});

function setupEventListeners() {
  // Sidebar toggle
  menuBtn.addEventListener('click', () => {
    sidebar.classList.toggle('hidden');
    sidebar.classList.toggle('open');
    document.querySelector('.main').classList.toggle('full');
  });
  sidebarClose.addEventListener('click', () => {
    sidebar.classList.add('hidden');
    sidebar.classList.remove('open');
    document.querySelector('.main').classList.remove('full');
  });

  // CTA button
  document.getElementById('ctaBtn').addEventListener('click', () => {
    const firstTopic = document.querySelector('.topic-item');
    if (firstTopic) firstTopic.click();
  });

  // Topic selection
  topicsList.addEventListener('click', (e) => {
    if (e.target.classList.contains('topic-item')) {
      selectTopic(e.target.dataset.topic);
      document.querySelectorAll('.topic-item').forEach(t => t.classList.remove('active'));
      e.target.classList.add('active');
    }
  });

  // Style pills
  stylePills.addEventListener('click', (e) => {
    if (e.target.classList.contains('pill')) {
      stylePills.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      e.target.classList.add('active');
      state.currentStyle = e.target.dataset.style;
    }
  });

  // Level slider
  levelSlider.addEventListener('input', () => {
    const levels = ['beginner', 'intermediate', 'advanced'];
    state.currentLevel = levels[levelSlider.value];
    document.getElementById('profileBadge').textContent =
      state.currentLevel.charAt(0).toUpperCase() + state.currentLevel.slice(1);
  });

  // Tabs
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
    });
  });

  // Generate buttons
  document.getElementById('genCodeBtn').addEventListener('click', generateCode);
  document.getElementById('genVisualBtn').addEventListener('click', generateVisual);
  document.getElementById('genAudioBtn').addEventListener('click', generateAudio);
  document.getElementById('genQuizBtn').addEventListener('click', generateQuiz);

  // Code copy
  document.getElementById('copyCodeBtn').addEventListener('click', () => {
    const code = document.getElementById('codeBlock').textContent;
    navigator.clipboard.writeText(code).then(() => {
      document.getElementById('copyCodeBtn').textContent = '✅ Copied!';
      setTimeout(() => document.getElementById('copyCodeBtn').textContent = '📋 Copy', 2000);
    });
  });

  // Audio
  document.getElementById('playBtn').addEventListener('click', playAudio);
  document.getElementById('stopBtn').addEventListener('click', stopAudio);

  // Quiz next
  document.getElementById('nextBtn').addEventListener('click', nextQuestion);
  document.getElementById('retryQuizBtn').addEventListener('click', () => {
    state.quizIndex = 0; state.quizScore = 0;
    document.getElementById('quizResults').style.display = 'none';
    document.getElementById('questionCard').style.display = 'block';
    showQuestion();
  });

  // Chat
  document.getElementById('sendBtn').addEventListener('click', sendChat);
  document.getElementById('chatInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendChat();
  });

  // Profile
  document.getElementById('profileBtn').addEventListener('click', () => {
    document.getElementById('profileModal').style.display = 'flex';
  });
  document.getElementById('modalClose').addEventListener('click', () => {
    document.getElementById('profileModal').style.display = 'none';
  });
  document.getElementById('saveProfileBtn').addEventListener('click', saveProfile);

  // Next topic chips (delegated)
  document.getElementById('nextChips').addEventListener('click', (e) => {
    if (e.target.classList.contains('next-chip')) {
      const topic = e.target.dataset.topic;
      selectTopic(topic);
      document.querySelectorAll('.topic-item').forEach(t => {
        t.classList.toggle('active', t.dataset.topic === topic);
      });
    }
  });
}

// ===== TOPIC SELECTION =====
function selectTopic(topic) {
  state.currentTopic = topic;
  navTopic.textContent = topic;
  heroSection.style.display = 'none';
  learningPanel.style.display = 'block';

  // Reset to explain tab
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  document.querySelector('[data-tab="explain"]').classList.add('active');
  document.getElementById('tab-explain').classList.add('active');

  // Reset code/visual/audio/quiz bodies
  ['codeBody', 'visualBody', 'audioBody', 'quizBody'].forEach(id => {
    document.getElementById(id).style.display = 'none';
  });

  // Reset chat
  state.chatHistory = [];
  const chatMessages = document.getElementById('chatMessages');
  chatMessages.innerHTML = `
    <div class="chat-msg assistant">
      <div class="msg-avatar">⬡</div>
      <div class="msg-bubble">Hi! I'm your LearnSphere AI tutor. Ask me anything about <strong>${topic}</strong>!</div>
    </div>`;

  fetchExplanation();
  updateProgress();
}

// ===== EXPLAIN =====
async function fetchExplanation() {
  const loading = document.getElementById('explainLoading');
  const body = document.getElementById('explainBody');
  loading.style.display = 'flex';
  body.style.display = 'none';

  try {
    const res = await fetch('/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: state.currentTopic, style: state.currentStyle, level: state.currentLevel })
    });
    const data = await res.json();

    if (data.success) {
      const d = data.data;
      document.getElementById('explainTitle').textContent = d.title || state.currentTopic;
      document.getElementById('explainMeta').textContent = `${state.currentLevel} • ${state.currentStyle} style`;
      document.getElementById('explainSummary').textContent = d.summary || '';

      const textEl = document.getElementById('explainText');
      textEl.innerHTML = (d.explanation || '').split('\n').filter(p => p.trim()).map(p => `<p>${p}</p>`).join('');

      document.getElementById('analogyText').textContent = d.analogy || '';

      const conceptsEl = document.getElementById('conceptsList');
      conceptsEl.innerHTML = (d.key_concepts || []).map(c => `<div style="margin-bottom:6px;color:var(--primary-light)">▸ ${c}</div>`).join('');

      const ascii = d.ascii_diagram;
      if (ascii && ascii.trim()) {
        document.getElementById('asciiDiagram').style.display = 'block';
        document.getElementById('asciiContent').textContent = ascii;
      } else {
        document.getElementById('asciiDiagram').style.display = 'none';
      }

      renderList('useCasesList', d.use_cases || []);
      renderList('mistakesList', d.common_mistakes || []);

      const chips = document.getElementById('nextChips');
      chips.innerHTML = (d.next_topics || []).map(t =>
        `<button class="next-chip" data-topic="${t}">${t} →</button>`).join('');

      loading.style.display = 'none';
      body.style.display = 'block';
    } else {
      showExplainError(data.error);
    }
  } catch (err) {
    showExplainError(err.message);
  }
}

function showExplainError(msg) {
  document.getElementById('explainLoading').style.display = 'none';
  document.getElementById('explainBody').style.display = 'block';
  document.getElementById('explainSummary').textContent = '⚠️ Error: ' + msg + '. Please check your GEMINI_API_KEY.';
}

// ===== CODE =====
async function generateCode() {
  if (!state.currentTopic) return alert('Please select a topic first.');
  const loading = document.getElementById('codeLoading');
  const body = document.getElementById('codeBody');
  const task = document.getElementById('codeTask').value;
  loading.style.display = 'flex'; body.style.display = 'none';

  try {
    const res = await fetch('/generate_code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: state.currentTopic, level: state.currentLevel, task })
    });
    const data = await res.json();
    if (data.success) {
      const d = data.data;
      document.getElementById('codeTitle').textContent = d.title || 'Generated Code';
      document.getElementById('codeDescription').textContent = d.description || '';
      const codeEl = document.getElementById('codeBlock');
      codeEl.textContent = d.code || '';
      hljs.highlightElement(codeEl);
      document.getElementById('codeExplanation').innerHTML = (d.explanation || '').split('\n').filter(Boolean).map(p => `<p style="margin-bottom:8px">${p}</p>`).join('');
      const libsEl = document.getElementById('librariesList');
      libsEl.innerHTML = (d.libraries || []).map(l => `<span class="lib-tag">${l}</span>`).join('');
      renderList('exercisesList', d.exercises || []);
      loading.style.display = 'none'; body.style.display = 'block';
    }
  } catch (err) { loading.style.display = 'none'; }
}

// ===== VISUAL =====
async function generateVisual() {
  if (!state.currentTopic) return alert('Please select a topic first.');
  const loading = document.getElementById('visualLoading');
  const body = document.getElementById('visualBody');
  loading.style.display = 'flex'; body.style.display = 'none';

  try {
    const res = await fetch('/generate_visual', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: state.currentTopic })
    });
    const data = await res.json();
    if (data.success) {
      const d = data.data;
      document.getElementById('visualTitle').textContent = d.title || '';
      document.getElementById('svgContainer').innerHTML = d.svg || '<p style="color:var(--text2)">No visualization available.</p>';
      document.getElementById('visualDescription').textContent = d.description || '';
      const annEl = document.getElementById('annotationsList');
      annEl.innerHTML = (d.annotations || []).map(a => `<div class="annotation-chip">${a}</div>`).join('');
      loading.style.display = 'none'; body.style.display = 'block';
    }
  } catch (err) { loading.style.display = 'none'; }
}

// ===== AUDIO =====
async function generateAudio() {
  if (!state.currentTopic) return alert('Please select a topic first.');
  const loading = document.getElementById('audioLoading');
  const body = document.getElementById('audioBody');
  loading.style.display = 'flex'; body.style.display = 'none';

  try {
    const res = await fetch('/audio_script', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: state.currentTopic, level: state.currentLevel })
    });
    const data = await res.json();
    if (data.success) {
      const d = data.data;
      document.getElementById('audioTitle').textContent = d.title || state.currentTopic;
      document.getElementById('audioDuration').textContent = '⏱ ' + (d.duration || '~5 minutes');
      document.getElementById('scriptText').textContent = d.script || '';
      renderList('takeawaysList', d.key_takeaways || []);
      renderList('pauseList', d.pause_points || []);
      state.audioScript = d.script || '';
      loading.style.display = 'none'; body.style.display = 'block';
    }
  } catch (err) { loading.style.display = 'none'; }
}

function playAudio() {
  if (!state.audioScript) return;
  stopAudio();
  const utterance = new SpeechSynthesisUtterance(state.audioScript);
  utterance.rate = 0.9; utterance.pitch = 1;
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(v => v.name.includes('Google') || v.name.includes('Natural'));
  if (preferred) utterance.voice = preferred;
  state.speech = utterance;
  document.getElementById('audioProgress').style.display = 'block';
  utterance.onend = () => {
    document.getElementById('audioProgress').style.display = 'none';
    document.getElementById('progressFill').style.animation = 'none';
  };
  window.speechSynthesis.speak(utterance);
}

function stopAudio() {
  window.speechSynthesis.cancel();
  document.getElementById('audioProgress').style.display = 'none';
}

// ===== QUIZ =====
async function generateQuiz() {
  if (!state.currentTopic) return alert('Please select a topic first.');
  const loading = document.getElementById('quizLoading');
  const body = document.getElementById('quizBody');
  loading.style.display = 'flex'; body.style.display = 'none';

  try {
    const res = await fetch('/generate_quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: state.currentTopic, level: state.currentLevel })
    });
    const data = await res.json();
    if (data.success) {
      state.quizData = data.data;
      state.quizIndex = 0; state.quizScore = 0;
      document.getElementById('quizResults').style.display = 'none';
      document.getElementById('questionCard').style.display = 'block';
      loading.style.display = 'none'; body.style.display = 'block';
      showQuestion();
    }
  } catch (err) { loading.style.display = 'none'; }
}

function showQuestion() {
  const q = state.quizData.questions[state.quizIndex];
  const total = state.quizData.questions.length;
  document.getElementById('questionCounter').textContent = `Question ${state.quizIndex + 1} / ${total}`;
  document.getElementById('quizProgressFill').style.width = `${((state.quizIndex) / total) * 100}%`;
  document.getElementById('questionText').textContent = q.question;
  document.getElementById('feedbackBox').style.display = 'none';
  document.getElementById('nextBtn').style.display = 'none';

  const optionsEl = document.getElementById('optionsGrid');
  optionsEl.innerHTML = q.options.map((opt, i) =>
    `<button class="option-btn" onclick="selectOption(${i})">${opt}</button>`
  ).join('');
}

function selectOption(idx) {
  const q = state.quizData.questions[state.quizIndex];
  const buttons = document.querySelectorAll('.option-btn');
  buttons.forEach(b => b.disabled = true);

  const isCorrect = idx === q.correct;
  if (isCorrect) { state.quizScore++; buttons[idx].classList.add('correct'); }
  else {
    buttons[idx].classList.add('wrong');
    if (q.correct < buttons.length) buttons[q.correct].classList.add('correct');
  }

  const fb = document.getElementById('feedbackBox');
  fb.className = `feedback-box ${isCorrect ? 'correct' : 'wrong'}`;
  fb.textContent = (isCorrect ? '✅ Correct! ' : '❌ Incorrect. ') + q.explanation;
  fb.style.display = 'block';
  document.getElementById('nextBtn').style.display = 'block';
}

function nextQuestion() {
  state.quizIndex++;
  if (state.quizIndex >= state.quizData.questions.length) {
    showQuizResults();
  } else {
    showQuestion();
  }
}

function showQuizResults() {
  const total = state.quizData.questions.length;
  const pct = Math.round((state.quizScore / total) * 100);
  document.getElementById('questionCard').style.display = 'none';
  document.getElementById('quizProgressFill').style.width = '100%';
  const results = document.getElementById('quizResults');
  results.style.display = 'block';
  document.getElementById('scoreCircle').textContent = `${pct}%`;
  const msg = pct >= 80 ? '🎉 Excellent work!' : pct >= 60 ? '👍 Good job!' : '📚 Keep studying!';
  document.getElementById('scoreMessage').textContent = `${msg} You scored ${state.quizScore}/${total}.`;

  // Save score
  fetch('/save_quiz_score', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic: state.currentTopic, score: pct })
  });
  updateProgress();
}

// ===== CHAT =====
async function sendChat() {
  const input = document.getElementById('chatInput');
  const message = input.value.trim();
  if (!message) return;
  input.value = '';

  appendChat('user', message);
  state.chatHistory.push({ role: 'user', content: message });

  try {
    const res = await fetch('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history: state.chatHistory, topic: state.currentTopic })
    });
    const data = await res.json();
    if (data.success) {
      appendChat('assistant', data.response);
      state.chatHistory.push({ role: 'assistant', content: data.response });
    }
  } catch (err) {
    appendChat('assistant', 'Sorry, I encountered an error. Please try again.');
  }
}

function appendChat(role, text) {
  const msgs = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = `chat-msg ${role}`;
  div.innerHTML = `
    <div class="msg-avatar">${role === 'assistant' ? '⬡' : '👤'}</div>
    <div class="msg-bubble">${text.replace(/\n/g, '<br>')}</div>`;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

// ===== PROFILE =====
async function loadProfile() {
  try {
    const res = await fetch('/profile');
    const profile = await res.json();
    if (profile.name) {
      document.getElementById('profileName').textContent = profile.name;
      document.getElementById('profileAvatar').textContent = profile.name[0].toUpperCase();
    }
    if (profile.level) {
      document.getElementById('profileBadge').textContent =
        profile.level.charAt(0).toUpperCase() + profile.level.slice(1);
      state.currentLevel = profile.level;
      const levels = ['beginner', 'intermediate', 'advanced'];
      levelSlider.value = levels.indexOf(profile.level);
    }
    if (profile.style) {
      state.currentStyle = profile.style;
      stylePills.querySelectorAll('.pill').forEach(p => {
        p.classList.toggle('active', p.dataset.style === profile.style);
      });
    }
    updateProgress(profile);
  } catch (e) {}
}

async function saveProfile() {
  const name = document.getElementById('nameInput').value.trim() || 'Learner';
  const style = document.getElementById('styleSelect').value;
  const level = document.getElementById('levelSelect').value;
  try {
    await fetch('/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, style, level })
    });
    document.getElementById('profileName').textContent = name;
    document.getElementById('profileAvatar').textContent = name[0].toUpperCase();
    document.getElementById('profileBadge').textContent = level.charAt(0).toUpperCase() + level.slice(1);
    state.currentStyle = style; state.currentLevel = level;
    stylePills.querySelectorAll('.pill').forEach(p => {
      p.classList.toggle('active', p.dataset.style === style);
    });
    const levels = ['beginner', 'intermediate', 'advanced'];
    levelSlider.value = levels.indexOf(level);
    document.getElementById('profileModal').style.display = 'none';
  } catch (e) {}
}

// ===== UTILITIES =====
function renderList(id, items) {
  const el = document.getElementById(id);
  el.innerHTML = items.map(item => `<li>${item}</li>`).join('');
}

function updateProgress(profile) {
  if (!profile) {
    fetch('/profile').then(r => r.json()).then(p => {
      topicsCount.textContent = (p.topics_viewed || []).length;
      quizCount.textContent = Object.keys(p.quiz_scores || {}).length;
    });
  } else {
    topicsCount.textContent = (profile.topics_viewed || []).length;
    quizCount.textContent = Object.keys(profile.quiz_scores || {}).length;
  }
}

// ===== NEURAL NET SVG =====
function drawNeuralNet() {
  const container = document.getElementById('neuralNet');
  if (!container) return;

  const layers = [3, 5, 5, 3];
  const W = 380, H = 380;
  const layerX = [60, 155, 250, 340];

  let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="ng1" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#6366f1" stop-opacity="0.8"/>
        <stop offset="100%" stop-color="#6366f1" stop-opacity="0.1"/>
      </radialGradient>
      <filter id="glow"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>`;

  // Calculate node positions
  const positions = layers.map((count, li) => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({ x: layerX[li], y: (H / (count + 1)) * (i + 1) });
    }
    return arr;
  });

  // Draw connections
  for (let l = 0; l < layers.length - 1; l++) {
    positions[l].forEach(from => {
      positions[l + 1].forEach(to => {
        const opacity = Math.random() * 0.3 + 0.1;
        svg += `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}"
          stroke="url(#ng1)" stroke-width="1" opacity="${opacity}">
          <animate attributeName="opacity" values="${opacity};${opacity * 3};${opacity}"
            dur="${2 + Math.random() * 3}s" repeatCount="indefinite"/>
        </line>`;
      });
    });
  }

  // Draw nodes
  const colors = ['#6366f1', '#22d3ee', '#10b981', '#f59e0b'];
  positions.forEach((layer, li) => {
    layer.forEach(node => {
      const c = colors[li];
      svg += `<circle cx="${node.x}" cy="${node.y}" r="10" fill="${c}" fill-opacity="0.15"
        stroke="${c}" stroke-width="1.5" filter="url(#glow)">
        <animate attributeName="r" values="8;12;8" dur="${2 + Math.random() * 2}s" repeatCount="indefinite"/>
        <animate attributeName="fill-opacity" values="0.1;0.4;0.1" dur="${2 + Math.random() * 2}s" repeatCount="indefinite"/>
      </circle>`;
    });
  });

  // Labels
  ['Input', 'Hidden', 'Hidden', 'Output'].forEach((label, i) => {
    svg += `<text x="${layerX[i]}" y="${H - 10}" text-anchor="middle"
      font-family="Space Mono" font-size="9" fill="rgba(139,148,158,0.6)">${label}</text>`;
  });

  svg += '</svg>';
  container.innerHTML = svg;
}
