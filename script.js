const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reduced ? 0 : ms));
const root = document.documentElement;
const EMAIL = 'vardhanharsh806@gmail.com';
const NOW = 'Learning the ins and outs of Meta ads.';

/* ---------- Latent field: skills as points in an embedding space ---------- */

const CLUSTERS = [
  { x: 0.14, y: 0.86, terms: ['LangGraph', 'RAG', 'Claude API', 'OpenAI API', 'Prompt engineering', 'Agent harnesses', 'Tool use', 'Reflection', 'Serper.dev', 'Hugging Face', 'Zephyr-7B'] },
  { x: 0.50, y: 0.90, terms: ['CNN', 'TensorRT', 'Ensemble', '38 classes', 'TensorFlow', 'Keras', 'scikit-learn', 'Flask', 'Streamlit'] },
  { x: 0.88, y: 0.80, terms: ['Scoring engine', 'XGBoost', 'LightGBM', 'Calibration', 'Signals'] },
  { x: 0.90, y: 0.14, terms: ['Enterprise', 'Onboarding', 'SOPs', 'Support', 'Debugging', 'DNS', 'SPF', 'DMARC'] },
  { x: 0.62, y: 0.06, terms: ['Springer', 'ICICC-2026', 'Health ML', 'Cosmology'] },
  { x: 0.38, y: 0.05, terms: ['Next.js', 'React', 'Tailwind CSS', 'Hono', 'Vercel', 'Trigger.dev', 'pgvector', 'Briefings', 'Reddit'] },
  { x: 0.67, y: 0.56, terms: ['TypeScript', 'Python', 'Node.js', 'JavaScript', 'SQL', 'C++', 'Postgres', 'Drizzle', 'Zod', 'Playwright', 'three.js', 'Web Audio', 'Chrome extension'] },
];

function seeded(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const fields = [];

// Fields on the hero and contact panels take their colours from that panel's theme scope
const panelColors = (canvas) => () => {
  const style = getComputedStyle(canvas.parentElement);
  return { dot: style.getPropertyValue('--hero-dot').trim(), lit: style.getPropertyValue('--hero-lit').trim() };
};

// A calm dot grid. Dots near the cursor swell and take the accent colour, and when the
// agent searches, a ring pulses out from the question across the grid.
function createField(canvas, { origin = null, colors = panelColors(canvas), constellation = false } = {}) {
  const ctx = canvas.getContext('2d');
  const GAP = constellation ? 34 : 28;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let palette = colors();
  let pointer = null;
  let pulses = [];
  let frame = 0;
  let visible = true;

  function resize() {
    const box = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now());
  }

  function draw(now) {
    ctx.clearRect(0, 0, width, height);
    pulses = pulses.filter((p) => now - p.start < p.life);
    const offset = GAP / 2;
    for (let y = offset; y < height; y += GAP) {
      for (let x = offset; x < width; x += GAP) {
        let lift = 0;
        let dx = 0;
        let dy = 0;
        if (pointer) {
          const px = x - pointer.x;
          const py = y - pointer.y;
          const d = Math.hypot(px, py);
          if (d < 150) {
            const k = 1 - d / 150;
            lift = Math.max(lift, k);
            dx = (px / (d || 1)) * k * 6;
            dy = (py / (d || 1)) * k * 6;
          }
        }
        for (const p of pulses) {
          const radius = ((now - p.start) / p.life) * p.reach;
          const band = Math.abs(Math.hypot(x - p.x, y - p.y) - radius);
          if (band < 40) lift = Math.max(lift, (1 - band / 40) * (1 - (now - p.start) / p.life));
        }
        const r = 1 + lift * 2.4;
        ctx.fillStyle = lift > 0.05 ? `rgba(${palette.lit}, ${0.25 + lift * 0.75})` : `rgba(${palette.dot}, ${constellation ? 0.1 : 0.14})`;
        ctx.beginPath();
        ctx.arc(x + dx, y + dy, r, 0, 6.283);
        ctx.fill();
      }
    }
    if (!reduced && visible && (pointer || pulses.length)) frame = requestAnimationFrame(draw);
    else frame = 0;
  }

  const kick = () => { if (!frame && !reduced) frame = requestAnimationFrame(draw); };

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) kick();
  }).observe(canvas);

  if (!reduced) {
    const host = constellation ? window : canvas.parentElement;
    host.addEventListener('pointermove', (event) => {
      // A finger is not a cursor: on touch it would stay put and keep the grid redrawing while you scroll
      if (event.pointerType === 'touch') return;
      const box = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
      kick();
    });
    (constellation ? document : canvas.parentElement).addEventListener('pointerleave', () => { pointer = null; kick(); });
  }

  const field = {
    focus(labels) {
      if (!labels?.length || reduced) return;
      const at = origin ? origin() : { x: width / 2, y: height / 2 };
      pulses.push({ x: at.x, y: at.y, start: performance.now(), life: 1600, reach: Math.hypot(width, height) * 0.9 });
      kick();
    },
    clear() {},
    refreshColors() {
      palette = colors();
      draw(performance.now());
    },
  };
  fields.push(field);
  return field;
}

/* ---------- Shared helpers ---------- */

const toastEl = document.querySelector('.toast');
let toastTimer = 0;
function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}

async function copyEmail() {
  const status = document.querySelector('.copy-status');
  try {
    await navigator.clipboard.writeText(EMAIL);
    status.textContent = 'Copied to your clipboard.';
    toast('Email address copied.');
  } catch {
    status.textContent = "Couldn't copy automatically. Select the address and copy it.";
  }
}

function jumpTo(id) {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  target.classList.remove('flash');
  void target.offsetWidth;
  target.classList.add('flash');
}

function isEditable(element) {
  return element?.matches?.('input, textarea, select, [contenteditable="true"]');
}

/* ---------- Theme: purple page with white type, or flipped to white with purple type ---------- */

const themeSwitch = document.querySelector('.theme-switch');
const isWhite = () => root.dataset.theme === 'white';
const cssColor = (name) => getComputedStyle(root).getPropertyValue(name).trim();

const deskField = createField(document.querySelector('.desk-field'), {
  dotsPerCluster: 16,
  labelAlpha: 0.3,
  constellation: true,
  colors: () => ({ dot: cssColor('--field-dot'), lit: cssColor('--field-lit') }),
});

function syncTheme() {
  themeSwitch.setAttribute('aria-checked', String(!isWhite()));
  document.querySelector('meta[name="theme-color"]').content = isWhite() ? '#FFFFFF' : '#0E0F0C';
  fields.forEach((field) => field.refreshColors());
}

function applyTheme(theme) {
  root.dataset.theme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {}
  syncTheme();
}

// The new colour pours out of the switch in a growing circle
function setTheme(theme) {
  if ((theme === 'white') === isWhite()) return;
  if (reduced || !document.startViewTransition) {
    applyTheme(theme);
    return;
  }
  const box = themeSwitch.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const transition = document.startViewTransition(() => applyTheme(theme));
  transition.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.15, 1)', pseudoElement: '::view-transition-new(root)' },
    );
    root.animate(
      { transform: ['scale(1)', 'scale(0.96)'], filter: ['blur(0)', 'blur(3px)'] },
      { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.15, 1)', pseudoElement: '::view-transition-old(root)' },
    );
  });
}

const toggleTheme = () => setTheme(isWhite() ? 'purple' : 'white');

themeSwitch.addEventListener('click', toggleTheme);
syncTheme();

/* ---------- The agent ---------- */

const SOURCES = {
  1: ['inboxkit', 'InboxKit'],
  2: ['arcflip', 'Arcflip'],
  3: ['redditmind', 'RedditMind'],
  4: ['assistant', 'Research Assistant'],
  5: ['krishi', 'Krishi Saahayak'],
  6: ['papers', 'ICICC paper'],
  7: ['papers', 'Springer 2025'],
  8: ['talentscout', 'TalentScout'],
  9: ['bennett', 'Bennett'],
  10: ['papers', 'Elsevier 2025'],
  11: ['stamp', 'Stamp'],
  12: ['realcheck', 'RealCheck'],
  13: ['clypso', 'Clypso'],
  14: ['treadle', 'Treadle'],
  15: ['groovebox', 'Groovebox'],
  16: ['losing-the-plot', 'Losing the Plot'],
};
const SOURCE_COUNT = Object.keys(SOURCES).length;

const ANSWERS = [
  {
    ask: 'Who is Harsh Vardhan?',
    match: /\b(who|about|intro|yourself|summary)\b/i,
    keys: ['who', 'about', 'introduction', 'summary', 'background', 'harsh', 'profile'],
    parts: 3,
    terms: ['Enterprise', 'DMARC', 'Chrome extension', 'LangGraph', 'Ensemble', 'Springer'],
    text: "People call him Harsh; friends call him Vardhan. He's a Forward Deployed Engineer at InboxKit, where he's the engineer enterprise customers work with when something breaks [1]. He recently shipped Stamp, a live email deliverability checker [11], and RealCheck, a Chrome extension that grades product reviews [12]. Before that he built a multi-agent research system [4] and a crop-disease model with 99.55% accuracy that became a Springer paper [5] [6]. Right now he's building Clypso [13].",
  },
  {
    ask: 'What has he shipped?',
    match: /\b(ship|shipped|built|build|projects?|made|portfolio|stamp|realcheck|treadle|plot|essay|extension|email|dns)\b/i,
    keys: ['shipped', 'built', 'projects', 'portfolio', 'made', 'products', 'work', 'krishi', 'talentscout', 'arcflip', 'stamp', 'realcheck', 'treadle', 'plot', 'essay', 'extension'],
    parts: 3,
    terms: ['DNS', 'SPF', 'DMARC', 'Chrome extension', 'three.js', 'LangGraph', 'CNN', 'TensorRT'],
    text: "Stamp, which runs the DNS checks Gmail and Outlook make and tells you how to fix your domain [11]. RealCheck, a Chrome extension that grades product reviews from A to F, entirely in your browser [12]. Treadle, a UI concept for a foot pedal that runs AI agents [14]. Losing the Plot, a playable essay on how agents fail [16]. Before those: a multi-agent deep-research system that plans, searches, checks its own claims and writes cited reports [4]. Krishi Saahayak, which spots 38 crop diseases from a leaf photo at 99.55% accuracy and runs in real time on TensorRT [5]. TalentScout, a screening bot that writes interview questions for each candidate's stack [8]. And at Arcflip, the scoring engine that ranks candidates for career matching [2].",
  },
  {
    ask: 'Can he work with customers?',
    match: /\b(customers?|clients?|fde|forward|deployed|inboxkit|support|enterprise|communicat\w*)\b/i,
    keys: ['customer', 'customers', 'client', 'clients', 'enterprise', 'support', 'inboxkit', 'communication', 'deployed', 'onboarding'],
    parts: 2,
    terms: ['Enterprise', 'Onboarding', 'SOPs', 'Support', 'Debugging'],
    text: "That's his day job. As Forward Deployed Engineer at InboxKit he's the engineer enterprise customers work with when something breaks, tracing problems across support, engineering and product until they're fixed [1]. He also runs customer onboarding and turns what customers ask for into product changes [1].",
  },
  {
    ask: "What's he building now?",
    match: /\b(now|currently|current|building|next|reddit\w*|clypso|groovebox|drums?|beats?|music|youtube|side)\b/i,
    keys: ['now', 'currently', 'building', 'next', 'reddit', 'redditmind', 'clypso', 'groovebox', 'drums', 'beats', 'music', 'youtube', 'latest', 'today', 'recent'],
    parts: 2,
    terms: ['Next.js', 'Hono', 'Claude API', 'pgvector', 'Reddit', 'TypeScript'],
    text: "Clypso [13], which turns a YouTube video into a summary, key points, verified quotes, chapters and social posts from one link or one API call. Its website is up but the product is still being built. Alongside it: RedditMind, an agent that writes you a morning briefing from your subreddits [3], and Groovebox, a library of drum patterns you can play, change and take into your music software [15]. On the side, he's learning the ins and outs of Meta ads.",
  },
  {
    ask: 'Where is his research?',
    match: /\b(research|papers?|publications?|published|springer|elsevier|icicc|cosmology|gravity|astronomy|academic|study|studied|university|degree|cgpa|education)\b/i,
    keys: ['research', 'paper', 'papers', 'publication', 'springer', 'elsevier', 'cosmology', 'academic', 'university', 'degree', 'education', 'college', 'bennett', 'cgpa', 'gpa'],
    parts: 3,
    terms: ['Springer', 'ICICC-2026', 'Health ML', 'Cosmology', 'CNN', 'Ensemble'],
    text: "Three co-authored papers: crop-disease detection with deep learning, accepted at ICICC-2026 [6], behavioral health assessment from everyday device data, published by Springer in 2025 [7], and a cosmology study in a higher-order theory of gravity, published in Elsevier's Astronomy and Computing in 2025 [10]. The first grew out of his Krishi Saahayak model [5]. He studied computer science with a data science major at Bennett University and graduated with a CGPA of 8.95 [9].",
  },
  {
    ask: "What's his stack?",
    match: /\b(stack|skills?|tools?|tech|languages?|python|typescript|javascript|node|react|next\.?js|langgraph|tensorflow|frameworks?|prompt\w*|harness\w*)\b/i,
    keys: ['stack', 'skills', 'tools', 'technology', 'languages', 'python', 'typescript', 'javascript', 'node', 'react', 'nextjs', 'langgraph', 'tensorflow', 'frameworks', 'prompt', 'harness', 'experience', 'knows'],
    parts: 3,
    terms: ['TypeScript', 'Next.js', 'Node.js', 'Postgres', 'Prompt engineering', 'Agent harnesses', 'Python', 'TensorFlow'],
    text: "TypeScript and Python. He ships products in TypeScript on Next.js, React, Node.js and Hono, with Postgres through Drizzle, Zod for validation, Playwright for tests and Vercel for hosting, as in Stamp [11] and Clypso [13]. For AI he works with the Claude and OpenAI APIs, LangGraph and RAG, and on the engineering around them: prompt engineering, tool use and agent harnesses [4] [13]. RealCheck is a Chrome extension in plain JavaScript [12], Treadle is built on three.js [14], and his models use TensorFlow, scikit-learn and XGBoost, optimised with TensorRT [5]. He also writes SQL and C++.",
  },
  {
    ask: 'How do I hire him?',
    match: /\b(hire|hiring|contact|email|reach|available|job|role|resume|cv)\b/i,
    keys: ['hire', 'hiring', 'contact', 'email', 'reach', 'available', 'job', 'resume', 'recruit', 'interview', 'salary'],
    parts: 1,
    terms: ['Enterprise', 'LangGraph', 'Python'],
    text: "Email him at vardhanharsh806@gmail.com, or print his résumé at the bottom of the page. He's strongest where building the agent and sitting with the customer who uses it are the same job [1] [4].",
  },
];

const FALLBACK = {
  parts: 1,
  terms: [],
  text: "Nothing on this page answers that, so I won't guess. These are the closest questions I can answer, or you can email Harsh at vardhanharsh806@gmail.com.",
};

function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const saved = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = saved;
    }
  }
  return row[b.length];
}

// How close a free-text question is to an answer's topic, tolerating typos.
function closeness(question, answer) {
  const words = question.toLowerCase().match(/[a-z0-9+#.]+/g) ?? [];
  let score = 0;
  for (const word of words) {
    if (word.length < 3) continue;
    for (const key of answer.keys) {
      if (word === key) { score += 2; break; }
      const limit = key.length > 6 ? 2 : 1;
      if ((word.length >= 4 && key.startsWith(word)) || editDistance(word, key) <= limit) { score += 1; break; }
    }
  }
  return score;
}

function route(question) {
  const text = question.trim().toLowerCase();
  const exact = ANSWERS.find((a) => a.ask.toLowerCase() === text);
  if (exact) return { answer: exact };
  const direct = ANSWERS.find((a) => a.match.test(question));
  if (direct) return { answer: direct };
  const ranked = ANSWERS.map((a) => ({ a, score: closeness(question, a) })).sort((x, y) => y.score - x.score);
  if (ranked[0].score > 0) return { answer: ranked[0].a, assumed: true };
  return { answer: FALLBACK };
}

const STEPS = ['plan', 'search', 'read', 'reflect', 'write'];

const form = document.querySelector('.ask');
const input = form.querySelector('textarea');
const trace = document.querySelector('.trace');
const status = trace.querySelector('.trace-status');
const lines = trace.querySelector('.trace-lines');
const answerBox = document.querySelector('.answer');
const followups = document.querySelector('.followups');
const nodes = Object.fromEntries([...document.querySelectorAll('.flow li')].map((li) => [li.dataset.step, li]));
const loop = document.querySelector('.loop');
const heroCanvas = document.querySelector('.console .field');

const heroField = createField(heroCanvas, {
  origin: () => {
    const box = heroCanvas.getBoundingClientRect();
    const field = input.getBoundingClientRect();
    return { x: field.left - box.left + field.width * 0.35, y: field.bottom - box.top };
  },
});
createField(document.querySelector('.contact .field'), { dotsPerCluster: 14, labelAlpha: 0.22 });

let runId = 0;
let current = ANSWERS[0];

function fitInput() {
  input.style.height = 'auto';
  input.style.height = `${input.scrollHeight}px`;
}

function placeLoop() {
  const graph = loop.parentElement.getBoundingClientRect();
  const top = nodes.search.getBoundingClientRect();
  const bottom = nodes.reflect.getBoundingClientRect();
  loop.style.top = `${top.top + top.height / 2 - graph.top}px`;
  loop.style.height = `${bottom.top + bottom.height / 2 - (top.top + top.height / 2)}px`;
}

function citesIn(text) {
  return [...new Set([...text.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])))];
}

function citeLink(n) {
  const [id, name] = SOURCES[n];
  const link = document.createElement('a');
  link.className = 'cite';
  link.href = `#${id}`;
  link.textContent = name;
  return link;
}

function addLine(step, text) {
  const li = document.createElement('li');
  const label = document.createElement('b');
  label.textContent = step;
  li.append(label, document.createTextNode(text));
  lines.append(li);
}

function setStep(step, state) {
  if (state) nodes[step].dataset.state = state;
  else delete nodes[step].dataset.state;
}

function renderFollowups() {
  followups.replaceChildren(
    ...ANSWERS.filter((a) => a !== current).map((a) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = a.ask;
      button.addEventListener('click', () => run(a.ask, { type: true }));
      return button;
    }),
  );
}

async function typeQuestion(text, id) {
  input.value = '';
  for (const char of text) {
    if (id !== runId) return;
    input.value += char;
    fitInput();
    await wait(32);
  }
}

async function stream(text, id, lead) {
  const p = document.createElement('p');
  answerBox.replaceChildren(...(lead ? [lead, p] : [p]));
  for (const token of text.split(/(\[\d+\])/)) {
    const cite = token.match(/^\[(\d+)\]$/);
    if (cite) {
      p.append(citeLink(Number(cite[1])));
      continue;
    }
    for (const word of token.split(/(\s+)/)) {
      if (id !== runId) return;
      p.append(document.createTextNode(word));
      if (word.trim()) await wait(26);
    }
  }
}

const rack = document.querySelector('.rack-list');
const RACK = [...new Map(Object.entries(SOURCES).map(([n, [id, name]]) => [id, { id, name: id === 'papers' ? 'Papers' : name, nums: [] }])).values()];
for (const [n, [id]] of Object.entries(SOURCES)) RACK.find((r) => r.id === id).nums.push(Number(n));
rack.replaceChildren(...RACK.map((r) => {
  const li = Object.assign(document.createElement('li'), { textContent: r.name });
  li.dataset.id = r.id;
  return li;
}));
const rackItems = (cited) => RACK.filter((r) => r.nums.some((n) => cited.includes(n))).map((r) => rack.querySelector(`[data-id="${r.id}"]`));

async function run(question, { type = false, loopBack = false } = {}) {
  const id = ++runId;
  const { answer, assumed } = route(question);
  const cited = citesIn(answer.text);
  current = answer;

  followups.replaceChildren();
  lines.replaceChildren();
  answerBox.replaceChildren();
  STEPS.forEach((step) => setStep(step, null));
  loop.classList.remove('active');
  heroField.clear();
  rack.querySelectorAll('li').forEach((li) => li.classList.remove('hit', 'read', 'dim'));
  trace.classList.add('running');
  trace.open = true;

  if (type) await typeQuestion(question, id);
  if (id !== runId) return;

  const step = async (name, label, text, ms) => {
    setStep(name, 'active');
    status.textContent = label;
    addLine(name, text);
    await wait(ms);
    if (id === runId) setStep(name, 'done');
  };

  const plan = assumed
    ? `No exact match, so reading it as "${answer.ask}"`
    : `Split the question into ${answer.parts} part${answer.parts > 1 ? 's' : ''}`;
  await step('plan', 'Planning', plan, 650);
  if (id !== runId) return;
  heroField.focus(answer.terms);
  rackItems(cited).forEach((li, i) => setTimeout(() => { if (id === runId) li.classList.add('hit'); }, reduced ? 0 : 120 + i * 110));
  await step('search', 'Searching', `Matched ${cited.length} of ${SOURCE_COUNT} sources`, 900);
  if (id !== runId) return;
  const names = cited.map((n) => SOURCES[n][1]).join(', ');
  rack.querySelectorAll('li:not(.hit)').forEach((li) => li.classList.add('dim'));
  rackItems(cited).forEach((li) => li.classList.add('read'));
  await step('read', 'Reading', cited.length ? names : 'Nothing relevant on this page', 750);
  if (id !== runId) return;
  await step('reflect', 'Checking claims', 'Checked each claim against its source', 650);
  if (id !== runId) return;

  if (loopBack) {
    loop.classList.add('active');
    setStep('search', 'active');
    status.textContent = 'Going back for one more source';
    addLine('search', 'One claim was thin, so went back for one more source');
    await wait(800);
    if (id !== runId) return;
    loop.classList.remove('active');
    setStep('search', 'done');
  }

  let lead = null;
  if (assumed) {
    lead = document.createElement('p');
    lead.className = 'assumed';
    lead.append('Showing results for ', Object.assign(document.createElement('b'), { textContent: answer.ask }));
  }

  setStep('write', 'active');
  status.textContent = 'Writing';
  await stream(answer.text, id, lead);
  if (id !== runId) return;
  setStep('write', 'done');
  addLine('write', `Wrote ${answer.text.split(/\s+/).length} words with ${cited.length} citation${cited.length === 1 ? '' : 's'}`);

  trace.classList.remove('running');
  trace.open = false;
  status.textContent = cited.length ? `Answered from ${cited.length} of ${SOURCE_COUNT} sources` : 'No matching sources';
  renderFollowups();
}

function askAgent(question) {
  document.querySelector('.console').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  run(question, { type: true });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const question = input.value.trim();
  if (question) run(question);
});

input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});
input.addEventListener('input', fitInput);

answerBox.addEventListener('click', (event) => {
  const link = event.target.closest('.cite');
  if (!link) return;
  event.preventDefault();
  jumpTo(link.getAttribute('href').slice(1));
});

new ResizeObserver(() => { fitInput(); placeLoop(); }).observe(document.querySelector('.stage'));

// The agent's steps make the hero grow and shrink while it answers. Browsers are meant to
// keep your place when that happens above you, but Safari doesn't, so the page jumped.
// The stylesheet turns that off everywhere and this keeps your place the same way in all of them.
{
  const hero = document.querySelector('.console');
  let heroHeight = hero.offsetHeight;
  new ResizeObserver(() => {
    const grew = hero.offsetHeight - heroHeight;
    heroHeight += grew;
    if (grew && hero.getBoundingClientRect().bottom - grew <= 0) scrollBy(0, grew);
  }).observe(hero);
}
document.fonts?.ready.then(() => { fitInput(); placeLoop(); });

/* ---------- Exhibits light up the background as they scroll past ---------- */

const EXHIBITS = [
  ['stamp', 'Stamp', ['DNS', 'SPF', 'DMARC', 'Next.js', 'Drizzle', 'Playwright']],
  ['clypso', 'Clypso', ['Claude API', 'Hono', 'Next.js', 'Prompt engineering', 'TypeScript']],
  ['treadle', 'Treadle', ['three.js']],
  ['realcheck', 'RealCheck', ['Chrome extension', 'JavaScript', 'Signals']],
  ['inboxkit', 'InboxKit', ['Enterprise', 'Onboarding', 'SOPs', 'Support', 'Debugging']],
  ['assistant', 'Research Assistant', ['LangGraph', 'RAG', 'Agent harnesses', 'Reflection', 'Serper.dev', 'Tool use']],
  ['arcflip', 'Arcflip scoring engine', ['Scoring engine', 'XGBoost', 'LightGBM', 'Calibration', 'Signals']],
  ['papers', 'Papers', ['Springer', 'ICICC-2026', 'Health ML', 'Cosmology']],
  ['krishi', 'Krishi Saahayak', ['CNN', 'TensorRT', 'Ensemble', '38 classes', 'TensorFlow', 'Keras']],
  ['redditmind', 'RedditMind', ['Next.js', 'pgvector', 'Trigger.dev', 'Briefings', 'Reddit']],
  ['groovebox', 'Groovebox', ['Next.js', 'React', 'TypeScript', 'Web Audio']],
  ['losing-the-plot', 'Losing the Plot', ['JavaScript', 'Agent harnesses', 'Tool use']],
  ['talentscout', 'TalentScout', ['Zephyr-7B', 'Hugging Face', 'Streamlit', 'Prompt engineering']],
  ['bennett', 'Education', ['Python', 'SQL', 'C++']],
];

const exhibitWatcher = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const match = EXHIBITS.find(([id]) => id === entry.target.id);
    if (match) deskField.focus(match[2]);
  }
}, { rootMargin: '-45% 0px -45% 0px' });
for (const [id] of EXHIBITS) exhibitWatcher.observe(document.getElementById(id));

/* ---------- Krishi Saahayak: five models vote ---------- */

const LEAVES = [
  {
    latin: 'Solanum lycopersicum', leaf: '#4E7A3A', spot: '#4A2E16', seed: 3,
    votes: [['Late blight', 97], ['Late blight', 94], ['Early blight', 61], ['Late blight', 96], ['Late blight', 92]],
  },
  {
    latin: 'Malus domestica', leaf: '#5E8A3C', spot: '#3B3A2A', seed: 8,
    votes: [['Apple scab', 95], ['Apple scab', 98], ['Apple scab', 91], ['Black rot', 58], ['Apple scab', 93]],
  },
  {
    latin: 'Zea mays', leaf: '#6C9440', spot: '#A0521D', seed: 21,
    votes: [['Common rust', 99], ['Northern leaf blight', 64], ['Common rust', 96], ['Common rust', 97], ['Common rust', 95]],
  },
];

const krishi = document.querySelector('.ex-krishi');
const leafStage = krishi.querySelector('.leaf-stage');
const leafSvg = krishi.querySelector('.leaf');
const leafPhoto = krishi.querySelector('.leaf-photo');
const spotsGroup = krishi.querySelector('.spots');
const voteList = krishi.querySelector('.vote-list');
const verdict = krishi.querySelector('.verdict strong');
const uploadInput = krishi.querySelector('.upload input');
const uploadNote = krishi.querySelector('.upload-note');
let leafIndex = 0;
let scanId = 0;

function majority(votes) {
  const counts = {};
  for (const [label] of votes) counts[label] = (counts[label] ?? 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

function setLabel(latin, sample) {
  krishi.querySelector('.latin').textContent = latin;
  krishi.querySelector('.sample').textContent = sample;
}

function paintLeaf(sample) {
  const rand = seeded(sample.seed);
  leafSvg.style.setProperty('--leaf', sample.leaf);
  leafSvg.style.setProperty('--spot', sample.spot);
  const spots = [];
  for (let i = 0; i < 14; i += 1) {
    const y = 50 + rand() * 170;
    const halfWidth = Math.sin(((y - 12) / 236) * Math.PI) * 62;
    const x = 100 + (rand() * 2 - 1) * halfWidth * 0.8;
    const r = 3 + rand() * 7;
    spots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"/>`);
  }
  spotsGroup.innerHTML = spots.join('');
  leafSvg.removeAttribute('hidden');
  leafPhoto.hidden = true;
  setLabel(sample.latin, `Field sample ${LEAVES.indexOf(sample) + 1} of ${LEAVES.length}`);
}

function renderVotes(votes, shown = votes.length) {
  const winner = majority(votes);
  voteList.replaceChildren(
    ...votes.map(([label, conf], i) => {
      const li = document.createElement('li');
      li.hidden = i >= shown;
      if (label !== winner) li.className = 'dissent';
      li.innerHTML = `<span class="who">Model ${'ABCDE'[i]}</span><span class="label"></span><span class="conf">${conf}%</span>`;
      li.querySelector('.label').textContent = label;
      return li;
    }),
  );
  verdict.textContent = shown >= votes.length ? winner : 'Waiting for votes';
}

async function runScan(votes) {
  const id = ++scanId;
  renderVotes(votes, 0);
  leafStage.classList.remove('scanning');
  void leafStage.offsetWidth;
  leafStage.classList.add('scanning');
  await wait(900);
  for (let i = 1; i <= votes.length; i += 1) {
    if (id !== scanId) return;
    renderVotes(votes, i);
    await wait(220);
  }
  if (id === scanId) renderVotes(votes);
}

function scanNext() {
  leafIndex = (leafIndex + 1) % LEAVES.length;
  uploadNote.hidden = true;
  paintLeaf(LEAVES[leafIndex]);
  runScan(LEAVES[leafIndex].votes);
}

// A colour heuristic dressed up as a diagnosis. It's a demo, and says so.
function readLeaf(image) {
  const canvas = document.createElement('canvas');
  canvas.width = 48;
  canvas.height = 48;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, 48, 48);
  const px = ctx.getImageData(0, 0, 48, 48).data;
  let green = 0;
  let brown = 0;
  let yellow = 0;
  let total = 0;
  for (let i = 0; i < px.length; i += 4) {
    const [r, g, b] = [px[i], px[i + 1], px[i + 2]];
    if (r + g + b < 60 || (r > 230 && g > 230 && b > 230)) continue;
    total += 1;
    if (g > r * 1.08 && g > b * 1.08) green += 1;
    else if (r >= g && g > b) {
      if (g > r * 0.82) yellow += 1;
      else brown += 1;
    }
  }
  const share = (n) => (total ? n / total : 0);
  let label = 'Healthy';
  let rival = 'Early leaf spot';
  if (share(green) < 0.25 && share(brown) + share(yellow) < 0.2) {
    label = 'Not sure this is a leaf';
    rival = 'Healthy';
  } else if (share(brown) > 0.04) {
    label = 'Leaf blight';
    rival = 'Leaf spot';
  } else if (share(yellow) > 0.08) {
    label = 'Mosaic virus';
    rival = 'Nutrient deficiency';
  }
  const base = 82 + Math.round(share(green) * 14);
  return [0, 1, 2, 3, 4].map((i) => (i === 2 ? [rival, 51] : [label, Math.min(99, base - i * 2)]));
}

uploadInput.addEventListener('change', async () => {
  const file = uploadInput.files[0];
  if (!file) return;
  // Only images, and nothing huge: the photo is read in the browser and never uploaded
  if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
    verdict.textContent = 'Pick a JPG or PNG under 10 MB.';
    uploadInput.value = '';
    return;
  }
  if (leafPhoto.src) URL.revokeObjectURL(leafPhoto.src);
  leafPhoto.src = URL.createObjectURL(file);
  try {
    await leafPhoto.decode();
  } catch {
    verdict.textContent = "Couldn't read that image. Try a JPG or PNG.";
    return;
  }
  leafPhoto.hidden = false;
  leafSvg.setAttribute('hidden', '');
  uploadNote.hidden = false;
  setLabel('Your leaf', 'Uploaded just now');
  await runScan(readLeaf(leafPhoto));
  uploadInput.value = '';
});

paintLeaf(LEAVES[0]);
renderVotes(LEAVES[0].votes);
krishi.querySelector('[data-action="scan"]').addEventListener('click', scanNext);

/* ---------- Stamp: three live DNS lookups from the browser ---------- */

const stampEx = document.querySelector('#stamp');
const stampInput = stampEx.querySelector('#stamp-domain');
const postmark = stampEx.querySelector('.postmark');
const stampRows = Object.fromEntries([...stampEx.querySelectorAll('[data-row]')].map((li) => [li.dataset.row, li]));
const stampMore = stampEx.querySelector('.stamp-more');
let stampRun = 0;

async function lookup(name, type) {
  const response = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`, { headers: { accept: 'application/dns-json' } });
  if (!response.ok) throw new Error('lookup failed');
  const data = await response.json();
  const code = type === 'TXT' ? 16 : 15;
  return (data.Answer ?? []).filter((a) => a.type === code).map((a) => a.data.replace(/"\s*"/g, '').replace(/^"|"$/g, ''));
}

function setRow(row, state, text) {
  const li = stampRows[row];
  li.classList.remove('loading');
  li.dataset.state = state;
  li.querySelector('em').textContent = text;
}

function stampPostmark(domain, grade) {
  postmark.querySelector('[data-pm="ring"]').textContent = `${domain.toUpperCase()}  •  STAMP  •  `;
  postmark.querySelector('[data-pm="grade"]').textContent = grade;
  postmark.dataset.grade = grade;
  postmark.classList.remove('thump');
  postmark.getBoundingClientRect();
  postmark.classList.add('thump');
}

async function checkDomain(raw) {
  const domain = raw.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/[/?#].*$/, '').replace(/\.$/, '');
  stampInput.value = domain;
  if (!/^(?=.{3,253}$)([a-z0-9-]{1,63}\.)+[a-z]{2,63}$/.test(domain)) {
    stampInput.focus();
    toast('That doesn’t look like a domain. Try something like github.com.');
    return;
  }
  const run = ++stampRun;
  for (const li of Object.values(stampRows)) {
    li.classList.add('loading');
    delete li.dataset.state;
    li.querySelector('em').textContent = 'Looking up…';
  }
  try {
    const [txt, dmarcTxt, mx] = await Promise.all([lookup(domain, 'TXT'), lookup(`_dmarc.${domain}`, 'TXT'), lookup(domain, 'MX')]);
    if (run !== stampRun) return;
    let points = 0;
    const spf = txt.find((r) => /^v=spf1\b/i.test(r));
    if (!spf) setRow('spf', 'fail', 'No SPF record. Anyone can claim to send as this domain.');
    else if (/[-~]all\b/i.test(spf)) { points += 2; setRow('spf', 'pass', spf.length > 90 ? `${spf.slice(0, 88)}…` : spf); }
    else { points += 1; setRow('spf', 'warn', `${spf.length > 70 ? `${spf.slice(0, 68)}…` : spf} (ends without a strict all)`); }
    const dmarc = dmarcTxt.find((r) => /^v=DMARC1\b/i.test(r));
    const policy = dmarc?.match(/\bp=(\w+)/i)?.[1]?.toLowerCase();
    if (!dmarc) setRow('dmarc', 'fail', 'No DMARC record. Forged mail goes unchecked.');
    else if (policy === 'reject' || policy === 'quarantine') { points += 2; setRow('dmarc', 'pass', `p=${policy}: forged mail is ${policy === 'reject' ? 'refused' : 'sent to spam'}`); }
    else { points += 1; setRow('dmarc', 'warn', 'p=none: forged mail is only reported, not stopped'); }
    if (mx.length) {
      points += 1;
      const host = mx[0].split(' ').pop().replace(/\.$/, '');
      setRow('mx', 'pass', `${mx.length} mail server${mx.length > 1 ? 's' : ''}, e.g. ${host}`);
    } else setRow('mx', 'fail', 'No MX records. This domain can’t receive mail.');
    stampPostmark(domain, ['F', 'F', 'D', 'C', 'B', 'A'][points]);
    stampMore.querySelector('a').href = `https://stamp-zeta-two.vercel.app/check/${encodeURIComponent(domain)}`;
    stampMore.hidden = false;
  } catch {
    if (run !== stampRun) return;
    for (const row of Object.keys(stampRows)) setRow(row, 'warn', 'The lookup didn’t come back. Try again.');
    stampPostmark(domain, '?');
  }
}

stampEx.querySelector('.stamp-form').addEventListener('submit', (e) => {
  e.preventDefault();
  checkDomain(stampInput.value);
});
stampEx.querySelectorAll('[data-domain]').forEach((button) => button.addEventListener('click', () => checkDomain(button.dataset.domain)));

/* ---------- Clypso: sample extractions stream in ---------- */

const CLIPS = [
  {
    title: 'How a small bakery prices a loaf',
    summary: 'A baker explains how her shop moved from copying a rival’s prices to costing each loaf by flour, labour and oven time, and why the first honest number came as a shock.',
    points: ['Copying a rival’s price hid a loss on every sourdough', 'Oven time was the biggest hidden cost', 'One small price rise paid for a second baker'],
    quote: ['“The first honest number was the scariest thing I’ve baked.”', '04:12'],
    chapters: [['00:00', 'Copying the shop next door'], ['03:40', 'Costing one loaf'], ['09:15', 'The new price list']],
  },
  {
    title: 'Riding the last night bus across the city',
    summary: 'A driver walks through a 2 a.m. route, who rides it and why, and what changed when the city cut it to one bus every forty minutes.',
    points: ['Most riders are shift workers heading home', 'Forty-minute gaps pushed people into long walks', 'A pilot brought back a twenty-minute weekend service'],
    quote: ['“Everyone on this bus is going to or from work.”', '07:31'],
    chapters: [['00:00', 'Leaving the depot'], ['05:02', 'The hospital stop'], ['12:48', 'What the cuts did']],
  },
  {
    title: 'How we review code in under an hour',
    summary: 'An engineering lead shares the rules that cut their team’s review time: small pull requests, a written why, and reviewing for risk before style.',
    points: ['Big pull requests wait three times longer', 'Every pull request opens with a paragraph of why', 'Style comments go to the linter, not the reviewer'],
    quote: ['“Review for what could break, not for how you’d have written it.”', '06:05'],
    chapters: [['00:00', 'The two-day review problem'], ['04:20', 'Small pull requests'], ['10:30', 'Risk first']],
  },
];
const clypsoEx = document.querySelector('#clypso');
const clypOut = clypsoEx.querySelector('.clyp-out');
let clypRun = 0;

function clypCard(label, color, body) {
  const card = document.createElement('section');
  card.className = 'clyp-card';
  card.style.setProperty('--c', color);
  const heading = document.createElement('h4');
  heading.textContent = label;
  card.append(heading, body);
  return card;
}

async function playClip(index) {
  const run = ++clypRun;
  const clip = CLIPS[index];
  clypsoEx.querySelectorAll('[data-clip]').forEach((tab) => tab.setAttribute('aria-selected', String(Number(tab.dataset.clip) === index)));
  clypsoEx.querySelector('[data-clyp="title"]').textContent = clip.title;
  clypOut.replaceChildren();
  const summary = Object.assign(document.createElement('p'), { textContent: clip.summary });
  const points = document.createElement('ul');
  points.append(...clip.points.map((p) => Object.assign(document.createElement('li'), { textContent: p })));
  const quote = document.createElement('p');
  quote.append(clip.quote[0], ' ', Object.assign(document.createElement('span'), { className: 'mono', textContent: clip.quote[1] }));
  const chapters = document.createElement('p');
  chapters.className = 'mono';
  chapters.textContent = clip.chapters.map(([t, c]) => `${t}  ${c}`).join('\n');
  chapters.style.whiteSpace = 'pre-line';
  const cards = [clypCard('Summary', '#F5B83D', summary), clypCard('Key points', '#F97316', points), clypCard('Quotes', '#EC4899', quote)];
  for (const card of cards) {
    await wait(420);
    if (run !== clypRun) return;
    clypOut.append(card);
  }
}

clypsoEx.querySelectorAll('[data-clip]').forEach((tab) => tab.addEventListener('click', () => playClip(Number(tab.dataset.clip))));
new IntersectionObserver((entries, observer) => {
  if (entries.some((entry) => entry.isIntersecting)) {
    observer.disconnect();
    playClip(0);
  }
}, { threshold: 0.3 }).observe(clypsoEx);

/* ---------- Treadle: agents run only while the pedal is held ---------- */

const pedal = document.querySelector('.pedal');
const tape = document.querySelector('.tape');
const floorState = document.querySelector('.floor-state');
const TAPE_LINES = ['agent 1: reading the repository', 'agent 2: running the tests', 'agent 1: 3 files changed', 'agent 3: drafting the release note', 'agent 2: 128 tests passed', 'agent 3: release note ready for review', 'agent 1: opening a pull request'];
let tapeTimer = 0;
let tapeLine = 0;

function printTape(text) {
  tape.append(Object.assign(document.createElement('li'), { textContent: text }));
  while (tape.children.length > 6) tape.firstElementChild.remove();
}

function pedalDown() {
  if (pedal.getAttribute('aria-pressed') === 'true') return;
  pedal.setAttribute('aria-pressed', 'true');
  floorState.textContent = 'Foot down. Agents running.';
  printTape(TAPE_LINES[tapeLine++ % TAPE_LINES.length]);
  tapeTimer = setInterval(() => printTape(TAPE_LINES[tapeLine++ % TAPE_LINES.length]), reduced ? 900 : 480);
}

function pedalUp() {
  if (pedal.getAttribute('aria-pressed') !== 'true') return;
  clearInterval(tapeTimer);
  pedal.setAttribute('aria-pressed', 'false');
  floorState.textContent = 'Foot up. Agents stopped. They have not been told.';
  printTape('— foot up —');
}

pedal.addEventListener('pointerdown', (e) => {
  pedal.setPointerCapture(e.pointerId);
  pedalDown();
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) pedal.addEventListener(type, pedalUp);
pedal.addEventListener('keydown', (e) => {
  if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
    e.preventDefault();
    pedalDown();
  }
});
pedal.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') pedalUp(); });
pedal.addEventListener('blur', pedalUp);
pedal.addEventListener('contextmenu', (e) => e.preventDefault());

/* ---------- RealCheck: scan the reviews and grade them ---------- */

const realcheckEx = document.querySelector('#realcheck');
const reviewList = realcheckEx.querySelector('.reviews');
const rcButton = realcheckEx.querySelector('[data-action="realcheck"]');
const rcBadge = realcheckEx.querySelector('.rc-badge');
const rcReport = realcheckEx.querySelector('.rc-report');

async function runRealCheck() {
  const reviews = [...reviewList.children];
  if (rcBadge.classList.contains('graded')) {
    reviews.forEach((li) => li.classList.remove('flagged', 'read-these'));
    rcBadge.classList.remove('graded');
    rcBadge.querySelector('b').textContent = '?';
    rcReport.hidden = true;
  }
  rcButton.disabled = true;
  reviews.forEach((li, i) => li.style.setProperty('--n', i));
  reviewList.classList.add('scanning');
  await wait(900);
  reviewList.classList.remove('scanning');
  for (const li of reviews.filter((r) => r.dataset.flag)) {
    li.classList.add('flagged');
    await wait(260);
  }
  reviews.filter((r) => !r.dataset.flag).forEach((li) => li.classList.add('read-these'));
  rcBadge.querySelector('b').textContent = 'D';
  rcBadge.classList.add('graded');
  rcReport.hidden = false;
  rcButton.textContent = 'Run it again';
  rcButton.disabled = false;
}
rcButton.addEventListener('click', runRealCheck);

/* ---------- Groovebox: a record you can play, each ring an instrument ---------- */

// One bar each of four patterns from Groovebox. x hit, X accent, o ghost, . rest.
// Bass entries are [step, scale degree, accent, slides into the next note].
const GROOVES = [
  {
    name: 'House', bpm: 124, swing: 0.54, root: 33, bass: 'synth', label: '#F85581',
    why: 'A kick on every beat, claps on 2 and 4, and open hats in the gaps between the kicks.',
    rows: { kick: 'x...x...x...x...', clap: '....X.......X...', closedHat: 'xo.xXo.xxo.xXo.x', openHat: '..x...x...x...x.' },
    notes: [[2, 0], [6, 7], [10, 0], [14, 4, 1]],
  },
  {
    name: 'Dembow', bpm: 94, swing: 0.5, root: 33, bass: '808', label: '#F4E151',
    why: 'The kick stays straight while the snare lands in threes on top. The rim ring is empty: add to it.',
    rows: { kick: 'x...x...x...x...', snare: '...x..x....x..x.', rim: '................', closedHat: 'x.x.x.x.x.x.x.x.' },
    notes: [[0, 0, 1], [3, 0], [6, 0], [8, -2], [11, -2], [14, -1]],
  },
  {
    name: 'Afrobeat', bpm: 104, swing: 0.56, root: 33, scale: 'major', bass: 'synth', sleeve: 'rim', label: '#7FE06A',
    why: 'The kick never lands on every beat, so the groove rolls. The rim plays a 3-3-2 clave and the piano answers it off the beat.',
    rows: { kick: 'x......x..x.....', rim: 'x..x..x...x.x...', keys: '..X..x....X..x..', shaker: 'oxXxoxXxoxXxoxXx' },
    notes: [[0, 0], [3, 0], [7, 4], [10, 5, 1], [14, 4]],
    // Piano chords by the step they start on, as scale degrees: A for half a bar, then F sharp minor
    chords: { 0: 0, 8: 5 },
  },
  {
    name: 'UK drill', bpm: 142, swing: 0.52, root: 28, bass: '808', label: '#FF8A3D',
    why: 'One snare a bar, on beat 3, so it feels half as fast as it is. The hats skip and the 808 slides.',
    rows: { kick: 'x......x..x.....', snare: '........x.......', closedHat: 'x..x..x.x..x..x.', openHat: '.............x..' },
    notes: [[0, 0], [7, 0], [10, 0, 0, 1]],
  },
];
const GB_PARTS = {
  kick: ['Kick', '#F85581'], bass: ['Bass', '#F4E151'], keys: ['Piano', '#C67EFF'], clap: ['Clap', '#FF96D3'], snare: ['Snare', '#FFB848'], rim: ['Rim', '#7A97FB'],
  closedHat: ['Hat', '#61E4CD'], openHat: ['Open hat', '#47C3F7'], shaker: ['Shaker', '#7FE06A'],
};
const GB_ORDER = ['kick', 'bass', 'keys', 'clap', 'snare', 'rim', 'closedHat', 'openHat', 'shaker'];
const GB_RADII = [108, 150, 192, 234, 276];
const GB_VELOCITY = { hit: 0.8, accent: 1, ghost: 0.35 };
const SVG_NS = 'http://www.w3.org/2000/svg';

const gb = document.querySelector('.gb');
const gbRings = gb.querySelector('.gb-rings');
const gbCrate = gb.querySelector('.gb-crate');
const gbPartsEl = gb.querySelector('.gb-parts');
const gbSweep = gb.querySelector('.gb-sweep');
const gbPlay = gb.querySelector('.gb-play');
const gbWhy = document.querySelector('.gb-why');
const gbReset = document.querySelector('.gb-reset');

// Each part becomes sixteen slots: null, or { v: 'hit' | 'accent' | 'ghost', note, glide }
function loadGroove(groove) {
  const parts = {};
  for (const [part, row] of Object.entries(groove.rows)) {
    parts[part] = [...row].map((ch) => (ch === '.' ? null : { v: { x: 'hit', X: 'accent', o: 'ghost' }[ch] }));
  }
  parts.bass = Array(16).fill(null);
  for (const [step, note, accent, glide] of groove.notes) parts.bass[step] = { v: accent ? 'accent' : 'hit', note, glide: !!glide };
  return parts;
}
const gbBeats = GROOVES.map(loadGroove);
const gbEdited = GROOVES.map(() => false);
const gbMuted = new Set();
let gbNow = 0;
let gbCells = [];
let gbFocus = [0, 0];
const gbPartNames = (index = gbNow) => GB_ORDER.filter((part) => gbBeats[index][part]);

// A rounded dash along a ring; the ends are pulled in so round caps never touch the next step
function ringArc(radius, step, cap) {
  const inset = 0.026 + cap / radius;
  const from = ((step - 0.5) / 16) * Math.PI * 2 - Math.PI / 2 + inset;
  const to = ((step + 0.5) / 16) * Math.PI * 2 - Math.PI / 2 - inset;
  const at = (angle) => `${(Math.cos(angle) * radius).toFixed(2)} ${(Math.sin(angle) * radius).toFixed(2)}`;
  return `M${at(from)}A${radius} ${radius} 0 0 1 ${at(to)}`;
}
const svgEl = (name, attrs) => {
  const el = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  return el;
};

function buildDisc() {
  [0, 4, 8, 12].forEach((step, i) => {
    const angle = (step / 16) * Math.PI * 2 - Math.PI / 2;
    const text = svgEl('text', { class: 'gb-beat', x: Math.cos(angle) * 331, y: Math.sin(angle) * 331, 'aria-hidden': 'true' });
    text.textContent = i + 1;
    gbRings.append(text);
  });
  gbCells = GB_RADII.map((radius, ring) => {
    const group = svgEl('g', { class: 'gb-ring' });
    const cells = Array.from({ length: 16 }, (_, step) => {
      const cell = svgEl('g', { class: 'gb-hit', role: 'checkbox', tabindex: '-1', 'data-ring': ring, 'data-step': step });
      cell.style.setProperty('--lag', `${step * 14}ms`);
      cell.append(svgEl('path', { class: 'area', d: ringArc(radius, step, -0.026 * radius) }), svgEl('path', { class: 'cut', d: ringArc(radius, step, 10) }));
      group.append(cell);
      return cell;
    });
    gbRings.append(group);
    return cells;
  });
}

function drawCell(ring, step) {
  const part = gbPartNames()[ring];
  const hit = gbBeats[gbNow][part][step];
  const cell = gbCells[ring][step];
  cell.setAttribute('aria-checked', String(!!hit));
  cell.setAttribute('aria-label', `${GB_PARTS[part][0]}, beat ${Math.floor(step / 4) + 1}, step ${(step % 4) + 1}`);
  if (hit) cell.dataset.v = hit.v; else delete cell.dataset.v;
}

function drawGroove() {
  const groove = GROOVES[gbNow];
  const names = gbPartNames();
  gb.style.setProperty('--label', groove.label);
  gbWhy.textContent = groove.why;
  gbReset.hidden = !gbEdited[gbNow];
  names.forEach((part, ring) => {
    const group = gbCells[ring][0].parentNode;
    group.style.setProperty('--c', GB_PARTS[part][1]);
    group.classList.toggle('muted', gbMuted.has(part));
    for (let step = 0; step < 16; step += 1) drawCell(ring, step);
  });
  gbCrate.querySelectorAll('.gb-sleeve').forEach((sleeve, i) => sleeve.setAttribute('aria-pressed', String(i === gbNow)));
  gbPartsEl.replaceChildren(...names.map((part) => {
    const button = Object.assign(document.createElement('button'), { type: 'button', className: 'gb-part', textContent: GB_PARTS[part][0] });
    button.dataset.part = part;
    button.style.setProperty('--c', GB_PARTS[part][1]);
    button.setAttribute('aria-label', `Mute ${GB_PARTS[part][0]}`);
    button.setAttribute('aria-pressed', String(gbMuted.has(part)));
    return button;
  }));
}

function buildCrate() {
  GROOVES.forEach((groove, i) => {
    const sleeve = Object.assign(document.createElement('button'), { type: 'button', className: 'gb-sleeve' });
    sleeve.style.setProperty('--label', groove.label);
    const art = Object.assign(document.createElement('span'), { className: 'art' });
    const svg = svgEl('svg', { viewBox: '-345 -345 690 690', 'aria-hidden': 'true' });
    // The sleeve shows only what defines the genre: the kick inside, the backbeat or clave outside
    const outer = groove.sleeve || (gbBeats[i].snare ? 'snare' : 'clap');
    [['kick', 120], [outer, 230]].forEach(([part, radius]) => gbBeats[i][part].forEach((hit, step) => {
      if (hit) svg.append(svgEl('path', { d: ringArc(radius, step, 14), style: 'stroke-width:46' }));
    }));
    art.append(svg);
    const name = Object.assign(document.createElement('span'), { className: 'name', textContent: groove.name });
    name.append(Object.assign(document.createElement('small'), { textContent: `${groove.bpm} BPM` }));
    sleeve.append(art, name);
    sleeve.addEventListener('click', () => pickGroove(i));
    gbCrate.append(sleeve);
  });
}

/* Sound: every voice is made from oscillators and noise, nothing is downloaded */
let gbCtx = null;
let gbOut = null;
let gbNoise = null;
let gbTimer = 0;
let gbFrame = 0;
let gbBarStart = 0;
let gbStepIndex = 0;
let gbOpenHat = null;
let gbLitStep = -1;

function gbAudio() {
  if (gbCtx) return;
  gbCtx = new (window.AudioContext || window.webkitAudioContext)();
  const squash = gbCtx.createDynamicsCompressor();
  squash.threshold.value = -14;
  squash.ratio.value = 4;
  squash.attack.value = 0.004;
  squash.release.value = 0.12;
  gbOut = gbCtx.createGain();
  gbOut.gain.value = 0.7;
  gbOut.connect(squash).connect(gbCtx.destination);
  gbNoise = gbCtx.createBuffer(1, gbCtx.sampleRate, gbCtx.sampleRate);
  const data = gbNoise.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
}

function gbEnvelope(t, peak, decay, attack = 0.002) {
  const gain = gbCtx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(Math.max(peak, 0.001), t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  gain.connect(gbOut);
  return gain;
}
function gbTone(t, { type = 'sine', from, to = from, drop = 0.05, peak, decay, filter }) {
  const osc = gbCtx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t + drop);
  const env = gbEnvelope(t, peak, decay);
  if (filter) {
    const low = gbCtx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.setValueAtTime(filter * 3, t);
    low.frequency.exponentialRampToValueAtTime(filter, t + decay * 0.6);
    osc.connect(low).connect(env);
  } else osc.connect(env);
  osc.start(t);
  osc.stop(t + decay + 0.06);
  return osc;
}
function gbHiss(t, { type = 'highpass', freq, q = 0.7, peak, decay, attack }) {
  const source = gbCtx.createBufferSource();
  source.buffer = gbNoise;
  source.loop = true;
  const filter = gbCtx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const env = gbEnvelope(t, peak, decay, attack);
  source.connect(filter).connect(env);
  source.start(t, Math.random() * 0.4);
  source.stop(t + decay + 0.08);
  return env;
}

const SCALES = { minor: [0, 2, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11] };
function bassFreq(groove, degree) {
  const octave = Math.floor(degree / 7);
  const midi = groove.root + octave * 12 + SCALES[groove.scale || 'minor'][degree - octave * 7];
  return 440 * 2 ** ((midi - 69) / 12);
}

const GB_VOICES = {
  kick: (t, v) => { gbTone(t, { from: 160, to: 46, drop: 0.11, peak: v, decay: 0.36 }); gbHiss(t, { freq: 2400, peak: v * 0.16, decay: 0.014 }); },
  snare: (t, v) => { gbTone(t, { type: 'triangle', from: 250, to: 175, peak: v * 0.5, decay: 0.11 }); gbHiss(t, { freq: 1500, peak: v * 0.5, decay: 0.17 }); },
  clap: (t, v) => {
    [0, 0.011, 0.023].forEach((gap) => gbHiss(t + gap, { type: 'bandpass', freq: 1400, q: 1.2, peak: v * 0.6, decay: 0.02 }));
    gbHiss(t + 0.03, { type: 'bandpass', freq: 1300, q: 0.9, peak: v * 0.6, decay: 0.17 });
  },
  rim: (t, v) => { gbTone(t, { type: 'triangle', from: 1750, to: 1150, drop: 0.02, peak: v * 0.5, decay: 0.035 }); gbHiss(t, { type: 'bandpass', freq: 3200, peak: v * 0.25, decay: 0.02 }); },
  closedHat: (t, v) => {
    gbOpenHat?.gain.cancelScheduledValues(t);
    gbOpenHat?.gain.setTargetAtTime(0.0001, t, 0.012);
    gbOpenHat = null;
    gbHiss(t, { freq: 8200, peak: v * 0.3, decay: 0.045 });
  },
  openHat: (t, v) => { gbOpenHat = gbHiss(t, { freq: 7400, peak: v * 0.27, decay: 0.26 }); },
  // A soft electric piano: each chord note is a sine with a quieter octave above it
  keys: (t, v, hit, step, groove) => {
    const starts = Object.keys(groove.chords || { 0: 0 }).map(Number).filter((at) => at <= step);
    const root = (groove.chords || { 0: 0 })[Math.max(0, ...starts)];
    [0, 2, 4].forEach((third) => {
      const freq = bassFreq(groove, root + third) * 4;
      gbTone(t, { from: freq, peak: v * 0.13, decay: 0.32 });
      gbTone(t, { from: freq * 2, peak: v * 0.035, decay: 0.12 });
    });
  },
  shaker: (t, v) => gbHiss(t, { type: 'bandpass', freq: 6200, q: 0.8, peak: v * 0.28, decay: 0.06, attack: 0.018 }),
  bass: (t, v, hit, step, groove) => {
    const freq = bassFreq(groove, hit.note ?? 0);
    let osc;
    if (groove.bass === 'synth') {
      gbTone(t, { from: freq, peak: v * 0.35, decay: 0.2 });
      osc = gbTone(t, { type: 'sawtooth', from: freq * 2, peak: v * 0.26, decay: 0.19, filter: 420 });
    } else {
      osc = gbTone(t, { from: freq, peak: v * 0.6, decay: 0.6 });
      gbTone(t, { type: 'triangle', from: freq * 2, peak: v * 0.22, decay: 0.42, filter: 300 });
    }
    if (hit.glide) {
      const line = gbBeats[gbNow].bass;
      for (let i = 1; i <= 16; i += 1) {
        const next = line[(step + i) % 16];
        if (!next) continue;
        // A slide that comes back to the same note rises a fourth, as drill 808s do
        const target = bassFreq(groove, next.note === hit.note ? 3 : next.note ?? 0);
        osc.frequency.setValueAtTime(freq, t + 0.1);
        osc.frequency.exponentialRampToValueAtTime(target, t + 0.24);
        break;
      }
    }
  },
};

const gbBar = () => (60 / GROOVES[gbNow].bpm) * 4;
function gbStepTime(index) {
  const swing = index % 2 ? (GROOVES[gbNow].swing - 0.5) * 2 : 0;
  return gbBarStart + ((index + swing) / 16) * gbBar();
}
function gbSchedule() {
  const groove = GROOVES[gbNow];
  while (gbStepTime(gbStepIndex) < gbCtx.currentTime + 0.12) {
    const t = gbStepTime(gbStepIndex);
    const step = gbStepIndex % 16;
    if (t > gbCtx.currentTime - 0.03) {
      for (const part of gbPartNames()) {
        const hit = gbBeats[gbNow][part][step];
        if (hit && !gbMuted.has(part)) GB_VOICES[part](Math.max(t, gbCtx.currentTime), GB_VELOCITY[hit.v], hit, step, groove);
      }
    }
    gbStepIndex += 1;
  }
}

function gbLight(step) {
  if (step === gbLitStep) return;
  gbLitStep = step;
  gbRings.querySelectorAll('.lit').forEach((el) => el.classList.remove('lit'));
  gbPartsEl.querySelectorAll('.lit').forEach((el) => el.classList.remove('lit'));
  if (step < 0) return;
  gbPartNames().forEach((part, ring) => {
    if (!gbBeats[gbNow][part][step]) return;
    gbCells[ring][step].classList.add('lit');
    if (!gbMuted.has(part)) gbPartsEl.children[ring].classList.add('lit');
  });
}
function gbPaint() {
  const heard = gbCtx.currentTime - (gbCtx.outputLatency || 0);
  const turn = Math.max(0, (heard - gbBarStart) / gbBar());
  gbSweep.style.setProperty('--turn', `${((turn % 1) * 360).toFixed(1)}deg`);
  gbLight(heard < gbBarStart ? -1 : Math.floor((turn % 1) * 16));
  gbFrame = requestAnimationFrame(gbPaint);
}

async function gbStart() {
  gbAudio();
  gb.classList.add('playing');
  gbPlay.setAttribute('aria-label', 'Stop the beat');
  await gbCtx.resume();
  if (!gb.classList.contains('playing') || gbTimer) return;
  gbBarStart = gbCtx.currentTime + 0.06;
  gbStepIndex = 0;
  gbOut.gain.setTargetAtTime(0.7, gbCtx.currentTime, 0.005);
  gbSchedule();
  gbTimer = setInterval(gbSchedule, 25);
  gbPaint();
}
function gbStop() {
  if (!gb.classList.contains('playing')) return;
  gb.classList.remove('playing');
  gbPlay.setAttribute('aria-label', 'Play the beat');
  clearInterval(gbTimer);
  gbTimer = 0;
  cancelAnimationFrame(gbFrame);
  gbLight(-1);
  gbOut.gain.setTargetAtTime(0, gbCtx.currentTime, 0.02);
}

function pickGroove(index) {
  if (index === gbNow && gbTimer) { gbStop(); return; }
  if (index !== gbNow) {
    const turn = gbTimer ? (gbCtx.currentTime - gbBarStart) / gbBar() : 0;
    gbNow = index;
    gbMuted.clear();
    gbLight(-1);
    drawGroove();
    // Keep the needle where it is and carry on at the new tempo
    if (gbTimer) {
      gbBarStart = gbCtx.currentTime - (turn % 1) * gbBar();
      gbStepIndex = Math.ceil((turn % 1) * 16);
    }
  }
  if (!gbTimer) gbStart();
}

function gbToggle(ring, step) {
  const part = gbPartNames()[ring];
  const line = gbBeats[gbNow][part];
  const original = loadGroove(GROOVES[gbNow])[part][step];
  line[step] = line[step] ? null : original || { v: 'hit', note: 0 };
  gbCells[ring][step].style.setProperty('--lag', '0ms');
  drawCell(ring, step);
  gbEdited[gbNow] = true;
  gbReset.hidden = false;
  // Hear the hit you just added, unless the beat is about to play it anyway
  if (line[step] && !gbTimer) {
    gbAudio();
    gbCtx.resume().then(() => {
      gbOut.gain.setValueAtTime(0.7, gbCtx.currentTime);
      GB_VOICES[part](gbCtx.currentTime + 0.01, GB_VELOCITY[line[step]?.v || 'hit'], { ...(line[step] || { note: 0 }), glide: false }, step, GROOVES[gbNow]);
    });
  }
}

function gbFocusCell(ring, step, move = true) {
  gbCells[gbFocus[0]][gbFocus[1]].setAttribute('tabindex', '-1');
  gbFocus = [ring, step];
  const cell = gbCells[ring][step];
  cell.setAttribute('tabindex', '0');
  if (move) cell.focus();
}

buildDisc();
buildCrate();
drawGroove();
gbFocusCell(0, 0, false);
gbPlay.addEventListener('click', () => (gb.classList.contains('playing') ? gbStop() : gbStart()));
gbRings.addEventListener('click', (e) => {
  const cell = e.target.closest('.gb-hit');
  if (!cell) return;
  const ring = Number(cell.dataset.ring);
  const step = Number(cell.dataset.step);
  gbFocusCell(ring, step, false);
  gbToggle(ring, step);
});
gbRings.addEventListener('keydown', (e) => {
  const [ring, step] = gbFocus;
  const moves = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowUp: [1, 0], ArrowDown: [-1, 0] };
  if (moves[e.key]) {
    e.preventDefault();
    const [dr, ds] = moves[e.key];
    gbFocusCell(Math.min(GB_RADII.length - 1, Math.max(0, ring + dr)), (step + ds + 16) % 16);
  } else if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    gbToggle(ring, step);
  }
});
gbPartsEl.addEventListener('click', (e) => {
  const button = e.target.closest('.gb-part');
  if (!button) return;
  const part = button.dataset.part;
  if (gbMuted.has(part)) gbMuted.delete(part); else gbMuted.add(part);
  button.setAttribute('aria-pressed', String(gbMuted.has(part)));
  gbCells[gbPartNames().indexOf(part)][0].parentNode.classList.toggle('muted', gbMuted.has(part));
});
gbReset.addEventListener('click', () => {
  gbBeats[gbNow] = loadGroove(GROOVES[gbNow]);
  gbEdited[gbNow] = false;
  drawGroove();
  gbPlay.focus();
});
// Never play to an empty room
new IntersectionObserver((entries) => { if (!entries[0].isIntersecting) gbStop(); }).observe(gb);
document.addEventListener('visibilitychange', () => { if (document.hidden) gbStop(); });

/* ---------- Losing the Plot: the request slides out of the window ---------- */

// The essay's own sample run. u you, t the agent thinks, c it calls a tool, o the tool answers.
const PLOT_RUN = [
  ['u', 'Fix the failing invoice test.', 40],
  ['t', 'Plan: run the test, read the failure', 70, 'Fix the failing invoice test.'],
  ['c', 'npm test invoice', 30],
  ['o', '1 failed: expected 2026-03-01', 820],
  ['t', 'The due date is off by one day', 90],
  ['c', 'read invoice.ts', 25],
  ['o', 'invoice.ts, 212 lines', 1150],
  ['t', 'addDays() gets a local date', 100],
  ['c', 'read utils/date.ts', 25],
  ['o', 'date.ts, 340 lines', 1600],
  ['t', 'date.ts has three formatters', 110, 'Find the off-by-one in the invoice date.'],
  ['c', 'grep formatDate', 25],
  ['o', '41 matches in 17 files', 640],
  ['t', 'Many callers. Careful.', 70],
  ['c', 'read report.ts', 25],
  ['o', 'report.ts, 180 lines', 900],
  ['t', 'report.ts uses another formatter', 90, 'Understand the date helpers.'],
  ['c', 'read export.ts', 25],
  ['o', 'export.ts, 150 lines', 760],
  ['t', 'These should be one function', 80, 'Understand the date helpers.'],
  ['c', 'npm test', 30],
  ['o', '1 failed, 212 passed', 980],
  ['t', 'Only the invoice test fails', 60],
  ['c', 'read invoice.test.ts', 25],
  ['o', 'invoice.test.ts', 520],
  ['t', 'The test builds the date in UTC', 80],
  ['c', 'edit date.ts: add toUTCDate()', 60],
  ['o', 'edit applied', 40],
  ['t', 'Better: every formatter should use it', 90, 'Make the date helpers consistent.'],
  ['c', 'edit date.ts: rewrite formatDate', 120],
  ['o', 'edit applied', 40],
  ['c', 'npm test', 30],
  ['o', '4 failed, 209 passed', 1100],
  ['t', 'Report tests break on time zones', 90],
  ['c', 'edit report.ts', 110],
  ['o', 'edit applied', 40],
  ['c', 'npm run lint', 30],
  ['o', 'lint: 23 warnings', 700],
  ['t', 'Fix the lint while here', 60, 'Clean up the date code.'],
  ['c', 'edit 6 files', 180],
  ['t', 'Next: unify date formatting everywhere', 80, 'Unify date formatting across the codebase.'],
  ['o', 'edits applied', 60],
  ['c', 'npm test', 30],
  ['o', '7 failed, 206 passed', 1200],
  ['t', 'Export snapshots need updating', 70],
  ['c', 'npm test -- -u', 30],
  ['o', '12 snapshots updated', 400],
  ['t', 'Now the CSV export', 70, 'Unify date formatting across the codebase.'],
  ['c', 'read csv.ts', 25],
  ['o', 'csv.ts, 260 lines', 1300],
  ['t', 'csv.ts has its own date parser', 80],
  ['c', 'edit csv.ts', 150],
  ['o', 'edit applied', 40],
  ['c', 'npm test', 30],
  ['o', '2 failed, 211 passed', 1050],
  ['t', 'Two snapshot diffs left', 70],
  ['c', 'npm test -- -u', 30],
  ['o', '2 snapshots updated', 200],
  ['t', 'All tests pass', 90],
  ['t', 'Done: refactored date utilities in 9 files', 80, 'Report: refactored the date utilities in 9 files.'],
];
const PLOT_WINDOW = 10000;
const PLOT_WHO = { u: 'You', t: 'The agent thinks', c: 'The agent calls', o: 'A tool answers' };
const plot = document.querySelector('.plot');
const plotSlips = plot.querySelector('.plot-slips');
const plotRange = plot.querySelector('#plot-range');
const plotPlay = plot.querySelector('.plot-play');
const plotOut = Object.fromEntries(['step', 'label', 'request', 'goal'].map((key) => [key, plot.querySelector(`[data-plot="${key}"]`)]));
let plotTimer = 0;
let plotStep = 0;

let plotTotal = 0;
const plotGone = PLOT_RUN.findIndex(([, , tokens]) => (plotTotal += tokens) > PLOT_WINDOW) + 1;
for (const [type, , tokens] of PLOT_RUN) {
  const slip = Object.assign(document.createElement('span'), { className: 'plot-slip', hidden: true });
  slip.dataset.t = type;
  slip.style.setProperty('--t', tokens);
  plotSlips.append(slip);
}

function showPlot(step) {
  const forward = step === plotStep + 1;
  plotStep = step;
  [...plotSlips.children].forEach((slip, i) => {
    slip.hidden = i >= step;
    slip.classList.toggle('new', forward && i === step - 1);
  });
  const [type, label] = PLOT_RUN[step - 1];
  const gone = step >= plotGone;
  plot.classList.toggle('gone', gone);
  plotOut.step.textContent = `Step ${step} of ${PLOT_RUN.length}`;
  plotOut.label.textContent = `${PLOT_WHO[type]}: ${label}`;
  plotOut.request.textContent = gone ? `Out of view since step ${plotGone}` : 'In view';
  const goal = PLOT_RUN.slice(0, step).findLast((row) => row[3])?.[3];
  plotOut.goal.textContent = goal ? `“${goal}”` : '…';
  plotRange.value = step;
  plotRange.setAttribute('aria-valuetext', `Step ${step}. Your request is ${gone ? 'out of view' : 'in view'}. ${goal ? `The agent says: ${goal}` : ''}`);
}
function stopPlot() {
  clearInterval(plotTimer);
  plotTimer = 0;
  plotPlay.textContent = plotStep >= PLOT_RUN.length ? 'Replay' : 'Play';
}
plotPlay.addEventListener('click', () => {
  if (plotTimer) { stopPlot(); return; }
  if (plotStep >= PLOT_RUN.length) showPlot(1);
  plotPlay.textContent = 'Pause';
  plotTimer = setInterval(() => {
    showPlot(plotStep + 1);
    if (plotStep >= PLOT_RUN.length) stopPlot();
  }, 260);
});
plotRange.addEventListener('input', () => {
  showPlot(Number(plotRange.value));
  stopPlot();
});
showPlot(30);

/* ---------- Papers: swap the top sheet ---------- */

document.querySelector('[data-action="shuffle"]').addEventListener('click', () => {
  const sheets = document.querySelectorAll('.sheet');
  for (const sheet of sheets) {
    sheet.dataset.order = String((Number(sheet.dataset.order) + sheets.length - 1) % sheets.length);
  }
});

/* ---------- Arcflip: a toy scoring engine ---------- */

const SIGNALS = [
  ['skills', 'Skills match', 60],
  ['experience', 'Experience', 40],
  ['growth', 'Growth trajectory', 50],
  ['fit', 'Role fit', 70],
];

const CANDIDATES = [
  { name: 'Backend developer, 4 years', skills: 0.82, experience: 0.7, growth: 0.55, fit: 0.6 },
  { name: 'ML graduate, 1 year', skills: 0.74, experience: 0.2, growth: 0.95, fit: 0.7 },
  { name: 'Data analyst, 3 years', skills: 0.6, experience: 0.55, growth: 0.7, fit: 0.85 },
  { name: 'Career switcher from finance', skills: 0.45, experience: 0.8, growth: 0.85, fit: 0.5 },
  { name: 'Frontend lead, 7 years', skills: 0.55, experience: 0.95, growth: 0.35, fit: 0.45 },
  { name: 'Research intern', skills: 0.7, experience: 0.15, growth: 0.8, fit: 0.9 },
];

const weightsBox = document.querySelector('.weights');
const ranking = document.querySelector('.ranking');
const weights = Object.fromEntries(SIGNALS.map(([key, , value]) => [key, value]));
ranking.setAttribute('aria-live', 'polite');
ranking.setAttribute('aria-label', 'Candidate ranking');

for (const [key, label, value] of SIGNALS) {
  const wrap = document.createElement('div');
  wrap.className = 'weight';
  wrap.innerHTML = `<label for="w-${key}"><span></span><output for="w-${key}">${value}</output></label><input id="w-${key}" type="range" min="0" max="100" value="${value}">`;
  wrap.querySelector('span').textContent = label;
  const slider = wrap.querySelector('input');
  const output = wrap.querySelector('output');
  slider.addEventListener('input', () => {
    weights[key] = Number(slider.value);
    output.textContent = slider.value;
    rank();
  });
  weightsBox.append(wrap);
}

const rows = new Map(
  CANDIDATES.map((candidate) => {
    const li = document.createElement('li');
    li.innerHTML = '<span class="rank"></span><span class="who"></span><span class="score"></span><span class="meter"></span>';
    li.querySelector('.who').textContent = candidate.name;
    return [candidate, li];
  }),
);

function rank() {
  const total = Object.values(weights).reduce((sum, w) => sum + w, 0) || 1;
  const scored = CANDIDATES.map((c) => ({
    c,
    score: SIGNALS.reduce((sum, [key]) => sum + c[key] * weights[key], 0) / total,
  })).sort((a, b) => b.score - a.score);

  const before = new Map([...rows].map(([c, li]) => [c, li.getBoundingClientRect().top]));
  scored.forEach(({ c, score }, i) => {
    const li = rows.get(c);
    li.querySelector('.rank').textContent = i + 1;
    li.querySelector('.score').textContent = Math.round(score * 100);
    li.querySelector('.meter').style.width = `${score * 100}%`;
    ranking.append(li);
  });

  if (reduced) return;
  for (const [c, li] of rows) {
    const delta = before.get(c) - li.getBoundingClientRect().top;
    if (delta && before.get(c) !== 0) {
      li.animate([{ transform: `translateY(${delta}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)' });
    }
  }
}
rank();

/* ---------- InboxKit: replay the day, then close the ticket ---------- */

const ticket = document.querySelector('.ticket');
const ticketSteps = [...ticket.querySelectorAll('.t-steps li')];
const ticketTimes = ticketSteps.map((li) => li.querySelector('time').textContent);
const ticketClock = ticket.querySelector('.t-clock');
const resolveButton = ticket.querySelector('[data-action="resolve"]');
const toMinutes = (time) => time.split(':').map(Number).reduce((h, m) => h * 60 + m);
const clockText = (minutes) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
let replayId = 0;

function setTicketClosed(closed) {
  ticket.classList.toggle('closed', closed);
  ticket.querySelector('.t-state').textContent = closed ? 'Resolved' : 'Open';
  resolveButton.textContent = closed ? 'Reopen the ticket' : 'Close the ticket';
}

async function replayTicket() {
  const id = ++replayId;
  setTicketClosed(false);
  ticketSteps.forEach((li) => li.classList.add('pending'));
  let clock = toMinutes(ticketTimes[0]);
  ticketClock.textContent = clockText(clock);
  await wait(300);
  for (const [i, li] of ticketSteps.entries()) {
    const target = toMinutes(ticketTimes[i]);
    while (clock < target) {
      if (id !== replayId) return;
      clock = Math.min(target, clock + Math.max(1, Math.ceil((target - clock) / 8)));
      ticketClock.textContent = clockText(clock);
      await wait(40);
    }
    if (id !== replayId) return;
    li.classList.remove('pending');
    await wait(550);
  }
}

resolveButton.addEventListener('click', () => {
  replayId += 1;
  ticketSteps.forEach((li) => li.classList.remove('pending'));
  ticketClock.textContent = ticketTimes.at(-1);
  setTicketClosed(!ticket.classList.contains('closed'));
});
ticket.querySelector('[data-action="replay"]').addEventListener('click', replayTicket);

if (!reduced) {
  ticketSteps.forEach((li) => li.classList.add('pending'));
  const ticketWatcher = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    ticketWatcher.disconnect();
    replayTicket();
  }, { threshold: 0.4 });
  ticketWatcher.observe(ticket);
}

/* ---------- TalentScout: a screening chat ---------- */

const QUESTIONS = {
  Python: [
    'How would you find a memory leak in a long-running Python service?',
    'When would you choose a generator over building a list?',
  ],
  React: [
    'What makes a component re-render, and how would you stop the unnecessary ones?',
    'Where would you keep state that three distant components all need?',
  ],
  SQL: [
    'How would you find the second-highest salary in each department?',
    'A query got slow after the table hit 50 million rows. Where do you start?',
  ],
  Docker: [
    'Your image is 2 GB. How do you make it smaller?',
    'A container works locally but fails in CI. How do you narrow it down?',
  ],
  LLMs: [
    "How would you stop a RAG system from answering with something that isn't in its sources?",
    'How would you tell whether a prompt change made your agent better or worse?',
  ],
};

const chatLog = document.querySelector('.chat-log');
const asked = {};

function say(text, who) {
  const p = document.createElement('p');
  p.className = `msg ${who}`;
  p.textContent = text;
  chatLog.append(p);
  chatLog.scrollTop = chatLog.scrollHeight;
  return p;
}

for (const button of document.querySelectorAll('.chat-pick button')) {
  button.addEventListener('click', async () => {
    const tech = button.dataset.tech;
    const index = asked[tech] ?? 0;
    asked[tech] = index + 1;
    say(tech, 'me');
    const typing = say('TalentScout is typing…', 'bot typing');
    await wait(700);
    typing.remove();
    say(QUESTIONS[tech][index % QUESTIONS[tech].length], 'bot');
  });
}

/* ---------- Assistant: run the hero again ---------- */

document.querySelector('[data-action="rerun"]').addEventListener('click', () => {
  document.querySelector('.console').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  run(ANSWERS[0].ask, { type: true, loopBack: true });
  input.focus({ preventScroll: true });
});

/* ---------- Résumé: print it, fold it, fly it ---------- */

const printerStage = document.querySelector('.printer-stage');
const resumeLink = document.querySelector('.resume-link');
let printing = false;

async function printResume() {
  if (printing) return;
  if (reduced) {
    resumeLink.click();
    toast('Résumé downloaded. Check your downloads folder.');
    return;
  }
  printing = true;
  const printer = printerStage.querySelector('.printer');
  const printout = printerStage.querySelector('.printout');
  const sheet = printerStage.querySelector('.printout-sheet');
  const sheetLines = [...sheet.querySelectorAll('p')];
  const stamp = sheet.querySelector('.stamp-print');
  const plane = printerStage.querySelector('.plane');
  let skipped = false;
  const running = new Set();

  const play = (el, frames, options) => {
    const animation = el.animate(frames, { fill: 'forwards', ...options, duration: skipped ? 1 : options.duration, delay: skipped ? 0 : options.delay ?? 0 });
    running.add(animation);
    return animation.finished.catch(() => {});
  };
  const pause = (ms) => (skipped ? Promise.resolve() : wait(ms));
  const skip = (event) => {
    if (event.type === 'keydown' && event.key !== 'Escape') return;
    skipped = true;
    for (const animation of running) animation.finish();
  };

  printerStage.hidden = false;
  document.addEventListener('keydown', skip);
  printerStage.addEventListener('click', skip);
  sheetLines.forEach((line) => { line.style.opacity = 0; });

  await play(printerStage, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
  await play(printer, [{ transform: 'translateY(-160%)' }, { transform: 'translateY(8%)', offset: 0.75 }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)' });

  printer.classList.add('printing');
  const shake = skipped ? null : printer.animate(
    [{ transform: 'none' }, { transform: 'translate(-2px, 1px)' }, { transform: 'translate(2px, -1px)' }, { transform: 'none' }],
    { duration: 110, iterations: Infinity },
  );
  const feed = play(sheet, [{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 1900, easing: 'steps(22, end)' });
  sheetLines.forEach((line, i) => play(line, [{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: 200 + i * 200 }));
  await feed;
  shake?.cancel();
  printer.classList.remove('printing');

  await play(stamp, [{ opacity: 0, transform: 'rotate(-12deg) scale(2.6)' }, { opacity: 0.9, transform: 'rotate(-12deg) scale(1)' }], { duration: 280, easing: 'cubic-bezier(0.3, 1.6, 0.5, 1)' });
  play(printout, [{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 200 });
  await pause(500);

  play(printer, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-170%)', opacity: 0 }], { duration: 420, easing: 'ease-in' });
  await play(printout, [
    { transform: 'none', opacity: 1 },
    { transform: 'translateY(-6%) scaleY(0.45) rotate(-4deg)', opacity: 1, offset: 0.45 },
    { transform: 'translateY(-14%) scale(0.22, 0.12) rotate(-18deg)', opacity: 0 },
  ], { duration: 520, easing: 'ease-in' });

  resumeLink.click();
  await play(plane, [
    { opacity: 0, transform: 'translate(0, 0) rotate(-10deg) scale(0.4)' },
    { opacity: 1, transform: 'translate(0, 0) rotate(-10deg) scale(1)', offset: 0.1 },
    { transform: 'translate(-22vw, -10vh) rotate(-32deg) scale(1.05)', offset: 0.32 },
    { transform: 'translate(-30vw, 6vh) rotate(-200deg) scale(1)', offset: 0.5 },
    { transform: 'translate(-8vw, 14vh) rotate(-330deg) scale(0.95)', offset: 0.66 },
    { opacity: 1, transform: 'translate(75vw, -75vh) rotate(-380deg) scale(0.45)' },
  ], { duration: 1900, easing: 'cubic-bezier(0.45, 0, 0.4, 1)' });

  await play(printerStage, [{ opacity: 1 }, { opacity: 0 }], { duration: 250 });
  document.removeEventListener('keydown', skip);
  printerStage.removeEventListener('click', skip);
  for (const animation of printerStage.getAnimations({ subtree: true })) animation.cancel();
  sheetLines.forEach((line) => { line.style.opacity = ''; });
  printerStage.hidden = true;
  printing = false;
  toast('Résumé downloaded. Check your downloads folder.');
}

document.querySelector('[data-action="resume"]').addEventListener('click', printResume);

/* ---------- Contact ---------- */

document.querySelector('[data-action="copy"]').addEventListener('click', copyEmail);

// The contact box sends straight to Harsh's inbox through FormSubmit, no email app needed
const mailbox = document.querySelector('.mailbox');
const mailStatus = mailbox.querySelector('.mailbox-status');
const sendButton = mailbox.querySelector('.send');

mailbox.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(mailbox));
  if (data._honey) return;
  // Strip control characters and cap lengths before anything leaves the browser
  const clean = (value, max) => String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
  data.name = clean(data.name, 100);
  data.email = clean(data.email, 254);
  data.message = clean(data.message, 3000);
  // A light limit against spam: one message a minute, three per visit
  let sentLog = [];
  try { sentLog = JSON.parse(sessionStorage.getItem('sent') || '[]').filter((t) => typeof t === 'number'); } catch {}
  if (sentLog.length >= 3 || (sentLog.length && Date.now() - sentLog[sentLog.length - 1] < 60000)) {
    mailStatus.textContent = sentLog.length >= 3 ? 'That’s plenty for one visit. Email Harsh directly for more.' : 'Give it a minute before sending another.';
    return;
  }
  const checks = { name: data.name.trim().length > 1, email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()), message: data.message.trim().length > 4 };
  let firstBad = null;
  for (const [name, ok] of Object.entries(checks)) {
    const field = mailbox.querySelector(`[name="${name}"]`);
    field.closest('.fld').classList.toggle('bad', !ok);
    if (!ok && !firstBad) firstBad = field;
  }
  if (firstBad) {
    mailStatus.textContent = 'Add your name, a valid email and a short message.';
    firstBad.focus();
    return;
  }
  sendButton.disabled = true;
  sendButton.classList.add('flying');
  mailStatus.textContent = 'Sending…';
  try {
    const response = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name: data.name.trim(), email: data.email.trim(), message: data.message.trim(), _subject: `Portfolio message from ${data.name.trim()}`, _template: 'box', _captcha: 'false' }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || String(result.success) === 'false') throw new Error('not sent');
    try { sessionStorage.setItem('sent', JSON.stringify([...sentLog, Date.now()])); } catch {}
    mailbox.classList.add('sent');
    mailStatus.textContent = `Sent. Harsh will reply to ${data.email.trim()}.`;
    sendButton.querySelector('.send-label').textContent = 'Sent';
  } catch {
    sendButton.classList.remove('flying');
    sendButton.disabled = false;
    mailStatus.replaceChildren('That didn’t go through. ', Object.assign(document.createElement('a'), { href: `mailto:${EMAIL}`, textContent: 'Email Harsh directly' }), ' instead.');
  }
});
mailbox.addEventListener('input', (event) => event.target.closest('.fld')?.classList.remove('bad'));

/* ---------- Command palette ---------- */

const palette = document.querySelector('.palette');
const paletteInput = palette.querySelector('.palette-input');
const paletteList = palette.querySelector('.palette-list');
let paletteItems = [];
let paletteIndex = 0;
let paletteReturn = null;

function paletteCommands() {
  return [
    ...ANSWERS.map((a) => ({ label: a.ask, group: 'Ask', run: () => askAgent(a.ask) })),
    ...EXHIBITS.map(([id, name]) => ({ label: `Go to ${name}`, group: 'Jump', run: () => jumpTo(id) })),
    { label: 'Go to contact', group: 'Jump', keys: 'email hire', run: () => jumpTo('contact') },
    { label: 'Copy email address', group: 'Action', keys: 'contact mail', run: copyEmail },
    { label: 'Print my résumé', group: 'Action', keys: 'resume cv download pdf', run: printResume },
    { label: isWhite() ? 'Switch to purple' : 'Switch to white', group: 'Action', keys: 'theme mode dark light colour color purple white invert', run: toggleTheme },
    { label: 'Open the terminal', group: 'Action', keys: 'shell console cli command', run: openTerminal },
    {
      label: 'Write Harsh a note', group: 'Action', keys: 'message contact hire',
      run: () => { jumpTo('contact'); mailbox.querySelector('[name="name"]').focus({ preventScroll: true }); },
    },
  ];
}

function fuzzyScore(text, query) {
  const haystack = text.toLowerCase();
  const needle = query.toLowerCase();
  const at = haystack.indexOf(needle);
  if (at >= 0) return 100 - Math.min(at, 90);
  let position = 0;
  for (const char of needle) {
    position = haystack.indexOf(char, position);
    if (position < 0) return 0;
    position += 1;
  }
  return 10;
}

function renderPalette() {
  const query = paletteInput.value.trim();
  let items = paletteCommands();
  if (query) {
    const ranked = items
      .map((item) => ({ item, score: fuzzyScore(`${item.label} ${item.keys ?? ''}`, query) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score);
    const askItem = { label: `Ask the agent: “${query}”`, group: 'Agent', run: () => askAgent(query) };
    items = ranked.length && ranked[0].score > 10
      ? [...ranked.map(({ item }) => item), askItem]
      : [askItem, ...ranked.map(({ item }) => item)];
  }
  paletteItems = items;
  paletteIndex = 0;
  paletteList.replaceChildren(
    ...items.map((item, i) => {
      const li = document.createElement('li');
      li.id = `palette-option-${i}`;
      li.setAttribute('role', 'option');
      li.innerHTML = '<span class="label"></span><span class="group"></span>';
      li.querySelector('.label').textContent = item.label;
      li.querySelector('.group').textContent = item.group;
      li.addEventListener('click', () => runPaletteItem(i));
      li.addEventListener('pointermove', () => highlightPalette(i));
      return li;
    }),
  );
  highlightPalette(0);
}

function highlightPalette(index) {
  paletteIndex = index;
  [...paletteList.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === index)));
  const active = paletteList.children[index];
  if (active) {
    paletteInput.setAttribute('aria-activedescendant', active.id);
    active.scrollIntoView({ block: 'nearest' });
  }
}

function openPalette() {
  if (!palette.hidden) return;
  closeTerminal(false);
  paletteReturn = document.activeElement;
  palette.hidden = false;
  paletteInput.value = '';
  renderPalette();
  paletteInput.focus();
}

function closePalette(restore = true) {
  if (palette.hidden) return;
  palette.hidden = true;
  if (restore) paletteReturn?.focus?.();
}

function runPaletteItem(index) {
  const item = paletteItems[index];
  if (!item) return;
  closePalette(false);
  item.run();
}

paletteInput.addEventListener('input', renderPalette);
paletteInput.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    highlightPalette((paletteIndex + 1) % paletteItems.length);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    highlightPalette((paletteIndex - 1 + paletteItems.length) % paletteItems.length);
  } else if (event.key === 'Enter') {
    event.preventDefault();
    runPaletteItem(paletteIndex);
  } else if (event.key === 'Escape') {
    event.preventDefault();
    closePalette();
  } else if (event.key === 'Tab') {
    event.preventDefault();
  }
});
palette.addEventListener('click', (event) => {
  if (event.target === palette) closePalette();
});
document.querySelector('[data-action="palette"]').addEventListener('click', openPalette);

/* ---------- Terminal ---------- */

const terminal = document.querySelector('.terminal');
const termOut = terminal.querySelector('.term-out');
const termForm = terminal.querySelector('.term-line');
const termInput = terminal.querySelector('#term-in');
const termHistory = [];
let historyIndex = 0;
let terminalReturn = null;
let greeted = false;

const FILES = {
  'stack.md': 'Languages: TypeScript, JavaScript, Python, SQL, C++\nAI and agents: Claude API, OpenAI API, LangGraph, RAG, prompt engineering, tool use, agent harnesses\nFrontend: Next.js, React, Tailwind CSS, Radix UI, Motion, three.js\nBackend: Node.js, Hono, REST and OpenAPI, Zod, Better Auth, Resend\nData: Postgres (Neon), pgvector, Drizzle, Turso, Upstash Redis\nML: TensorFlow, Keras, scikit-learn, XGBoost, LightGBM, TensorRT, Hugging Face\nShipping: Vercel, Trigger.dev, Chrome extensions, Playwright, Vitest, Git',
  'stamp.md': 'Stamp (2026, live)\nRuns the DNS checks Gmail, Outlook and Yahoo make: SPF, DKIM, DMARC, MX, MTA-STS, BIMI, blocklists. Grades the domain and says what to fix.\nhttps://stamp-zeta-two.vercel.app',
  'realcheck.md': 'RealCheck (2026, Chrome extension, in store review)\nGrades product reviews from A to F on Amazon, Flipkart, Walmart, Myntra and more. Runs entirely in your browser.',
  'clypso.md': 'Clypso (building)\nYouTube video in, summary, key points, quotes, chapters, SEO and social posts out. The website is up; the product is still being built.\nhttps://clypso-eta.vercel.app',
  'treadle.md': 'Treadle (2026, UI concept)\nA product page for a foot pedal that runs AI agents while your foot is down. Concept. No pedal exists.\nhttps://treadle-pedal.vercel.app',
  'groovebox.md': 'Groovebox (building)\nA library of drum patterns you can play, change and export as MIDI or WAV. 36 patterns, 12 genres.',
  'losing-the-plot.md': 'Losing the Plot (2026, live)\nA playable essay in five chapters on how AI agents fail.\nhttps://vardhan.live/losing-the-plot/',
  'about.md': 'Harsh Vardhan Singh Chauhan\nPeople call him Harsh. Friends call him Vardhan.\nForward Deployed Engineer at InboxKit. Builds AI agents and gets them working for real customers.\nHaryana, India.',
  'now.md': NOW,
  'inboxkit.md': 'Forward Deployed Engineer, InboxKit (Apr 2026 to now, remote, Dubai)\n- The engineer enterprise customers work with when something breaks\n- Runs onboarding, implementation and the procedures behind them\n- Turns customer requirements into fixes and features',
  'arcflip.md': 'AI Research & Algorithm Intern, Arcflip (Dec 2025 to Feb 2026)\n- Built the core scoring engine for AI career matching\n- Python pipelines that kept data clean across agent workflows\n- Calibrated scores against reference profiles to cut drift',
  'research-assistant.md': 'Agentic AI Research Assistant (2025)\n- LangGraph agents that plan, search, analyse, reflect and write\n- Live web search through Serper.dev for cited reports\n- You used a scripted version of it at the top of this page',
  'krishi.md': 'Krishi Saahayak (2025)\n- CNN from scratch: 91.44%. Five-model ensemble: 99.55%\n- 38 crop disease classes, TensorRT, real-time Flask API\n- Became a paper accepted at ICICC-2026 (Springer)',
  'talentscout.md': 'TalentScout (2025)\n- Zephyr-7B screening bot that writes questions for each candidate\'s stack',
  'redditmind.md': 'RedditMind (building now)\n- Reads your subreddits overnight, writes a short morning briefing\n- Next.js, Trigger.dev, Claude API, Postgres with pgvector',
  'papers.md': '1. Automated Identification of Crop Diseases Using Deep Learning Frameworks. ICICC-2026, Springer. Accepted.\n2. Leveraging Digital Devices for Behavioral Health Assessment via ML. Springer, 2025. Published.\n3. A Cosmological Probe in a Theory of Higher-Order Gravity. Astronomy and Computing, Elsevier, 2025. Published.',
  'bennett.md': 'B.Tech, Computer Science (Data Science), Bennett University, 2022 to 2026\nCGPA 8.95',
  'contact.md': `Email: ${EMAIL}\nType "copy email" to copy it, or "sudo hire harsh".`,
};

const FILE_EXHIBITS = {
  'stamp.md': 'stamp', 'realcheck.md': 'realcheck', 'clypso.md': 'clypso', 'treadle.md': 'treadle', 'groovebox.md': 'groovebox', 'losing-the-plot.md': 'losing-the-plot',
  'inboxkit.md': 'inboxkit', 'arcflip.md': 'arcflip', 'research-assistant.md': 'assistant', 'krishi.md': 'krishi',
  'talentscout.md': 'talentscout', 'redditmind.md': 'redditmind', 'papers.md': 'papers', 'bennett.md': 'bennett', 'contact.md': 'contact',
};

const BANNER = [
  ' ██╗  ██╗██╗   ██╗',
  ' ██║  ██║██║   ██║',
  ' ███████║██║   ██║',
  ' ██╔══██║╚██╗ ██╔╝',
  ' ██║  ██║ ╚████╔╝ ',
  ' ╚═╝  ╚═╝  ╚═══╝  ',
].join('\n');

const HELP = [
  'help                 show this list',
  'ls                   list files',
  'cat <file>           print a file, e.g. cat krishi.md',
  'open <file>          jump to that exhibit on the page',
  'ask <question>       ask the agent, e.g. ask what has he shipped',
  'now                  what Harsh is doing right now',
  'whoami               who you are',
  'copy email           copy Harsh\'s email address',
  'resume               print the résumé',
  'theme purple|white   flip the colours',
  'sudo hire harsh      you know you want to',
  'clear                clear the screen',
  'exit                 close the terminal',
].join('\n');

const COMMANDS = ['help', 'ls', 'cat', 'open', 'ask', 'now', 'whoami', 'copy', 'resume', 'theme', 'sudo', 'clear', 'exit', 'history', 'pwd', 'date', 'echo'];

function print(text, className = '') {
  const block = document.createElement('div');
  if (className) block.className = className;
  block.textContent = text;
  termOut.append(block);
  termOut.scrollTop = termOut.scrollHeight;
}

function execute(raw) {
  const line = raw.trim();
  print(`visitor@harsh ~ % ${line}`, 'cmd');
  if (!line) return;
  termHistory.push(line);
  historyIndex = termHistory.length;
  const [command, ...args] = line.split(/\s+/);
  const rest = args.join(' ');
  const file = (name) => (FILES[name] ? name : FILES[`${name}.md`] ? `${name}.md` : null);

  switch (command.toLowerCase()) {
    case 'help':
      print(HELP);
      break;
    case 'ls':
      print([...Object.keys(FILES), 'resume.pdf'].join('   '));
      break;
    case 'cat': {
      if (!rest) { print('cat: which file? Try "ls".', 'err'); break; }
      if (rest === 'resume.pdf') { print('That one is binary. Try "resume" to print it.', 'dim'); break; }
      const name = file(rest);
      print(name ? FILES[name] : `cat: ${rest}: no such file. Try "ls".`, name ? '' : 'err');
      break;
    }
    case 'open': {
      const name = file(rest);
      if (!name || !FILE_EXHIBITS[name]) { print(`open: nothing on the page for "${rest}". Try "ls".`, 'err'); break; }
      closeTerminal(false);
      jumpTo(FILE_EXHIBITS[name]);
      break;
    }
    case 'ask':
      if (!rest) { print('ask: what should I ask? e.g. ask where is his research', 'err'); break; }
      closeTerminal(false);
      askAgent(rest);
      break;
    case 'now':
      print(NOW);
      break;
    case 'whoami':
      print('visitor. Harsh is in about.md. (People call him Harsh. Friends call him Vardhan.)');
      break;
    case 'pwd':
      print('/home/visitor');
      break;
    case 'date':
      print(new Date().toString());
      break;
    case 'echo':
      print(rest);
      break;
    case 'history':
      print(termHistory.map((h, i) => `${String(i + 1).padStart(3)}  ${h}`).join('\n'));
      break;
    case 'copy':
      if (/^e?mail$/i.test(rest)) { copyEmail(); print(`Copied ${EMAIL}`); } else print('copy: try "copy email".', 'err');
      break;
    case 'resume':
      print('Sending to the printer…', 'dim');
      closeTerminal(false);
      printResume();
      break;
    case 'theme':
      if (rest === 'purple' || rest === 'white') { setTheme(rest); print(`Theme set to ${rest}.`); } else print('theme: use "theme purple" or "theme white".', 'err');
      break;
    case 'sudo':
      if (/^hire\s+harsh$/i.test(rest)) {
        print('[sudo] password for visitor: ********', 'dim');
        print('Access granted. Opening your email app…');
        setTimeout(() => {
          const params = new URLSearchParams({ subject: "Let's talk about a role", body: 'Hi Harsh,\n\n' });
          location.href = `mailto:${EMAIL}?${params.toString().replace(/\+/g, '%20')}`;
        }, reduced ? 0 : 700);
      } else if (/^rm\b/.test(rest)) {
        print('Nice try. This portfolio is read-only.', 'err');
      } else {
        print('visitor is not in the sudoers file. This incident will be reported to Harsh.', 'err');
      }
      break;
    case 'rm':
      print('Nice try. This portfolio is read-only.', 'err');
      break;
    case 'cd':
      print("There's only ~ here.", 'dim');
      break;
    case 'clear':
      termOut.replaceChildren();
      break;
    case 'exit':
      closeTerminal();
      break;
    default:
      print(`command not found: ${command}. Type "help" for the list.`, 'err');
  }
}

function complete() {
  const value = termInput.value;
  const parts = value.split(/\s+/);
  const last = parts.at(-1);
  const pool = parts.length > 1 ? [...Object.keys(FILES), 'resume.pdf'] : COMMANDS;
  const options = pool.filter((option) => option.startsWith(last));
  if (options.length === 1) {
    parts[parts.length - 1] = options[0];
    termInput.value = `${parts.join(' ')}${parts.length === 1 ? ' ' : ''}`;
  } else if (options.length > 1) {
    print(options.join('   '), 'dim');
  }
}

function openTerminal() {
  if (!terminal.hidden) return;
  closePalette(false);
  terminalReturn = document.activeElement;
  terminal.hidden = false;
  if (!greeted) {
    greeted = true;
    print(BANNER, 'art');
    print("Harsh's portfolio, terminal edition. Type \"help\" to see what you can do.", 'dim');
  }
  termInput.focus();
}

function closeTerminal(restore = true) {
  if (terminal.hidden) return;
  terminal.hidden = true;
  if (restore) terminalReturn?.focus?.();
}

termForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const value = termInput.value;
  termInput.value = '';
  execute(value);
});

termInput.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') {
    event.preventDefault();
    complete();
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    historyIndex = Math.max(0, historyIndex - 1);
    termInput.value = termHistory[historyIndex] ?? '';
  } else if (event.key === 'ArrowDown') {
    event.preventDefault();
    historyIndex = Math.min(termHistory.length, historyIndex + 1);
    termInput.value = termHistory[historyIndex] ?? '';
  } else if (event.key === 'Escape') {
    event.preventDefault();
    closeTerminal();
  } else if (event.key === 'l' && event.ctrlKey) {
    event.preventDefault();
    termOut.replaceChildren();
  }
});

terminal.querySelector('.term-close').addEventListener('click', () => closeTerminal());
terminal.querySelector('.term-close').addEventListener('keydown', (event) => {
  if (event.key === 'Tab') {
    event.preventDefault();
    termInput.focus();
  }
});
terminal.addEventListener('click', (event) => {
  if (event.target === terminal) closeTerminal();
  else if (!window.getSelection()?.toString() && event.target.closest('.term-out')) termInput.focus();
});

/* ---------- Global shortcuts ---------- */

const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
if (!isMac) {
  document.querySelectorAll('.kbd-hint').forEach((kbd) => { kbd.textContent = 'Ctrl K'; });
}

document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (palette.hidden) openPalette();
    else closePalette();
    return;
  }
  if ((event.key === '`' || event.key === '~') && !isEditable(event.target) && palette.hidden && printerStage.hidden) {
    event.preventDefault();
    openTerminal();
  }
});

/* ---------- Start ---------- */

fitInput();
placeLoop();
/* ---------- The face: eyes that follow you, and miss you when you leave ---------- */

const logo = document.querySelector('.mark .logo');
const pupils = [...logo.querySelectorAll('.pupil')];
const eyes = [...logo.querySelectorAll('[data-eye]')];
const finePointer = matchMedia('(pointer: fine)').matches;

function lookAt(x, y) {
  const box = logo.getBoundingClientRect();
  const dx = x - (box.left + box.width / 2);
  const dy = y - (box.top + box.height * 0.44);
  const reach = Math.min(1, Math.hypot(dx, dy) / 240);
  const angle = Math.atan2(dy, dx);
  const shift = `translate(${(Math.cos(angle) * 3.6 * reach).toFixed(2)}px, ${(Math.sin(angle) * 4.6 * reach).toFixed(2)}px)`;
  pupils.forEach((pupil) => { pupil.style.transform = shift; });
}

function blink() {
  eyes.forEach((eye) => {
    eye.classList.remove('blink');
    eye.getBoundingClientRect();
    eye.classList.add('blink');
  });
}

if (!reduced) {
  let frame = 0;
  addEventListener('pointermove', (e) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => lookAt(e.clientX, e.clientY));
  });
  (function blinkLater() {
    setTimeout(() => { blink(); blinkLater(); }, 2500 + Math.random() * 3500);
  })();
  // Without a mouse, the eyes glance around on their own
  if (!finePointer) {
    setInterval(() => {
      const box = logo.getBoundingClientRect();
      lookAt(box.left + (Math.random() - 0.5) * 600, box.top + Math.random() * 400);
    }, 2200);
  }
}

const favicon = document.querySelector('#favicon');
const pageTitle = document.title;
const AWAY_TITLES = ['👀 Harsh Vardhan', '👀 Harsh is waiting'];
// Favicon frames: the eyes glance around, and blink now and then
// Favicon frames: the eyes glance around, and blink now and then
const faceIcon = (dx, dy, shut = false) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="1.5" y="1.5" width="61" height="61" rx="17" fill="#0E0F0C" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="3"/>` +
  (shut
    ? `<rect x="13" y="27" width="18" height="3.5" rx="1.75" fill="#fff"/><rect x="33" y="27" width="18" height="3.5" rx="1.75" fill="#fff"/>`
    : `<ellipse cx="22" cy="28" rx="9" ry="11" fill="#fff"/><ellipse cx="42" cy="28" rx="9" ry="11" fill="#fff"/>` +
      `<circle cx="${22 + dx}" cy="${28 + dy}" r="4.6" fill="#0E0F0C"/><circle cx="${42 + dx}" cy="${28 + dy}" r="4.6" fill="#0E0F0C"/>`) +
  `<rect x="21" y="45" width="22" height="5.5" rx="2.75" fill="#B6FF3B"/></svg>`);
const AWAY_ICONS = [faceIcon(-4, 0), faceIcon(-3, -4), faceIcon(4, -3), faceIcon(4, 2), faceIcon(0, 0, true), faceIcon(-2, 3)];
let awayTimer = 0;

document.addEventListener('visibilitychange', () => {
  clearInterval(awayTimer);
  if (document.hidden) {
    let tick = 0;
    const step = () => {
      favicon.href = AWAY_ICONS[tick % AWAY_ICONS.length];
      document.title = AWAY_TITLES[Math.floor(tick / 4) % AWAY_TITLES.length];
      tick += 1;
    };
    step();
    awayTimer = setInterval(step, 1100);
  } else {
    document.title = pageTitle;
    favicon.href = 'favicon.svg?v=20261109195653';
    blink();
  }
});

// The GitHub preview fills in live numbers the first time someone looks at it
const githubPeek = document.querySelector('.peek-github');
let githubLoaded = false;
async function loadGithub() {
  if (githubLoaded) return;
  githubLoaded = true;
  try {
    const [user, repos] = await Promise.all([
      fetch('https://api.github.com/users/Vardhan-Harsh07').then((r) => (r.ok ? r.json() : Promise.reject())),
      fetch('https://api.github.com/users/Vardhan-Harsh07/repos?sort=pushed&per_page=8').then((r) => (r.ok ? r.json() : Promise.reject())),
    ]);
    githubPeek.querySelector('[data-gh="repos"]').textContent = user.public_repos;
    const list = githubPeek.querySelector('[data-gh="recent"]');
    const projects = repos.filter((repo) => !repo.fork && !repo.name.endsWith('.github.io')).slice(0, 3);
    list.replaceChildren(...projects.map((repo) => Object.assign(document.createElement('li'), { textContent: repo.name })));
  } catch {
    // Keep the numbers baked into the page if GitHub is unreachable or rate-limited
  }
}
githubPeek.parentElement.addEventListener('pointerenter', loadGithub, { once: true });
githubPeek.parentElement.addEventListener('focusin', loadGithub, { once: true });

// Profile links lean toward the cursor
if (finePointer && !reduced) {
  document.querySelectorAll('[data-magnet]').forEach((link) => {
    link.addEventListener('pointermove', (e) => {
      const box = link.getBoundingClientRect();
      link.style.transform = `translate(${(e.clientX - box.left - box.width / 2) * 0.25}px, ${(e.clientY - box.top - box.height / 2) * 0.35}px)`;
    });
    link.addEventListener('pointerleave', () => { link.style.transform = ''; });
  });
}

/* ---------- Intro: plays once per visit, any click or key skips it ---------- */

const introDone = new Promise((resolve) => {
  const intro = document.querySelector('.intro');
  const finish = () => {
    root.classList.remove('intro-on');
    resolve();
  };
  if (!root.classList.contains('intro-on')) {
    root.classList.add('intro-ready');
    resolve();
    return;
  }
  try {
    sessionStorage.setItem('intro', '1');
  } catch {}
  let lifted = false;
  const lift = () => {
    if (lifted) return;
    lifted = true;
    root.classList.add('intro-ready');
    intro.classList.add('leave');
    setTimeout(finish, 760);
  };
  setTimeout(lift, 1700);
  intro.addEventListener('click', lift);
  addEventListener('keydown', lift, { once: true });
});

introDone.then(() => run(ANSWERS[0].ask, { type: true, loopBack: true }));



/* ---------- v2 motion: progress bar, cursor, reveals, decoding titles, tilt ---------- */

const progressBar = document.querySelector('.progress');
addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progressBar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
}, { passive: true });

const cursor = document.querySelector('.cursor');
if (finePointer && !reduced) {
  let cx = 0, cy = 0, tx = 0, ty = 0;
  addEventListener('pointermove', (e) => {
    tx = e.clientX; ty = e.clientY;
    cursor.classList.add('on');
    cursor.classList.toggle('big', !!e.target.closest('a, button, input, textarea, label, [role="tab"], [role="checkbox"], .pedal'));
  });
  addEventListener('pointerdown', () => cursor.classList.add('down'));
  addEventListener('pointerup', () => cursor.classList.remove('down'));
  document.addEventListener('pointerleave', () => cursor.classList.remove('on'));
  (function follow() {
    cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
    cursor.style.transform = `translate(${cx}px, ${cy}px)`;
    requestAnimationFrame(follow);
  })();
}

// Chapter titles decode from random glyphs, then settle
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=?';
function decode(el) {
  const final = el.textContent;
  let tick = 0;
  const timer = setInterval(() => {
    tick += 1;
    el.textContent = [...final].map((ch, i) => (ch === ' ' || i < tick / 1.6 ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join('');
    if (tick / 1.6 >= final.length) { clearInterval(timer); el.textContent = final; }
  }, 28);
}

// Phones skip the fly-in: on a quick scroll the cards would arrive late, in a stutter
const flyIn = !reduced && matchMedia('(min-width: 861px) and (pointer: fine)').matches;
if (!reduced) {
  if (flyIn) root.classList.add('reveal-ready');
  const revealer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      const siblings = el.parentElement ? [...el.parentElement.children].filter((c) => c.matches('.ex')) : [];
      el.style.transitionDelay = `${Math.max(0, siblings.indexOf(el)) * 110}ms`;
      el.classList.add('in');
      setTimeout(() => { el.style.transitionDelay = ''; el.classList.add('settled'); }, 1400);
      if (el.matches('.chapter-head')) decode(el.querySelector('h3'));
      revealer.unobserve(el);
    }
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.ex, .chapter-head, .edu').forEach((el) => revealer.observe(el));
}

// Cards tilt toward the cursor, with a glare that follows it
if (finePointer && !reduced) {
  document.querySelectorAll('.chapter .ex').forEach((card) => {
    if (getComputedStyle(card).backgroundColor === 'rgba(0, 0, 0, 0)') return;
    // Cards you play with stay flat, so they hold still under the pointer
    if (card.matches('.ex-groove, .ex-plot')) return;
    card.classList.add('tilt');
    card.append(Object.assign(document.createElement('span'), { className: 'tilt-glare' }));
    card.addEventListener('pointermove', (e) => {
      if (e.target.closest('input, textarea, .gb, .plot, .pedal, .chat, .weights, input[type="range"]')) return;
      const box = card.getBoundingClientRect();
      const px = (e.clientX - box.left) / box.width;
      const py = (e.clientY - box.top) / box.height;
      card.style.transform = `perspective(1100px) rotateX(${(0.5 - py) * 5}deg) rotateY(${(px - 0.5) * 6}deg)`;
      card.style.setProperty('--gx', `${px * 100}%`);
      card.style.setProperty('--gy', `${py * 100}%`);
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

/* ---------- More motion: click bursts, magnetic buttons, counting numbers, rising headings ---------- */

if (!reduced) {
  // A green ring bursts from wherever a button or link is pressed
  addEventListener('pointerdown', (e) => {
    if (!e.target.closest('button, a, [role="tab"], [role="checkbox"], .pedal')) return;
    const burst = document.createElement('span');
    burst.className = 'burst';
    burst.style.left = `${e.clientX}px`;
    burst.style.top = `${e.clientY}px`;
    document.body.append(burst);
    burst.addEventListener('animationend', () => burst.remove(), { once: true });
  });

  // Main buttons lean toward the cursor
  if (finePointer) {
    document.querySelectorAll('.ask button[type="submit"], .send, .mail, .btn-resume').forEach((button) => {
      button.addEventListener('pointermove', (e) => {
        const box = button.getBoundingClientRect();
        button.style.translate = `${(e.clientX - box.left - box.width / 2) * 0.18}px ${(e.clientY - box.top - box.height / 2) * 0.3}px`;
      });
      button.addEventListener('pointerleave', () => { button.style.translate = ''; });
    });
  }

  // Numbers count up the first time they come into view
  const counters = [...document.querySelectorAll('.acc-row b')];
  const countWatcher = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      countWatcher.unobserve(entry.target);
      const el = entry.target;
      const target = parseFloat(el.textContent);
      const start = performance.now();
      const tick = (now) => {
        const k = Math.min(1, (now - start) / 1400);
        el.textContent = `${(target * (1 - (1 - k) ** 3)).toFixed(2)}%`;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      el.closest('.acc-row').querySelector('.acc-bar i')?.classList.add('fill');
    }
  }, { threshold: 0.6 });
  counters.forEach((el) => countWatcher.observe(el));

  // Big headings rise letter by letter
  document.querySelectorAll('.desk-head h2, .contact h2').forEach((heading) => {
    const words = heading.textContent.split(' ');
    heading.setAttribute('aria-label', heading.textContent);
    heading.replaceChildren(...words.flatMap((word, w) => {
      const span = document.createElement('span');
      span.className = 'word';
      span.setAttribute('aria-hidden', 'true');
      [...word].forEach((ch, i) => {
        const letter = Object.assign(document.createElement('span'), { className: 'letter', textContent: ch });
        letter.style.setProperty('--d', `${(w * 4 + i) * 35}ms`);
        span.append(letter);
      });
      return w < words.length - 1 ? [span, document.createTextNode(' ')] : [span];
    }));
    new IntersectionObserver(([entry], observer) => {
      if (entry.isIntersecting) { heading.classList.add('risen'); observer.disconnect(); }
    }, { threshold: 0.4 }).observe(heading);
  });
}
