/* ============================================================
   计算机导论与程序设计 · 期中刷题舱
   纯前端、离线、无依赖。
   ============================================================ */
(() => {
  'use strict';

  const BANK = window.CYBERSEC_BANK;
  const IS_ONLINE = location.protocol === 'https:';
  const app = document.getElementById('app');
  if (!BANK) {
    app.innerHTML = '<div class="empty"><h3>题库加载失败</h3><p>请确认 data/questions.js 与 index.html 在同一目录下。</p></div>';
    return;
  }

  const META = BANK.meta;
  const QUESTIONS = BANK.questions;
  const QBY = new Map(QUESTIONS.map(q => [q.id, q]));
  const CHAPTERS = META.chapters;
  const PAPERS = META.papers;
  const TYPES = META.types;

  const STORE_KEY = 'csintro_quiz_store_v1';
  const SESSION_KEY = 'csintro_quiz_session_v1';

  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/>',
    shuffle: '<path d="M16 3h5v5"/><path d="m4 20 5.5-5.5"/><path d="M21 3 14 10"/><path d="M16 21h5v-5"/><path d="m4 4 5.5 5.5"/><path d="m15 15 6 6"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    bookmark: '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z"/>',
    play: '<path d="m8 5 11 7-11 7V5Z"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    upload: '<path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M5 3h14"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 15H6L5 6"/><path d="M10 11v6M14 11v6"/>',
    keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-5"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/><path d="M8 17h8"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    flag: '<path d="M4 22V4"/><path d="M4 4h11l-1 4 1 4H4"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
    light: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2Z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
    print: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M8.2 13.1 7 22l5-3 5 3-1.2-8.9"/>',
    calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/>'
  };

  const icon = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  const TYPE_LABEL = { judge: '判断', single: '单选', multi: '多选', fill: '填空', match: '匹配', term: '术语', short: '简答', calc: '计算', analysis: '分析', open: '开放' };
  const TYPE_FULL = { judge: '判断题', single: '单选题', multi: '多选题', fill: '填空题', match: '匹配题', term: '术语解释', short: '简答题', calc: '计算题', analysis: '分析题', open: '开放题' };
  const TYPE_COLOR = { judge: '#0ea5e9', single: '#0284c7', multi: '#6366f1', fill: '#0891b2', match: '#7c3aed', term: '#059669', short: '#d97706', calc: '#db2777', analysis: '#dc2626', open: '#64748b' };
  const SUBJECTIVE = new Set(['term', 'short', 'calc', 'analysis', 'open']);

  const escMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => escMap[c]);

  function supify(s) {
    return s
      .replace(/\^\(([^)]+)\)/g, '<sup>$1</sup>')
      .replace(/\^([A-Za-z0-9+\-]+)/g, '<sup>$1</sup>');
  }
  const fmt = s => supify(esc(s)).replace(/\n/g, '<br>');
  const fmtBlock = s => supify(esc(s));

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }

  function normalizeStore(s) {
    s = s && typeof s === 'object' ? s : {};
    return {
      version: 1,
      records: s.records && typeof s.records === 'object' ? s.records : {},
      wrong: s.wrong && typeof s.wrong === 'object' ? s.wrong : {},
      fav: s.fav && typeof s.fav === 'object' ? s.fav : {},
      notes: s.notes && typeof s.notes === 'object' ? s.notes : {},
      exams: s.exams && typeof s.exams === 'object' ? s.exams : {},
      days: s.days && typeof s.days === 'object' ? s.days : {},
      settings: Object.assign({
        theme: 'light',
        shuffleOptions: false,
        showTimer: true
      }, s.settings || {})
    };
  }

  let store = normalizeStore(readJSON(STORE_KEY, {}));
  let session = readJSON(SESSION_KEY, null);
  if (session && (!Array.isArray(session.ids) || !session.ids.length)) session = null;
  if (session) {
    session.ids = session.ids.filter(id => QBY.has(id));
    if (!session.ids.length) session = null;
    if (session && (!session.answers || typeof session.answers !== 'object')) session.answers = {};
  }

  function saveStore() { writeJSON(STORE_KEY, store); }
  function saveSession() { if (session) writeJSON(SESSION_KEY, session); else { try { localStorage.removeItem(SESSION_KEY); } catch (e) {} } }

  const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function markDay() {
    const k = todayKey();
    store.days[k] = (store.days[k] || 0) + 1;
    saveStore();
  }
  function streakDays() {
    let n = 0;
    const d = new Date();
    if (!store.days[todayKey(d)]) d.setDate(d.getDate() - 1);
    while (store.days[todayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function wrongIds() { return Object.keys(store.wrong).filter(id => store.wrong[id] && QBY.has(id)); }
  function favIds() { return Object.keys(store.fav).filter(id => store.fav[id] && QBY.has(id)); }
  function recordOf(id) { return store.records[id] || null; }
  function statusOf(id) {
    const r = recordOf(id);
    if (!r || !r.attempts) return 'new';
    if (r.lastScore >= 0.999) return 'good';
    if (r.lastScore > 0) return 'partial';
    return 'bad';
  }

  function recordResult(q, score) {
    if (!q) return;
    const r = store.records[q.id] || { attempts: 0, correct: 0, wrong: 0, best: 0, lastScore: 0, lastAt: 0 };
    r.attempts += 1;
    r.lastScore = Math.max(0, Math.min(1, score));
    r.lastAt = Date.now();
    r.best = Math.max(r.best || 0, r.lastScore);
    if (r.lastScore >= 0.999) r.correct += 1; else r.wrong += 1;
    store.records[q.id] = r;
    if (r.lastScore >= 0.999) store.wrong[q.id] = false;
    else store.wrong[q.id] = true;
    markDay();
    saveStore();
  }

  function chapterStats(ch) {
    const qs = QUESTIONS.filter(q => q.chapter === ch);
    const attempted = qs.filter(q => recordOf(q.id));
    const avg = attempted.length ? attempted.reduce((s, q) => s + (recordOf(q.id)?.lastScore || 0), 0) / attempted.length : 0;
    return { total: qs.length, attempted: attempted.length, avg, mastered: attempted.filter(q => (recordOf(q.id)?.lastScore || 0) >= 0.999).length };
  }
  function overall() {
    const ids = Object.keys(store.records).filter(id => QBY.has(id));
    const attempted = ids.length;
    const avg = attempted ? ids.reduce((s, id) => s + (store.records[id]?.lastScore || 0), 0) / attempted : 0;
    const mastered = ids.filter(id => (store.records[id]?.lastScore || 0) >= 0.999).length;
    const totalAttempts = ids.reduce((s, id) => s + (store.records[id]?.attempts || 0), 0);
    return { attempted, total: QUESTIONS.length, avg, mastered, totalAttempts, wrong: wrongIds().length };
  }
  function paperStats(pid) {
    const p = PAPERS.find(x => x.id === pid);
    if (!p) return { total: 0, attempted: 0, score: 0, max: 0 };
    const qs = p.sections.flatMap(s => s.ids).map(id => QBY.get(id)).filter(Boolean);
    const attempted = qs.filter(q => recordOf(q.id));
    const score = attempted.reduce((s, q) => s + q.points * (recordOf(q.id)?.lastScore || 0), 0);
    const max = attempted.reduce((s, q) => s + q.points, 0);
    return { total: qs.length, attempted: attempted.length, score, max };
  }

  // ---------------- 题目辅助 ----------------
  function optionsFor(q) {
    const arr = (q.options || []).slice();
    if (store.settings.shuffleOptions) arr.sort((a, b) => hashStr(q.id + a.key) - hashStr(q.id + b.key));
    return arr;
  }
  function matchRights(q) {
    const arr = Array.from(new Set((q.pairs || []).map(p => p.right)));
    if (store.settings.shuffleOptions) arr.sort((a, b) => hashStr(q.id + a) - hashStr(q.id + b));
    return arr;
  }
  function answerLabel(q, key) {
    const o = (q.options || []).find(x => x.key === key);
    return o ? `${key}. ${o.text}` : key;
  }
  function correctText(q) {
    if (q.type === 'judge') return q.answer === 'T' ? '正确' : '错误';
    if (q.type === 'single') return answerLabel(q, q.answer);
    if (q.type === 'multi') return q.answer.map(k => answerLabel(q, k)).join('；');
    if (q.type === 'fill') return (q.blanks || []).map((b, i) => `第${i + 1}空：${b.answers[0]}`).join('；');
    if (q.type === 'match') return (q.pairs || []).map(p => `${p.left} → ${p.right}`).join('；');
    return q.model || q.answer || '';
  }
  function answerSummary(q, a) {
    if (!a) return '未作答';
    if (q.type === 'judge') return a.value ? (a.value === 'T' ? '正确' : '错误') : '未作答';
    if (q.type === 'single') return a.value ? answerLabel(q, a.value) : '未作答';
    if (q.type === 'multi') return (a.value && a.value.length) ? a.value.map(k => answerLabel(q, k)).join('；') : '未作答';
    if (q.type === 'fill') return (a.value || []).map((v, i) => `第${i + 1}空：${v || '（空）'}`).join('；');
    if (q.type === 'match') return Object.keys(a.value || {}).map(k => `${k} → ${a.value[k] || '未选'}`).join('；');
    return (a.text || '').trim() || '未作答';
  }
  function hasAnswer(q, a) {
    if (!a) return false;
    if (q.type === 'judge' || q.type === 'single') return !!a.value;
    if (q.type === 'multi') return Array.isArray(a.value) && a.value.length > 0;
    if (q.type === 'fill') return Array.isArray(a.value) && a.value.some(v => String(v || '').trim());
    if (q.type === 'match') return a.value && Object.values(a.value).some(Boolean);
    return !!(a.text && a.text.trim());
  }
  function freshAnswer(q) {
    return {
      value: q.type === 'multi' ? [] : q.type === 'fill' ? Array((q.blanks || []).length).fill('') : q.type === 'match' ? {} : null,
      text: '',
      score: null,
      graded: false,
      revealed: false,
      self: null,
      detail: null,
      recorded: false
    };
  }
  function getAnswer(q) {
    if (!session) return freshAnswer(q);
    if (!session.answers[q.id]) session.answers[q.id] = freshAnswer(q);
    return session.answers[q.id];
  }

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/\s+/g, '')
      .replace(/[，。；：、,.；:!?！？'"“”‘’（）()\[\]【】<>《》]/g, '');
  }
  function blankOk(b, user) {
    const u = norm(user);
    if (!u) return false;
    const list = (b.answers || []).map(norm).filter(Boolean);
    if (list.includes(u)) return true;
    if (list.some(x => x.length >= 2 && u.includes(x))) return true;
    for (const group of (b.contains || [])) {
      if (group.every(k => u.includes(norm(k)))) return true;
    }
    return false;
  }
  function gradeObjective(q, a) {
    if (q.type === 'judge' || q.type === 'single') {
      return { score: a.value === q.answer ? 1 : 0, detail: { user: a.value, correct: q.answer } };
    }
    if (q.type === 'multi') {
      const u = (a.value || []).slice().sort().join(',');
      const c = q.answer.slice().sort().join(',');
      return { score: u === c ? 1 : 0, detail: { user: a.value, correct: q.answer } };
    }
    if (q.type === 'fill') {
      const detail = (q.blanks || []).map((b, i) => ({ ok: blankOk(b, (a.value || [])[i]), user: (a.value || [])[i] || '', expected: b.answers[0] }));
      const n = detail.length || 1;
      return { score: detail.filter(d => d.ok).length / n, detail };
    }
    if (q.type === 'match') {
      const detail = (q.pairs || []).map(p => ({ left: p.left, ok: a.value && a.value[p.left] === p.right, user: a.value ? a.value[p.left] : '', expected: p.right }));
      const n = detail.length || 1;
      return { score: detail.filter(d => d.ok).length / n, detail };
    }
    return { score: 0, detail: null };
  }

  // ---------------- 会话 ----------------
  function startSession(ids, opts = {}) {
    ids = ids.filter(id => QBY.has(id));
    if (!ids.length) { toast('没有可练习的题目'); return; }
    const doStart = () => {
      const answers = {};
      ids.forEach(id => { answers[id] = freshAnswer(QBY.get(id)); });
      session = {
        id: 's' + Date.now(),
        ids,
        idx: 0,
        answers,
        flagged: {},
        examMode: !!opts.examMode,
        title: opts.title || '练习',
        mode: opts.mode || 'practice',
        paperId: opts.paperId || null,
        startedAt: Date.now(),
        duration: opts.duration || null,
        deadline: opts.examMode && opts.duration ? Date.now() + opts.duration * 60000 : null,
        finished: false,
        review: false,
        result: null
      };
      saveSession();
      closeModal();
      nav('/practice');
      toast(opts.examMode ? '模考开始，注意时间' : '开始练习');
    };
    if (session && !session.finished && !session.review) {
      openConfirm('开始新的练习？', '当前有一次未完成的练习。开始新的练习会覆盖本次进度，原进度将不可恢复。', '开始新的', doStart, false);
    } else doStart();
  }

  function currentQ() {
    if (!session) return null;
    return QBY.get(session.ids[session.idx]) || null;
  }

  function saveAndRender() {
    saveSession();
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
  }

  function submitCurrent() {
    if (!session) return;
    const q = currentQ();
    if (!q) return;
    const a = getAnswer(q);
    if (session.examMode) { nextQuestion(); return; }
    if (SUBJECTIVE.has(q.type)) {
      if (!a.revealed) { a.revealed = true; saveAndRender(); return; }
      if (a.self == null) { toast('请先对照参考答案完成自评'); return; }
      nextQuestion();
      return;
    }
    if (!hasAnswer(q, a)) { toast('请先作答'); return; }
    if (a.graded) { nextQuestion(); return; }
    const g = gradeObjective(q, a);
    a.score = g.score;
    a.detail = g.detail;
    a.graded = true;
    if (!a.recorded) { recordResult(q, g.score); a.recorded = true; }
    saveAndRender();
    if (g.score >= 0.999) toast('回答正确', 'good');
    else if (g.score > 0) toast('部分正确，看看解析', '');
    else toast('答错了，已加入错题本', 'bad');
  }

  function selfGrade(qid, val) {
    const q = QBY.get(qid);
    if (!q || !session) return;
    const a = getAnswer(q);
    a.self = val;
    a.score = val;
    a.graded = true;
    a.revealed = true;
    if (!a.recorded) { recordResult(q, val); a.recorded = true; }
    saveSession();
    if (session.result) session.result = calculateResult(session.result.mode);
    saveSession();
    saveAndRender();
    toast(val >= 0.999 ? '已标记为掌握' : val > 0 ? '已标记为基本掌握' : '已标记为未掌握', val >= 0.999 ? 'good' : val > 0 ? '' : 'bad');
  }

  function nextQuestion() {
    if (!session) return;
    if (session.idx >= session.ids.length - 1) {
      if (session.examMode) { confirmExamSubmit(); return; }
      if (session.review) { nav('/result'); return; }
      finishPractice();
      return;
    }
    session.idx += 1;
    saveSession();
    nav('/practice');
    window.scrollTo(0, 0);
  }
  function prevQuestion() {
    if (!session || session.idx <= 0) return;
    session.idx -= 1;
    saveSession();
    render();
    window.scrollTo(0, 0);
  }
  function goQuestion(i) {
    if (!session) return;
    session.idx = Math.max(0, Math.min(session.ids.length - 1, i));
    saveSession();
    nav(session.review ? '/review' : '/practice');
    window.scrollTo(0, 0);
  }

  function hasPendingSubjective(mode) {
    if (!session) return 0;
    return session.ids.filter(id => {
      const q = QBY.get(id);
      return q && SUBJECTIVE.has(q.type) && getAnswer(q).self == null;
    }).length;
  }

  function calculateResult(mode = 'exam') {
    if (!session) return null;
    let score = 0, max = 0, correct = 0, graded = 0, answered = 0;
    const bySection = {};
    for (const id of session.ids) {
      const q = QBY.get(id);
      if (!q) continue;
      const a = getAnswer(q);
      const isSub = SUBJECTIVE.has(q.type);
      if (hasAnswer(q, a)) answered++;
      const secName = session.paperId ? (q.paperSection || '试题') : (q.chapterName || '未分类');
      if (!bySection[secName]) bySection[secName] = { name: secName, score: 0, max: 0, count: 0, done: 0 };
      bySection[secName].count++;
      if (isSub) {
        if (mode === 'exam') {
          max += q.points; bySection[secName].max += q.points;
          if (a.self != null) {
            score += q.points * a.self; bySection[secName].score += q.points * a.self;
            graded++; bySection[secName].done++;
            if (a.self >= 0.999) correct++;
          }
        } else if (a.self != null) {
          max += q.points; score += q.points * a.self; bySection[secName].max += q.points; bySection[secName].score += q.points * a.self;
          graded++; bySection[secName].done++;
          if (a.self >= 0.999) correct++;
        }
      } else {
        if (mode === 'exam') {
          max += q.points; bySection[secName].max += q.points;
          const s = a.graded ? (a.score || 0) : 0;
          score += q.points * s; bySection[secName].score += q.points * s;
          if (a.graded) { graded++; bySection[secName].done++; }
          if (s >= 0.999) correct++;
        } else if (a.graded) {
          max += q.points; score += q.points * (a.score || 0); bySection[secName].max += q.points; bySection[secName].score += q.points * (a.score || 0);
          graded++; bySection[secName].done++;
          if ((a.score || 0) >= 0.999) correct++;
        }
      }
    }
    const percent = max > 0 ? Math.round((score / max) * 100) : 0;
    const timeUsed = session.submittedAt ? Math.max(1, Math.round((session.submittedAt - session.startedAt) / 1000)) : Math.max(1, Math.round((Date.now() - session.startedAt) / 1000));
    return { mode, score, max, percent, correct, graded, answered, total: session.ids.length, timeUsed, bySection: Object.values(bySection), pendingSubjective: hasPendingSubjective(mode), at: Date.now() };
  }

  function finishPractice() {
    if (!session) return;
    session.finished = true;
    session.submittedAt = Date.now();
    session.result = calculateResult('practice');
    saveSession();
    closeModal();
    nav('/result');
  }

  function confirmExamSubmit() {
    if (!session || !session.examMode) return;
    const unanswered = session.ids.filter(id => { const q = QBY.get(id); return q && !hasAnswer(q, getAnswer(q)); }).length;
    const pending = hasPendingSubjective('exam');
    openConfirm('确认交卷？',
      `${unanswered ? `还有 <b>${unanswered}</b> 道题未作答。` : '所有题目都已作答。'}${pending ? `<br>本科目有 <b>${pending}</b> 道主观题，交卷后需对照参考答案自评。` : ''}`,
      '交卷并查看结果', () => submitExam(false), false);
  }

  function submitExam(auto) {
    if (!session || !session.examMode) return;
    const mode = 'exam';
    for (const id of session.ids) {
      const q = QBY.get(id);
      if (!q) continue;
      const a = getAnswer(q);
      if (SUBJECTIVE.has(q.type)) continue;
      a.graded = true;
      if (!hasAnswer(q, a)) { a.score = 0; a.detail = null; continue; }
      const g = gradeObjective(q, a);
      a.score = g.score;
      a.detail = g.detail;
      if (!a.recorded) { recordResult(q, g.score); a.recorded = true; }
    }
    session.submittedAt = Date.now();
    session.finished = true;
    session.examMode = false;
    session.review = false;
    session.result = calculateResult(mode);
    if (session.paperId) {
      const pid = session.paperId;
      const prev = store.exams[pid] || { best: 0, attempts: 0 };
      store.exams[pid] = { best: Math.max(prev.best || 0, session.result.percent), last: session.result.percent, attempts: (prev.attempts || 0) + 1, at: Date.now() };
      saveStore();
    }
    saveSession();
    closeModal();
    nav('/result');
    toast(auto ? '时间到，已自动交卷' : '已交卷', auto ? 'bad' : 'good');
  }

  function startReview() {
    if (!session) return;
    session.review = true;
    session.examMode = false;
    session.finished = true;
    session.idx = 0;
    saveSession();
    nav('/review');
    window.scrollTo(0, 0);
  }

  function exitReview() {
    if (!session) return;
    session.review = false;
    saveSession();
    nav('/result');
  }

  // ---------------- 路由 ----------------
  let route = { path: '/home', parts: [], query: new URLSearchParams() };
  let pendingConfirm = null;

  function parseRoute() {
    const raw = (location.hash || '#/home').replace(/^#/, '');
    const [p, qs] = raw.split('?');
    const parts = p.split('/').filter(Boolean);
    return { path: '/' + parts.join('/'), parts, query: new URLSearchParams(qs || '') };
  }
  function nav(path) {
    if (location.hash === '#' + path) { render(); return; }
    location.hash = path;
  }

  function pageTitle() {
    const p = route.parts[0] || 'home';
    if (p === 'chapter') { const c = CHAPTERS.find(x => String(x.id) === route.parts[1]); return c ? c.name : '章节练习'; }
    if (p === 'type') { const t = TYPES.find(x => x.id === route.parts[1]); return t ? t.name : '题型专项'; }
    if (p === 'paper') { const x = PAPERS.find(y => y.id === route.parts[1]); return x ? x.short : '历年真题'; }
    return ({
      home: '复习总览', chapters: '章节练习', types: '题型专项', papers: '历年真题', practice: '答题', review: '逐题解析',
      result: '练习结果', wrong: '错题本', favorites: '收藏夹', stats: '学习统计', settings: '设置', about: '关于本站', random: '随机模考'
    })[p] || '页面未找到';
  }

  function breadcrumb() {
    const p = route.parts[0] || 'home';
    const base = [{ label: '首页', href: '#/home' }];
    if (p === 'home') return base;
    const map = { chapters: '章节练习', types: '题型专项', papers: '历年真题', practice: '答题', review: '逐题解析', result: '练习结果', wrong: '错题本', favorites: '收藏夹', stats: '学习统计', settings: '设置', about: '关于本站', random: '随机模考' };
    if (p === 'chapter') return [...base, { label: '章节练习', href: '#/chapters' }, { label: pageTitle() }];
    if (p === 'type') return [...base, { label: '题型专项', href: '#/types' }, { label: pageTitle() }];
    if (p === 'paper') return [...base, { label: '历年真题', href: '#/papers' }, { label: pageTitle() }];
    return [...base, { label: map[p] || '页面' }];
  }

  function topbar() {
    const crumbs = breadcrumb();
    const shown = crumbs.length > 1 ? crumbs.slice(0, -1) : crumbs;
    return `<header class="topbar">
      <a class="top-logo" href="#/home" title="首页">${icon('shield')}</a>
      <div class="topbar-left">
        <div class="crumb">${shown.map((c, i) => i === shown.length - 1 ? `<span>${esc(c.label)}</span>` : `<a href="${c.href}">${esc(c.label)}</a>${icon('chevron')}`).join('')}</div>
        <h1 class="page-title">${esc(pageTitle())}</h1>
      </div>
      <div class="top-actions">
        <button class="ai-top-btn" type="button" data-ai-open title="本地 Qwen 0.5B 助教">${icon('bot')}<span>AI 助教</span><i class="ai-status-dot" data-ai-dot></i></button>
        <button class="search-trigger" data-action="open-search" title="搜索题目（Ctrl+K）">${icon('search')}<span class="st-text">搜索题目、知识点</span><span class="st-k"><kbd>Ctrl</kbd> <kbd>K</kbd></span></button>
        <button class="icon-btn" data-action="random20" title="随机 20 题">${icon('shuffle')}</button>
        <button class="icon-btn" data-action="toggle-theme" title="切换深色/浅色">${icon(store.settings.theme === 'dark' ? 'sun' : 'moon')}</button>
        <button class="icon-btn" data-action="open-help" title="快捷键（?）">${icon('keyboard')}</button>
      </div>
    </header>`;
  }

  function sidebar() {
    const p = route.parts[0] || 'home';
    const o = overall();
    const active = {
      home: p === 'home',
      chapters: p === 'chapters' || p === 'chapter',
      types: p === 'types' || p === 'type',
      papers: p === 'papers' || p === 'paper',
      random: p === 'random',
      wrong: p === 'wrong',
      favorites: p === 'favorites',
      stats: p === 'stats',
      settings: p === 'settings',
      about: p === 'about'
    };
    const navItem = (key, href, ico, label, extra = '') => `<a class="nav-item ${active[key] ? 'active' : ''}" href="${href}" ${key === 'random' ? 'data-action="open-random"' : ''}>${icon(ico)}<span class="n-label">${label}</span>${extra}</a>`;
    const wrongN = wrongIds().length;
    return `<aside class="sidebar">
      <a class="brand" href="#/home">
        <span class="brand-mark">${icon('shield')}</span>
        <span class="brand-text"><b>计导刷题舱</b><span>CS // QUIZ</span></span>
      </a>
      <div class="side-scroll">
        <div class="nav-label">Overview</div>
        ${navItem('home', '#/home', 'home', '首页')}
        <button class="nav-item nav-ai" type="button" data-ai-open>${icon('bot')}<span class="n-label">AI 助教</span><span class="ai-badge">0.5B</span></button>
        ${navItem('chapters', '#/chapters', 'layers', '章节练习')}
        ${navItem('types', '#/types', 'grid', '题型专项')}
        ${navItem('papers', '#/papers', 'file', '历年真题')}
        ${navItem('random', '#/random', 'shuffle', '随机模考')}
        <div class="nav-label">Workspace</div>
        ${navItem('wrong', '#/wrong', 'alert', '错题本', `<span class="n-badge ${wrongN ? '' : 'zero'}">${wrongN}</span>`)}
        ${navItem('favorites', '#/favorites', 'star', '收藏夹')}
        ${navItem('stats', '#/stats', 'chart', '学习统计')}
        <div class="nav-label">System</div>
        ${navItem('settings', '#/settings', 'settings', '设置')}
        ${navItem('about', '#/about', 'info', '关于本站')}
      </div>
      <div class="side-foot">
        <div class="side-progress">
          <div class="sp-row"><span>题库总进度</span><b>${o.attempted}/${o.total}</b></div>
          <div class="side-bar"><i style="width:${o.total ? Math.round(o.attempted / o.total * 100) : 0}%"></i></div>
        </div>
        <div class="side-hint"><kbd>Ctrl</kbd><kbd>K</kbd><span>搜索</span><span style="margin-left:auto">v1.0</span></div>
      </div>
    </aside>`;
  }

  function footer() {
    return `<footer class="site-foot"><span>计算机导论与程序设计 · 期中刷题舱 · 离线可用</span><span class="mono">${META.total} QUESTIONS · 2021/2023/2024 PAPERS · NO NETWORK</span></footer>`;
  }

  function renderShell(content) {
    app.innerHTML = `${sidebar()}<div class="main">${topbar()}<main class="content"><div class="page-enter">${content}</div></main>${footer()}</div>`;
    window.scrollTo(0, 0);
    startTimer();
  }

  // ---------------- 页面：首页 ----------------
  function hero(o) {
    const pct = o.total ? Math.round(o.attempted / o.total * 100) : 0;
    const acc = Math.round(o.avg * 100);
    const resume = (session && !session.finished) ? `<div class="resume">
      <div class="r-icon">${icon('play')}</div>
      <div class="r-main"><b>继续上次练习</b><span>${esc(session.title)} · 第 ${session.idx + 1}/${session.ids.length} 题</span></div>
      <div class="progress" style="width:170px"><i style="width:${Math.round((session.idx + 1) / session.ids.length * 100)}%"></i></div>
      <button class="btn primary sm" data-action="resume">继续</button>
    </div>` : '';
    return `${resume}<section class="hero">
      <div class="hero-grid">
        <div class="hero-main">
          <span class="eyebrow">BUPT · 计算机导论与程序设计 · 期中复习</span>
          <h1>把期中考点，<br><em>刷成肌肉记忆。</em></h1>
          <p class="lead">依据 chapter1–3 知识地图与 2021/2023/2024 四套期中真题整理。<b>${META.total} 道题</b>覆盖 10 种题型，每道真题都保留原卷题号；答完立刻看解析，错题自动归档。${IS_ONLINE ? '<br><span style="color:#fbbf24;font-weight:600">当前是 GitHub Pages 在线版：题库、判分、错题本可用；本地 Qwen AI 需下载完整 AI 版在电脑运行。</span>' : ''}</p>
          <div class="hero-actions">
            <button class="btn primary lg" data-action="smart-start">${icon('zap')} 开始今日训练</button>
            <a class="btn ghost lg" href="#/papers">${icon('file')} 刷整卷真题</a>
            <a class="btn ghost lg" href="#/chapters">${icon('layers')} 按章节补漏</a>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><b>${META.total}</b><span>题库总量</span></div>
            <div class="hero-stat"><b>${PAPERS.length}</b><span>套期中真题</span></div>
            <div class="hero-stat"><b>${TYPES.length}</b><span>种题型</span></div>
            <div class="hero-stat"><b>${acc}%</b><span>当前平均得分率</span></div>
          </div>
        </div>
        <div class="hero-side">
          <div class="ring" style="--p:${pct}"><div class="ring-inner"><b>${pct}%</b><span>题库进度</span></div></div>
          <div class="side-note">已练 <b>${o.attempted}</b> 题 · 掌握 <b>${o.mastered}</b> 题<br>错题 <b>${o.wrong}</b> 题 · 连续 <b>${streakDays()}</b> 天</div>
        </div>
      </div>
    </section>`;
  }

  function quickCard(iconName, title, desc, href, color, bg) {
    return `<a class="card clickable quick-card" href="${href}" style="--qc:${color};--qbg:${bg}">
      <div class="qc-icon">${icon(iconName)}</div>
      <div class="qc-arrow">${icon('arrowRight')}</div>
      <b>${title}</b><p>${desc}</p>
    </a>`;
  }

  function chapterRows() {
    return CHAPTERS.map(c => {
      const s = chapterStats(c.id);
      const pct = s.total ? Math.round(s.attempted / s.total * 100) : 0;
      const avg = s.attempted ? Math.round(s.avg * 100) : 0;
      return `<div class="chapter-row">
        <div class="ch-num" style="--ch:${c.color};--ch-soft:${c.color}18">${String(c.id).padStart(2, '0')}</div>
        <div class="ch-main"><b>${esc(c.name)}</b><span>${s.total} 题 · 已练 ${s.attempted}</span></div>
        <div class="ch-bar"><div class="progress"><i style="width:${pct}%"></i></div><div class="ch-meta"><span>${pct}% 进度</span><span>${avg}% 正确</span></div></div>
        <div class="ch-score"><b>${avg}%</b><span>得分率</span></div>
        <a class="ch-go" href="#/chapter/${c.id}" title="进入章节">${icon('arrowRight')}</a>
      </div>`;
    }).join('');
  }

  function paperLabel(p) {
    if (p.id === '2024T1') return '2024 理论 1';
    if (p.id === '2024T2') return '2024 理论 2';
    return p.id;
  }

  function paperCard(p) {
    const colors = { 2021: '#0ea5e9', 2023: '#8b5cf6', '2024T1': '#f59e0b', '2024T2': '#10b981' };
    const color = colors[p.id] || '#0284c7';
    const st = paperStats(p.id);
    const pct = st.total ? Math.round(st.attempted / st.total * 100) : 0;
    return `<div class="card paper-card">
      <div class="paper-top" style="--pbg:${color}14;--pc:${color}">
        <div class="pc-year">${paperLabel(p)} · MIDTERM</div>
        <h3>${esc(p.title)}</h3>
        <p>${p.count} 题 · 满分 ${p.total} 分 · ${p.duration} 分钟</p>
      </div>
      <div class="paper-body">
        <div class="paper-meta"><span>${p.sections.length} 个题型</span><span>已练 ${pct}%</span>${st.max ? `<span>得分 ${Math.round(st.score)}/${st.max}</span>` : ''}</div>
        <div class="progress mb12"><i style="width:${pct}%"></i></div>
        <div class="paper-actions">
          <a class="btn ghost sm" href="#/paper/${p.id}">查看试卷</a>
          <button class="btn primary sm" data-action="start-paper" data-pid="${p.id}" data-mode="exam">开始模考</button>
        </div>
      </div>
    </div>`;
  }

  function recentWrong() {
    const ids = wrongIds().sort((a, b) => (recordOf(b)?.lastAt || 0) - (recordOf(a)?.lastAt || 0)).slice(0, 4);
    if (!ids.length) return `<div class="empty" style="padding:28px 10px"><p class="mb0">暂无错题。开始练习后，答错的题会自动出现在这里。</p></div>`;
    return `<div class="q-list">${ids.map(id => questionRow(QBY.get(id), { compact: true })).join('')}</div>`;
  }

  function renderHome() {
    const o = overall();
    const counts = {
      paper: QUESTIONS.filter(q => q.paper).length,
      extra: QUESTIONS.filter(q => q.id.startsWith('x')).length
    };
    return `${hero(o)}
    <div class="grid grid-4 mt16">
      ${quickCard('layers', '章节练习', '按 8 个章节逐个击破，先补知识盲区。', '#/chapters', '#0284c7', '#e0f2fe')}
      ${quickCard('grid', '题型专项', '判断、单选、多选、填空、简答、计算…任选。', '#/types', '#6366f1', '#eef2ff')}
      ${quickCard('file', '历年真题', '2021/2023/2024 四套期中卷，逐题收录。', '#/papers', '#059669', '#ecfdf5')}
      ${quickCard('shuffle', '随机 20 题', '从全题库随机抽题，快速检验复习状态。', '#/random', '#d97706', '#fffbeb')}
    </div>
    ${session && !session.finished ? `<div class="card pad mt16 between" style="border-color:color-mix(in srgb,var(--brand) 26%,var(--line))"><div class="row"><span class="badge brand">上次练习</span><span class="small muted">${esc(session.title)} · ${session.idx + 1}/${session.ids.length}</span></div><button class="btn primary sm" data-action="resume">继续答题 ${icon('arrowRight')}</button></div>` : ''}
    <div class="grid grid-2 mt24" style="grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);align-items:start">
      <section class="card pad">
        <div class="section-head" style="margin-top:0"><div><h2>章节掌握度</h2><p>按课程讲次拆分，进度与最近一次得分率分开计算。</p></div><a class="more" href="#/chapters">全部章节 →</a></div>
        ${chapterRows()}
      </section>
      <section class="card pad">
        <div class="section-head" style="margin-top:0"><div><h2>错题回炉</h2><p>最近答错的题，优先处理。</p></div><a class="more" href="#/wrong">错题本 →</a></div>
        ${recentWrong()}
        <div class="section-head"><div><h2>题库构成</h2><p>真题全部收录，另配课件例题与拓展题。</p></div></div>
        <div class="row wrap" style="gap:7px">
          <span class="badge brand">真题 ${counts.paper}</span>
          <span class="badge">预测题 ${counts.extra}</span>
        </div>
        <div class="mt16" style="padding:12px 14px;border-radius:10px;background:var(--panel-2);border:1px dashed var(--line);font-size:11.5px;line-height:1.75;color:var(--muted)">
          <b style="color:var(--ink)">收录说明：</b>2021、2023、2024 理论1/理论2 四套卷的每一道题都可单独练习，也可以按整卷模考。2021 的递归/自动机题已标注“超纲/可不看”，但保留原题；2024 理论2 的算法题已拆成 5 个小问。
        </div>
      </section>
    </div>
    <div class="section-head"><div><h2>历年真题</h2><p>整卷计时模考，或按题拆开练。</p></div><a class="more" href="#/papers">全部试卷 →</a></div>
    <div class="grid grid-2">${PAPERS.map(paperCard).join('')}</div>
    <div class="section-head"><div><h2>建议复习路径</h2><p>从知识框架到整卷实战，四步走。</p></div></div>
    <div class="grid grid-4">
      ${[['01', '先过章节', '把 8 个章节的必考点过一遍，重点看函数、数据类型、算法设计。'], ['02', '专项突破', '按题型练习，多选和填空最容易丢分；主观题先列关键词再展开。'], ['03', '整卷模考', '按 2021→2023→2024 理论1→理论2 的顺序计时完成，训练答题节奏。'], ['04', '错题回炉', '只看错题与收藏，把“模糊”的题二次自评，直到能复述。']].map(([n, t, d]) => `<div class="card pad"><div class="mono" style="font-size:11px;color:var(--brand);letter-spacing:.1em">STEP ${n}</div><b style="display:block;margin:8px 0 5px;font-size:14px">${t}</b><p class="muted small" style="margin:0;line-height:1.7">${d}</p></div>`).join('')}
    </div>`;
  }

  // ---------------- 题目行 ----------------
  function questionRow(q, opts = {}) {
    if (!q) return '';
    const st = statusOf(q.id);
    const cls = st === 'good' ? 'good' : st === 'bad' ? 'bad' : st === 'partial' ? 'done' : '';
    return `<div class="q-row" data-action="start-one" data-id="${q.id}">
      <div class="qr-no">${opts.no || q.paperNo || ''}</div>
      <div class="qr-main">
        <div class="qr-stem">${fmt(q.stem).replace(/<br>/g, ' ')}</div>
        <div class="qr-sub"><span class="badge plain" style="height:18px;padding:0 5px;font-size:9.5px">${TYPE_LABEL[q.type]}</span><span>${esc(q.chapterName)}</span>${q.paper ? `<span>· ${q.paper} 真题</span>` : ''}${q.knowledge ? `<span>· ${esc(q.knowledge)}</span>` : ''}</div>
      </div>
      <span class="qr-status ${cls}"></span>
      <span class="qr-go">${icon('chevron')}</span>
    </div>`;
  }

  // ---------------- 页面：章节 ----------------
  function renderChapters() {
    return `<div class="page-head"><div><span class="eyebrow">Chapters / 01—08</span><h1>章节练习</h1><p>按知识模块组织。每章先做「全部题目」，再回到错题本巩固；进度与得分率会分别记录。</p></div><div class="head-actions"><button class="btn ghost" data-action="smart-start">${icon('zap')} 智能开始</button></div></div>
    <div class="grid grid-3">${CHAPTERS.map(c => {
      const s = chapterStats(c.id);
      const pct = s.total ? Math.round(s.attempted / s.total * 100) : 0;
      const avg = s.attempted ? Math.round(s.avg * 100) : 0;
      return `<div class="card clickable chapter-card" data-action="open-chapter" data-id="${c.id}" style="--ch:${c.color};--ch-soft:${c.color}18">
        <div class="cc-top"><div class="cc-num">${String(c.id).padStart(2, '0')}</div><div><h3>${esc(c.name)}</h3><p>${s.total} 题 · 已练 ${s.attempted} 题</p></div></div>
        <div class="cc-stats"><div><b>${avg}%</b><span>平均得分率</span></div><div><b>${s.mastered}</b><span>完全掌握</span></div><div><b>${s.total - s.attempted}</b><span>未练</span></div></div>
        <div class="cc-foot"><div class="progress"><i style="width:${pct}%"></i></div><span class="small muted mono">${pct}%</span></div>
      </div>`;
    }).join('')}</div>
    <div class="card pad mt24" style="background:linear-gradient(120deg,var(--brand-soft),transparent 60%),var(--panel)">
      <div class="between"><div><b style="font-size:14px">不知道该从哪章开始？</b><p class="muted small" style="margin:5px 0 0">先做一套 2023 真题摸底，系统会按得分率给出建议。也可以直接随机 20 题。</p></div><div class="row"><a class="btn ghost" href="#/paper/2023">看 2023 真题</a><button class="btn primary" data-action="random20">随机 20 题</button></div></div>
    </div>`;
  }

  function renderChapter(id) {
    const c = CHAPTERS.find(x => String(x.id) === String(id));
    if (!c) return notFound();
    const qs = QUESTIONS.filter(q => q.chapter === c.id);
    const s = chapterStats(c.id);
    const pct = s.total ? Math.round(s.attempted / s.total * 100) : 0;
    const avg = s.attempted ? Math.round(s.avg * 100) : 0;
    const types = Array.from(new Set(qs.map(q => q.type)));
    const points = Array.from(new Set(qs.map(q => q.knowledge).filter(Boolean)));
    return `<div class="page-head"><div><a class="small muted" href="#/chapters">← 返回章节</a><h1 style="margin-top:8px">${String(c.id).padStart(2, '0')} · ${esc(c.name)}</h1><p>${qs.length} 题 · 已练 ${s.attempted} 题 · 平均得分率 ${avg}% · 完全掌握 ${s.mastered} 题</p></div><div class="head-actions"><a class="btn ghost" href="#/chapters">${icon('layers')} 全部章节</a><button class="btn primary" data-action="start-chapter" data-id="${c.id}">${icon('play')} 开始本章</button></div></div>
    <div class="grid grid-2" style="grid-template-columns:minmax(0,1.4fr) minmax(0,.8fr);align-items:start">
      <section class="card pad">
        <div class="between mb12"><b style="font-size:14px">题目清单</b><span class="small muted">${qs.length} 题</span></div>
        <div class="q-list">${qs.map((q, i) => questionRow(q, { no: String(i + 1).padStart(2, '0') })).join('')}</div>
      </section>
      <aside>
        <div class="card pad">
          <div class="section-head" style="margin-top:0"><div><h2>本章概况</h2><p>Progress & knowledge</p></div></div>
          <div class="progress mb12"><i style="width:${pct}%"></i></div>
          <div class="between small muted mb16"><span>进度 ${pct}%</span><span>得分率 ${avg}%</span></div>
          <div class="qinfo" style="margin-top:0;padding-top:0;border-top:none">
            <div class="qi-row"><span>题目总数</span><b>${qs.length}</b></div>
            <div class="qi-row"><span>完全掌握</span><b>${s.mastered}</b></div>
            <div class="qi-row"><span>待复习</span><b>${s.total - s.mastered}</b></div>
            <div class="qi-row"><span>包含题型</span><b>${types.map(t => TYPE_LABEL[t]).join(' / ')}</b></div>
          </div>
        </div>
        <div class="card pad mt16">
          <div class="section-head" style="margin-top:0"><div><h2>知识点</h2><p>点击题目逐题练习</p></div></div>
          <div class="row wrap" style="gap:6px">${points.slice(0, 18).map(p => `<span class="badge plain" style="background:var(--panel-2)">${esc(p)}</span>`).join('')}</div>
        </div>
      </aside>
    </div>`;
  }

  // ---------------- 页面：题型 ----------------
  function renderTypes() {
    return `<div class="page-head"><div><span class="eyebrow">Question Types</span><h1>题型专项</h1><p>10 种题型全覆盖：判断、单选、多选、填空、匹配、术语解释、简答、计算、分析、开放。按题型集中训练，形成答题模板。</p></div></div>
    <div class="grid grid-3">${TYPES.map(t => {
      const qs = QUESTIONS.filter(q => q.type === t.id);
      const attempted = qs.filter(q => recordOf(q.id)).length;
      const pct = qs.length ? Math.round(attempted / qs.length * 100) : 0;
      return `<div class="card clickable type-card" data-action="open-type" data-id="${t.id}" style="--tc:${TYPE_COLOR[t.id]};--tbg:${TYPE_COLOR[t.id]}18">
        <div class="type-ico">${TYPE_LABEL[t.id]}</div>
        <div><b>${t.name}</b><span>${qs.length} 题 · 已练 ${attempted}</span></div>
        <div class="type-arrow">${icon('chevron')}</div>
      </div>`;
    }).join('')}</div>
    <div class="card pad mt24">
      <div class="between"><div><b style="font-size:14px">主观题怎么练？</b><p class="muted small" style="margin:5px 0 0;max-width:720px">术语、简答、计算、分析题采用「先自己写 → 对照参考答案 → 自评掌握度」的方式。系统不替代老师判卷，但会把自评结果计入统计和错题本。</p></div><span class="badge warn">自评模式</span></div>
    </div>`;
  }

  function renderType(type) {
    const t = TYPES.find(x => x.id === type);
    if (!t) return notFound();
    const qs = QUESTIONS.filter(q => q.type === t.id);
    const attempted = qs.filter(q => recordOf(q.id)).length;
    const pct = qs.length ? Math.round(attempted / qs.length * 100) : 0;
    return `<div class="page-head"><div><a class="small muted" href="#/types">← 返回题型</a><h1 style="margin-top:8px">${esc(t.name)}</h1><p>${qs.length} 题 · 已练 ${attempted} 题 · 覆盖 ${Array.from(new Set(qs.map(q => q.chapterName))).length} 个章节</p></div><div class="head-actions"><button class="btn primary" data-action="start-type" data-id="${t.id}">${icon('play')} 开始本类</button></div></div>
    <div class="card pad mb16"><div class="between"><span class="small muted">本类进度</span><span class="mono small">${pct}%</span></div><div class="progress mt8"><i style="width:${pct}%"></i></div></div>
    <div class="grid grid-2" style="grid-template-columns:minmax(0,1.4fr) minmax(0,.8fr);align-items:start">
      <section class="card pad"><div class="q-list">${qs.map((q, i) => questionRow(q, { no: String(i + 1).padStart(2, '0') })).join('')}</div></section>
      <aside class="card pad">
        <div class="section-head" style="margin-top:0"><div><h2>答题提示</h2><p>Type notes</p></div></div>
        <div class="small muted" style="line-height:1.9">${typeTip(type)}</div>
      </aside>
    </div>`;
  }

  function typeTip(type) {
    const tips = {
      judge: '先找绝对化表述（“所有”“一定”“绝对”），再核对定义中的限定条件。判断题通常考“是否”“能不能”“唯一性”。',
      single: '四个选项中只有一个最符合。注意“最主要”“最基本”“首先”等限定词，不要选“正确但不最符合”的项。',
      multi: '多选按全对计分。先排除明显错误项，再确认剩下的每一项都能在课件中找到依据；宁少选一个，不选没把握的。',
      fill: '按空作答，注意专业术语的准确写法。遇到“四要素”“五部分”“七阶段”这类题，先在草稿上列全再填。',
      match: '先配对最有把握的，再排除。先配对最有把握的，注意语言层次、常量类型、运算符等概念。',
      term: '术语解释按“是什么 + 关键属性 + 作用/例子”三句话组织，先给定义，再补充关键词。',
      short: '先列要点再展开，标序号。阅卷按点给分，关键词比篇幅重要；每题至少写 3～5 个要点。',
      calc: '写过程：数制转换/表达式求值/代码阅读都要写步骤；代码题先列变量值再给结果。',
      analysis: '算法设计按“原型—参数/返回值含义—实现—main 调用”作答；代码题先写思路再写代码。',
      open: '开放题没有唯一答案。结合课程知识点，给出具体、真实、有反思的内容；不要空泛。'
    };
    return tips[type] || '';
  }

  // ---------------- 页面：真题 ----------------
  function renderPapers() {
    return `<div class="page-head"><div><span class="eyebrow">Past Midterms / 2021 · 2023 · 2024</span><h1>历年真题</h1><p>四套期中卷逐题收录。建议先按题练习，再整卷计时模考；主观题交卷后对照参考答案自评。</p></div><div class="head-actions"><button class="btn ghost" data-action="open-help">${icon('keyboard')} 快捷键</button></div></div>
    <div class="grid grid-3">${PAPERS.map(paperCard).join('')}</div>
    <div class="card pad mt24">
      <div class="section-head" style="margin-top:0"><div><h2>真题使用建议</h2><p>Different ways to use the papers</p></div></div>
      <div class="grid grid-3">
        <div><b style="font-size:13px">① 按题练</b><p class="small muted" style="line-height:1.75;margin:5px 0 0">进入试卷后点任意题目，单题作答并立即看解析，适合第一轮查漏。</p></div>
        <div><b style="font-size:13px">② 整卷模考</b><p class="small muted" style="line-height:1.75;margin:5px 0 0">计时、不显示答案，交卷后统一判分；训练时间分配和答题节奏。</p></div>
        <div><b style="font-size:13px">③ 错题回炉</b><p class="small muted" style="line-height:1.75;margin:5px 0 0">模考后把错题加入错题本，隔天重做；主观题按关键词自评。</p></div>
      </div>
    </div>`;
  }

  function renderPaper(pid) {
    const p = PAPERS.find(x => x.id === pid);
    if (!p) return notFound();
    const st = paperStats(pid);
    return `<div class="paper-hero" data-mark="${p.id}">
      <div class="ph-top"><div><span class="eyebrow" style="color:#7dd3fc">${paperLabel(p)} · 期中真题</span><h1>${esc(p.title)}</h1><p>${esc(p.note)}</p></div><a class="btn ghost sm" href="#/papers" style="border-color:rgba(186,220,255,.25);color:#dbeafe">返回真题列表</a></div>
      <div class="ph-stats"><div><b>${p.count}</b><span>题目数</span></div><div><b>${p.total}</b><span>卷面总分</span></div><div><b>${p.duration}</b><span>建议时长 / 分钟</span></div><div><b>${p.sections.length}</b><span>题型数</span></div></div>
      <div class="ph-actions"><button class="btn primary" data-action="start-paper" data-pid="${p.id}" data-mode="exam">${icon('clock')} 开始整卷模考</button><button class="btn ghost" data-action="start-paper" data-pid="${p.id}" data-mode="practice">${icon('play')} 练习模式</button><button class="btn ghost" data-action="start-paper-wrong" data-pid="${p.id}">${icon('alert')} 只练本卷错题</button></div>
    </div>
    ${st.attempted ? `<div class="card pad mt16 between"><div><b style="font-size:13px">本卷进度</b><span class="small muted" style="margin-left:10px">已练 ${st.attempted}/${st.total} 题</span></div><span class="mono small muted">累计得分 ${Math.round(st.score)} / ${st.max}</span></div>` : ''}
    ${p.sections.map(sec => {
      const cq = sec.ids.map(id => QBY.get(id)).find(x => x && x.context);
      return `<section class="card section-block">
      <div class="section-title"><b>${esc(sec.name)}</b><span>${sec.ids.length} 题 · ${sec.points} 分</span></div>
      ${cq ? `<div class="paper-context">${cq.figure ? renderFigure(cq.figure) : ''}${fmt(cq.context)}</div>` : ''}
      <div class="paper-q-list">${sec.ids.map((id, i) => {
        const q = QBY.get(id); if (!q) return '';
        const stt = statusOf(q.id);
        const cls = stt === 'good' ? 'good' : stt === 'bad' ? 'bad' : stt === 'partial' ? 'done' : '';
        return `<div class="paper-q-row" data-action="start-one" data-id="${q.id}">
          <div class="pno">${esc(q.paperNo || String(i + 1))}</div>
          <div class="pq-main"><div class="pq-stem">${fmt(q.stem).replace(/<br>/g, ' ')}</div><div class="pq-meta"><span class="badge plain" style="height:18px;font-size:9.5px;padding:0 5px">${TYPE_LABEL[q.type]}</span><span class="small muted">${q.points} 分</span></div></div>
          <span class="qr-status ${cls}"></span>
        </div>`;
      }).join('')}</div>
    </section>`;
    }).join('')}`;
  }

  // ---------------- 页面：随机 ----------------
  function renderRandom() {
    return `<div class="page-head"><div><span class="eyebrow">Random Drill</span><h1>随机模考</h1><p>从 ${META.total} 道题中随机抽题。快速练习即时看解析；计时模考交卷后统一判分。</p></div></div>
    <div class="grid grid-3">
      ${[['20 题 · 快练', '约 15–20 分钟', '20', 'practice'], ['30 题 · 小测', '约 30 分钟', '30', 'exam'], ['50 题 · 模考', '约 60 分钟', '50', 'exam']].map(([t, d, n, mode]) => `<div class="card pad clickable" data-action="start-random" data-n="${n}" data-mode="${mode}"><div class="badge brand">${n} QUESTIONS</div><h3 style="margin:13px 0 5px;font-size:17px">${t}</h3><p class="muted small" style="margin:0 0 16px">${d} · 混合全部章节与题型</p><div class="row"><span class="small muted">建议模式：${mode === 'exam' ? '计时模考' : '即时解析'}</span><span style="margin-left:auto">${icon('arrowRight')}</span></div></div>`).join('')}
    </div>
    <div class="card pad mt24">
      <div class="between"><div><b style="font-size:14px">只想练客观题？</b><p class="muted small" style="margin:5px 0 0">排除术语、简答、计算、分析和开放题，适合碎片时间快速刷。</p></div><div class="row"><button class="btn ghost" data-action="start-random" data-n="20" data-mode="practice" data-objective="1">20 道客观题</button><button class="btn primary" data-action="start-random" data-n="40" data-mode="exam" data-objective="1">40 道客观题模考</button></div></div>
    </div>
    <div class="card pad mt16">
      <div class="section-head" style="margin-top:0"><div><h2>随机范围</h2><p>按章节控制抽题范围（默认全部）</p></div></div>
      <div class="row wrap">${CHAPTERS.map(c => `<label class="filter-chip" style="cursor:pointer"><input type="checkbox" class="rand-ch" value="${c.id}" checked style="accent-color:var(--brand)"> ${esc(c.short)}</label>`).join('')}</div>
    </div>`;
  }

  // ---------------- 页面：错题/收藏 ----------------
  function renderList(kind) {
    const isWrong = kind === 'wrong';
    let ids = isWrong ? wrongIds() : favIds();
    const q = (route.query.get('q') || '').trim().toLowerCase();
    if (q) ids = ids.filter(id => { const x = QBY.get(id); return (x.stem + ' ' + x.knowledge + ' ' + x.chapterName).toLowerCase().includes(q); });
    ids.sort((a, b) => (recordOf(b)?.lastAt || 0) - (recordOf(a)?.lastAt || 0));
    const title = isWrong ? '错题本' : '收藏夹';
    const desc = isWrong ? '答错或自评未掌握的题会自动归档；标记掌握后移出。' : '在答题页点书签收藏，方便二次复习。';
    return `<div class="page-head"><div><span class="eyebrow">${isWrong ? 'Review Queue' : 'Bookmarks'}</span><h1>${title} <span class="badge ${isWrong ? 'bad' : 'warn'}" style="vertical-align:middle;margin-left:6px">${ids.length}</span></h1><p>${desc}</p></div><div class="head-actions">${ids.length ? `<button class="btn primary" data-action="start-${isWrong ? 'wrong' : 'fav'}-all">${icon('play')} 全部重练</button>` : ''}${isWrong && ids.length ? `<button class="btn ghost" data-action="clear-wrong">${icon('trash')} 清空已掌握</button>` : ''}</div></div>
    <div class="filter-bar"><form class="row" data-search-form style="gap:7px;flex:1"><input class="list-search-input" placeholder="在本页筛选题目…" value="${esc(route.query.get('q') || '')}" data-list-search><button class="btn ghost sm" type="submit">筛选</button></form><span class="small muted">${ids.length} 题</span></div>
    ${ids.length ? `<div class="q-list">${ids.map((id, i) => {
      const x = QBY.get(id);
      return `<div class="q-row" data-action="start-one" data-id="${id}"><div class="qr-no">${String(i + 1).padStart(2, '0')}</div><div class="qr-main"><div class="qr-stem">${fmt(x.stem).replace(/<br>/g, ' ')}</div><div class="qr-sub"><span class="badge plain" style="height:18px;font-size:9.5px;padding:0 5px">${TYPE_LABEL[x.type]}</span><span>${esc(x.chapterName)}</span><span>· ${esc(x.source)}</span></div></div><button class="btn ghost sm" data-action="${isWrong ? 'master' : 'unfav'}" data-id="${id}">${isWrong ? '标记掌握' : '取消收藏'}</button></div>`;
    }).join('')}</div>` : `<div class="card empty"><div class="em-icon">${icon(isWrong ? 'check' : 'star')}</div><h3>${isWrong ? '错题本是空的' : '还没有收藏'}</h3><p>${isWrong ? '练习中答错或自评未掌握的题会自动进来。保持下去。' : '答题时点右上角的书签，就能把题收藏到这里。'}</p><a class="btn primary" href="#/home">去练习</a></div>`}`;
  }

  // ---------------- 页面：统计 ----------------
  function renderStats() {
    const o = overall();
    const acc = Math.round(o.avg * 100);
    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = todayKey(d);
      last7.push({ label: '日一二三四五六'[d.getDay()], date: k.slice(5), count: store.days[k] || 0 });
    }
    const max7 = Math.max(1, ...last7.map(x => x.count));
    const chapterVals = CHAPTERS.map(c => ({ c, s: chapterStats(c.id) }));
    const typeRows = TYPES.map(t => {
      const qs = QUESTIONS.filter(q => q.type === t.id);
      const done = qs.filter(q => recordOf(q.id));
      const avg = done.length ? done.reduce((s, q) => s + (recordOf(q.id)?.lastScore || 0), 0) / done.length : 0;
      return { t, total: qs.length, done: done.length, avg };
    });
    const recent = Object.keys(store.records).filter(id => QBY.has(id)).sort((a, b) => (store.records[b]?.lastAt || 0) - (store.records[a]?.lastAt || 0)).slice(0, 6);
    return `<div class="page-head"><div><span class="eyebrow">Learning Analytics</span><h1>学习统计</h1><p>只看自己的本地数据。统计口径：以每道题最近一次作答/自评结果为准。</p></div><div class="head-actions"><button class="btn ghost" data-action="export">${icon('download')} 导出进度</button></div></div>
    <div class="stat-cards">
      <div class="card stat-card"><div class="sc-top"><span>已练题目</span>${icon('target')}</div><b>${o.attempted}<span class="muted" style="font-size:13px;font-weight:400"> / ${o.total}</span></b><span class="sc-sub">题库覆盖率 ${Math.round(o.attempted / o.total * 100)}%</span></div>
      <div class="card stat-card"><div class="sc-top"><span>平均得分率</span>${icon('chart')}</div><b>${acc}%</b><span class="sc-sub">按最近一次结果平均</span></div>
      <div class="card stat-card"><div class="sc-top"><span>完全掌握</span>${icon('award')}</div><b>${o.mastered}</b><span class="sc-sub">最近一次得分 ≥ 100%</span></div>
      <div class="card stat-card"><div class="sc-top"><span>待复习错题</span>${icon('alert')}</div><b>${o.wrong}</b><span class="sc-sub">累计作答 ${o.totalAttempts} 次</span></div>
    </div>
    <div class="grid grid-2 mt16" style="grid-template-columns:minmax(0,1fr) minmax(0,1.1fr)">
      <section class="card pad">
        <div class="section-head" style="margin-top:0"><div><h2>题库覆盖</h2><p>练过的题 / 全部题</p></div></div>
        <div class="donut-wrap"><div class="donut" style="--p:${Math.round(o.attempted / o.total * 100)}"><div class="dn"><b>${Math.round(o.attempted / o.total * 100)}%</b><span>已覆盖</span></div></div><div class="donut-legend"><div class="dl-row"><i style="background:var(--brand)"></i>已练过<b>${o.attempted}</b></div><div class="dl-row"><i style="background:var(--good)"></i>完全掌握<b>${o.mastered}</b></div><div class="dl-row"><i style="background:var(--bad)"></i>待复习错题<b>${o.wrong}</b></div><div class="dl-row"><i style="background:var(--panel-3)"></i>尚未练习<b>${o.total - o.attempted}</b></div></div></div>
        <div class="section-head"><div><h2>近 7 天作答</h2><p>每天提交/自评的题次数</p></div></div>
        <div class="bars">${last7.map(x => `<div class="bar-col"><b>${x.count || ''}</b><div class="bar ${x.count ? '' : 'empty'}" style="height:${Math.max(4, Math.round(x.count / max7 * 82))}%"></div><span>${x.label}</span></div>`).join('')}</div>
      </section>
      <section class="card pad">
        <div class="section-head" style="margin-top:0"><div><h2>章节掌握</h2><p>进度与得分率</p></div></div>
        <div style="display:flex;flex-direction:column;gap:12px">${chapterVals.map(({ c, s }) => {
          const pct = s.total ? Math.round(s.attempted / s.total * 100) : 0;
          const avg = s.attempted ? Math.round(s.avg * 100) : 0;
          return `<div><div class="between small" style="margin-bottom:5px"><span><b style="color:var(--ink)">${esc(c.name)}</b></span><span class="mono" style="color:var(--muted)">${s.attempted}/${s.total} · ${avg}%</span></div><div class="progress thin"><i style="width:${pct}%"></i></div></div>`;
        }).join('')}</div>
      </section>
    </div>
    <div class="grid grid-2 mt16" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start">
      <section class="card pad"><div class="section-head" style="margin-top:0"><div><h2>题型得分率</h2><p>最近一次结果</p></div></div><div class="type-stat">${typeRows.map(r => `<div class="ts-row"><span class="ts-name">${r.t.name}</span><div class="progress thin"><i style="width:${Math.round(r.avg * 100)}%"></i></div><span class="ts-val">${Math.round(r.avg * 100)}% · ${r.done}/${r.total}</span></div>`).join('')}</div></section>
      <section class="card pad"><div class="section-head" style="margin-top:0"><div><h2>最近作答</h2><p>点击继续复习</p></div><a class="more" href="#/wrong">错题本 →</a></div>
        ${recent.length ? `<div class="q-list">${recent.map(id => questionRow(QBY.get(id))).join('')}</div>` : '<div class="empty" style="padding:30px"><p class="mb0">还没有作答记录，去首页开始第一题。</p></div>'}
      </section>
    </div>`;
  }

  // ---------------- 页面：设置/关于 ----------------
  function renderSettings() {
    return `<div class="page-head"><div><span class="eyebrow">Preferences</span><h1>设置</h1><p>所有数据仅保存在当前浏览器的 localStorage 中，不上传服务器。换设备前请先导出进度。</p></div></div>
    <div class="grid grid-2" style="grid-template-columns:minmax(0,1.3fr) minmax(0,.8fr);align-items:start">
      <section class="card pad">
        <div class="section-head" style="margin-top:0"><div><h2>显示与答题</h2><p>立即生效</p></div></div>
        <div class="setting-row"><div class="st-main"><b>深色主题</b><span>夜间复习时降低屏幕亮度刺激。</span></div><label class="switch"><input type="checkbox" data-setting="theme" ${store.settings.theme === 'dark' ? 'checked' : ''}><i></i></label></div>
        <div class="setting-row"><div class="st-main"><b>打乱选项顺序</b><span>每次渲染按题目稳定打乱，避免只记“选 C”。答案仍按选项键判定。</span></div><label class="switch"><input type="checkbox" data-setting="shuffleOptions" ${store.settings.shuffleOptions ? 'checked' : ''}><i></i></label></div>
        <div class="setting-row"><div class="st-main"><b>显示计时器</b><span>练习显示已用时间；模考显示剩余时间，时间到自动交卷。</span></div><label class="switch"><input type="checkbox" data-setting="showTimer" ${store.settings.showTimer ? 'checked' : ''}><i></i></label></div>
        <div class="section-head"><div><h2>数据管理</h2><p>备份、迁移或清空</p></div></div>
        <div class="row wrap"><button class="btn ghost" data-action="export">${icon('download')} 导出进度 JSON</button><label class="btn ghost import-label">${icon('upload')} 导入进度<input type="file" accept="application/json" data-import-file></label><button class="btn ghost" data-action="reset">${icon('trash')} 清空全部数据</button></div>
        <p class="small muted mt12" style="line-height:1.8">导出文件包含答题记录、错题、收藏、笔记与设置，不包含正在进行的模考计时。导入会覆盖当前数据，请谨慎操作。</p>
      </section>
      <aside>
        <div class="card pad"><div class="section-head" style="margin-top:0"><div><h2>快捷键</h2><p>练习页可用</p></div></div><div class="kbd-list"><div><span>搜索题目</span><span><kbd>Ctrl</kbd><kbd>K</kbd></span></div><div><span>选择选项</span><span><kbd>1</kbd>–<kbd>5</kbd></span></div><div><span>提交 / 下一题</span><span><kbd>Enter</kbd></span></div><div><span>上一题 / 下一题</span><span><kbd>←</kbd><kbd>→</kbd></span></div><div><span>收藏本题</span><span><kbd>B</kbd></span></div><div><span>查看参考答案</span><span><kbd>S</kbd></span></div><div><span>AI 助教</span><span><kbd>Ctrl</kbd><kbd>J</kbd></span></div><div><span>快捷键帮助</span><span><kbd>?</kbd></span></div></div></div>
        <div class="card pad mt16"><div class="section-head" style="margin-top:0"><div><h2>本地数据</h2><p>只在这台电脑上</p></div></div><div class="qinfo" style="margin:0;padding:0;border:none"><div class="qi-row"><span>已练题目</span><b>${overall().attempted}</b></div><div class="qi-row"><span>错题</span><b>${wrongIds().length}</b></div><div class="qi-row"><span>收藏</span><b>${favIds().length}</b></div><div class="qi-row"><span>本地记录</span><b class="mono">localStorage</b></div></div></div>
      </aside>
    </div>`;
  }

  function renderAbout() {
    return `<div class="page-head"><div><span class="eyebrow">About this project</span><h1>关于本站</h1><p>一个完全离线的《计算机导论与程序设计》期中复习工具，依据 chapter1–3 知识地图与四套真题整理。</p></div></div>
    <div class="about-grid">
      <section class="card pad">
        <div class="section-head" style="margin-top:0"><div><h2>题目来源</h2><p>${META.total} 道题 · 10 种题型</p></div></div>
        <div class="source-list">
          <div class="source-item"><div class="si-tag">P1</div><div><b>2021《计算导论与程序设计》期中考试</b><span>20 题 / 80 分：选择 10、填空 5、简答 5（含 check 函数 3 小问）。</span></div></div>
          <div class="source-item"><div class="si-tag">P2</div><div><b>2023 计算机导论与程序设计期中试卷</b><span>18 题 / 100 分：选择 10、简答 3、回文质数算法设计 5 小问。</span></div></div>
          <div class="source-item"><div class="si-tag">P3</div><div><b>2024 期中理论 1（选择题）</b><span>10 题 / 20 分：语言、数制、表达式、算法、函数、活动记录、循环。</span></div></div>
          <div class="source-item"><div class="si-tag">P4</div><div><b>2024 期中理论 2（主观题）</b><span>8 题 / 80 分：数据类型、栈区、ASCII、闰年 + gcd 算法设计。</span></div></div>
          <div class="source-item"><div class="si-tag">R</div><div><b>计导期中复习 · 知识点与真题对照</b><span>29 个考点、36 道历年真题分类、超纲题清单、考前 10 分钟速记。</span></div></div>
          <div class="source-item"><div class="si-tag">C1</div><div><b>chapter1 程序设计语言概述</b><span>语言层次、编译/解释、程序生成过程、数制与字符编码基础。</span></div></div>
          <div class="source-item"><div class="si-tag">C2</div><div><b>chapter2 数据、表达式、控制结构</b><span>数据类型、变量、运算符、输入输出、if/switch/循环。</span></div></div>
          <div class="source-item"><div class="si-tag">C3</div><div><b>chapter2.2 算法与 chapter3 函数</b><span>算法五特征、NS 图、迭代/穷举/素数/gcd、函数原型、参数传递、活动记录。</span></div></div>
          <div class="source-item"><div class="si-tag">X</div><div><b>原创预测题</b><span>按 29 个考点补充，覆盖判断、选择、多选、填空、匹配、术语、简答、计算、算法设计、开放题。</span></div></div>
        </div>
      </section>
      <aside>
        <div class="card pad"><div class="section-head" style="margin-top:0"><div><h2>使用说明</h2><p>How to use</p></div></div><div class="small muted" style="line-height:1.9">
          <p style="margin:0 0 9px"><b style="color:var(--ink)">双击 index.html 即可打开</b>，不需要服务器、不需要联网。Chrome / Edge / Firefox 新版均可。</p>
          <p style="margin:0 0 9px">整卷模考不显示答案；交卷后客观题自动判分，主观题对照参考答案自评。自评会计入统计。</p>
          <p style="margin:0 0 9px">答错或自评未掌握的题会进入错题本；标记“掌握”后移出。收藏夹用于标记重点题。</p>
          <p style="margin:0">进度保存在浏览器本地。清理浏览器数据会丢失，建议在「设置」里定期导出 JSON。</p>
        </div></div>
        <div class="card pad mt16"><div class="section-head" style="margin-top:0"><div><h2>声明</h2><p>Disclaimer</p></div></div><p class="small muted" style="line-height:1.8;margin:0">本站用于课程复习，不保证覆盖老师全部出题范围。真题题干按原卷/截图整理；2023 第 6 题的引号、2024 理论 1 的前缀表达式等排版歧义已在解析中说明。预测题与解析为原创整理，如与课堂讲授不一致，以任课教师和教材为准。</p></div>
        <div class="card pad mt16"><div class="qinfo" style="margin:0;padding:0;border:none"><div class="qi-row"><span>版本</span><b class="mono">1.0.0</b></div><div class="qi-row"><span>题目</span><b>${META.total}</b></div><div class="qi-row"><span>真题</span><b>${QUESTIONS.filter(q => q.paper).length}</b></div><div class="qi-row"><span>离线</span><b>是</b></div></div></div>
      </aside>
    </div>`;
  }


  // ---------------- 图示：基于口令的 Hash 认证 ----------------
  function renderFigure(name) {
    if (name !== 'password-auth') return '';
    return `<div class="auth-figure" role="img" aria-label="基于口令的哈希认证流程图">
      <div class="af-side af-client">
        <div class="af-title">客户端 A</div>
        <div class="af-node">输入明文口令</div>
        <div class="af-down">↓ Hash</div>
        <div class="af-node soft">口令哈希值</div>
        <div class="af-down">↓ 与随机数 r 再做 Hash</div>
        <div class="af-node accent">应答 = H(口令哈希, r)</div>
      </div>
      <div class="af-channel">
        <div class="af-pipe"><span>公开信道</span></div>
        <div class="af-msg up">提问：随机数 r →</div>
        <div class="af-msg down">← 应答 H(口令哈希, r)</div>
      </div>
      <div class="af-side af-server">
        <div class="af-title">认证系统 B</div>
        <div class="af-node soft">保存口令哈希值</div>
        <div class="af-down">↓ 生成随机数 r</div>
        <div class="af-node accent">计算应答1 = H(口令哈希, r)</div>
        <div class="af-compare">相等？ <b>Y</b> 通过 / <b>N</b> 拒绝</div>
      </div>
    </div>`;
  }

  // ---------------- 计时器 ----------------
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  function currentTimerText() {
    if (!session) return '00:00';
    if (session.examMode && session.deadline) return fmtTime(Math.max(0, Math.ceil((session.deadline - Date.now()) / 1000)));
    return fmtTime(Math.max(0, Math.floor((Date.now() - session.startedAt) / 1000)));
  }
  let timerId = null;
  let timerSaveAt = 0;
  function startTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
    if (!session || session.finished) return;
    const tick = () => {
      if (!session || session.finished) { clearInterval(timerId); timerId = null; return; }
      const el = document.getElementById('timerDisplay');
      const wrap = document.getElementById('timerWrap');
      if (session.examMode && session.deadline) {
        const remain = Math.max(0, Math.ceil((session.deadline - Date.now()) / 1000));
        if (el) el.textContent = fmtTime(remain);
        if (wrap) wrap.classList.toggle('warn', remain <= 300);
        if (remain <= 0) {
          clearInterval(timerId); timerId = null;
          submitExam(true);
          return;
        }
      } else if (el) {
        el.textContent = fmtTime(Math.max(0, Math.floor((Date.now() - session.startedAt) / 1000)));
      }
      if (Date.now() - timerSaveAt > 8000) { saveSession(); timerSaveAt = Date.now(); }
    };
    tick();
    timerId = setInterval(tick, 1000);
  }

  // ---------------- 练习页 ----------------
  function renderPractice() {
    if (!session) {
      return `<div class="card empty"><div class="em-icon">${icon('play')}</div><h3>还没有开始练习</h3><p>从章节、题型或真题进入，也可以先随机抽 20 题。</p><div class="row" style="justify-content:center"><a class="btn primary" href="#/chapters">按章节练习</a><button class="btn ghost" data-action="random20">随机 20 题</button></div></div>`;
    }
    if (session.finished && !session.review) {
      nav('/result');
      return '<div class="empty"><p>正在打开结果…</p></div>';
    }
    const q = currentQ();
    if (!q) return `<div class="card empty"><h3>题目不存在</h3><p>请返回首页重新开始。</p></div>`;
    const a = getAnswer(q);
    const isReview = !!session.review;
    const showFeedback = isReview ? true : (!session.examMode && (a.graded || (SUBJECTIVE.has(q.type) && a.revealed)));
    const locked = isReview || a.graded || session.finished;
    const exam = session.examMode && !session.finished;
    const pct = Math.round((session.idx + 1) / session.ids.length * 100);
    const title = isReview ? `${session.title} · 逐题解析` : exam ? `${session.title} · 模考` : session.title;
    return `<div class="practice-head">
      <button class="icon-btn" data-action="exit-session" title="退出">${icon('arrowLeft')}</button>
      <div class="practice-title"><div class="pt-kicker">${exam ? 'EXAM MODE' : isReview ? 'REVIEW' : 'PRACTICE'} <span style="color:var(--muted-2)">/</span> ${esc(q.chapterName)}</div><h1>${esc(title)}</h1></div>
      <div class="practice-tools">
        <button class="icon-btn ai-icon-btn" type="button" data-ai-open title="问 AI 助教">${icon('bot')}</button>
        ${store.settings.showTimer && !isReview ? `<span class="timer ${exam && session.deadline && (session.deadline - Date.now()) < 300000 ? 'warn' : ''}" id="timerWrap">${icon('clock')}<span id="timerDisplay">${currentTimerText()}</span></span>` : ''}
        <button class="icon-btn ${store.fav[q.id] ? 'is-fav' : ''}" data-action="toggle-fav" data-id="${q.id}" title="收藏本题">${icon('bookmark')}</button>
        <button class="icon-btn" data-action="open-help" title="快捷键">${icon('keyboard')}</button>
      </div>
    </div>
    ${exam ? `<div class="exam-banner">${icon('alert')}<span><b>模考模式：</b>提交前不显示答案；时间到自动交卷。主观题交卷后对照参考答案自评。</span></div>` : ''}
    <div class="practice-progress mb16"><span class="mono">${session.idx + 1} / ${session.ids.length}</span><div class="progress"><i style="width:${pct}%"></i></div><span>${pct}%</span></div>
    <div class="practice-layout">
      <section class="card qcard">
        <div class="qmeta">
          <span class="badge brand">${TYPE_FULL[q.type]}</span>
          <span class="badge">${esc(q.chapterName)}</span>
          <span class="badge ${q.difficulty >= 3 ? 'bad' : q.difficulty === 2 ? 'warn' : 'good'}">${'★'.repeat(q.difficulty)}${'☆'.repeat(3 - q.difficulty)}</span>
          <span class="badge plain">${q.points} 分</span>
          ${q.paper ? `<span class="badge warn">${q.paper} 真题</span>` : ''}
          <span class="q-index">${String(session.idx + 1).padStart(3, '0')} / ${String(session.ids.length).padStart(3, '0')}</span>
        </div>
        ${q.context ? `<div class="qcontext">${fmt(q.context)}${q.figure ? renderFigure(q.figure) : ''}</div>` : (q.figure ? renderFigure(q.figure) : '')}
        <div class="qstem"><p>${fmt(q.stem)}</p>${q.sub ? `<span class="sub">${fmt(q.sub)}</span>` : ''}</div>
        ${q.code ? `<pre class="q-code"><code>${esc(q.code)}</code></pre>` : ''}
        ${q.note ? `<div class="qnote">${icon('info')} ${fmt(q.note)}</div>` : ''}
        <div class="answer-area">${renderAnswerArea(q, a, locked, showFeedback, isReview, exam)}</div>
        ${showFeedback ? renderFeedback(q, a, isReview) : ''}
        ${renderActions(q, a, exam, isReview, locked, showFeedback)}
      </section>
      <aside class="qnav-card card">
        ${renderNavigator(isReview, exam)}
        ${renderQuestionInfo(q)}
        <div class="note-box"><label for="qnote">我的笔记（仅本地）</label><textarea id="qnote" data-note="${q.id}" placeholder="记下易错点、口诀…">${esc(store.notes[q.id] || '')}</textarea></div>
      </aside>
    </div>`;
  }

  function renderAnswerArea(q, a, locked, showFeedback, isReview, exam) {
    if (q.type === 'judge') {
      const T = { key: 'T', label: '正确', sub: '√ / True', icon: 'check' };
      const F = { key: 'F', label: '错误', sub: '× / False', icon: 'x' };
      return `<div class="answer-hint"><span>请判断下列说法是否正确</span><span>快捷键 <kbd>1</kbd> 正确 · <kbd>2</kbd> 错误</span></div><div class="judge-row">${[T, F].map(x => {
        const selected = a.value === x.key;
        let cls = selected ? 'selected' : '';
        if (showFeedback) {
          if (x.key === q.answer) cls = 'correct';
          else if (selected) cls = 'wrong';
        }
        return `<button class="judge-btn ${cls}" data-action="pick" data-key="${x.key}" ${locked ? 'disabled' : ''}><span class="j-ico">${icon(x.icon)}</span><b>${x.label}</b><small>${x.sub}</small></button>`;
      }).join('')}</div>`;
    }
    if (q.type === 'single' || q.type === 'multi') {
      const multi = q.type === 'multi';
      return `<div class="answer-hint"><span>${multi ? '选择所有正确选项' : '选择一个最符合的选项'}</span><span>快捷键 <kbd>1</kbd>–<kbd>${Math.min(9, (q.options || []).length)}</kbd></span></div><div class="options">${optionsFor(q).map(o => {
        const selected = multi ? (a.value || []).includes(o.key) : a.value === o.key;
        let cls = selected ? 'selected' : '';
        if (showFeedback) {
          const isCorrect = multi ? q.answer.includes(o.key) : q.answer === o.key;
          if (isCorrect) cls = 'correct';
          else if (selected) cls = 'wrong';
        }
        return `<button class="opt ${cls}" data-action="pick" data-key="${o.key}" ${locked ? 'disabled' : ''}><span class="key">${o.key}</span><span>${fmt(o.text)}</span><span class="opt-check">${icon('check')}</span></button>`;
      }).join('')}</div>`;
    }
    if (q.type === 'fill') {
      const val = Array.isArray(a.value) ? a.value : [];
      return `<div class="answer-hint"><span>按空填写，提交后逐空判定</span><span>共 ${(q.blanks || []).length} 空 · ${q.points} 分</span></div><div class="fill-list">${(q.blanks || []).map((b, i) => {
        const d = a.detail ? a.detail[i] : null;
        const cls = showFeedback && d ? (d.ok ? 'correct' : 'wrong') : '';
        return `<div class="fill-row"><span class="f-no">第 ${i + 1} 空</span><input class="${cls}" data-fill="${i}" value="${esc(val[i] || '')}" placeholder="填写答案…" ${locked ? 'disabled' : ''} autocomplete="off"><span class="f-mark">${showFeedback && d ? icon(d.ok ? 'check' : 'x') : ''}</span></div>`;
      }).join('')}</div>`;
    }
    if (q.type === 'match') {
      const rights = matchRights(q);
      return `<div class="answer-hint"><span>为左侧每一项选择对应的右侧项</span><span>共 ${(q.pairs || []).length} 组</span></div><div class="match-list">${(q.pairs || []).map((p, i) => {
        const d = a.detail ? a.detail[i] : null;
        const cls = showFeedback && d ? (d.ok ? 'correct' : 'wrong') : '';
        const val = a.value ? a.value[p.left] : '';
        return `<div class="match-row ${cls}"><span class="m-left">${esc(p.left)}</span><span class="m-arrow">${icon('arrowRight')}</span><select data-match="${esc(p.left)}" ${locked ? 'disabled' : ''}><option value="">请选择…</option>${rights.map(r => `<option value="${esc(r)}" ${val === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></div>`;
      }).join('')}</div>`;
    }
    const text = a.text || '';
    const modelShown = isReview || a.revealed;
    return `<div class="subjective-wrap"><div class="answer-hint"><span>先自己组织答案，再对照参考答案</span><span>建议 3–6 个要点</span></div>
      <textarea data-subjective placeholder="在这里作答…（可只写关键词和要点）" ${a.graded ? 'disabled' : ''}>${esc(text)}</textarea>
      <div class="subjective-tools"><span class="muted" data-count="${text.length}">${text.length} 字</span><span class="muted">·</span><span class="muted">主观题不自动判分，按要点自评</span></div>
      ${modelShown ? `<div class="model-box"><h4>参考答案 / 评分要点</h4><div class="model-text">${fmtBlock(q.model || q.answer || '')}</div>${q.explanation ? `<div class="fb-exp" style="margin-top:10px;padding-top:9px;border-top:1px dashed var(--line)">${fmt(q.explanation)}</div>` : ''}${renderSelfGrade(q, a)}</div>` : ''}
    </div>`;
  }

  function renderSelfGrade(q, a) {
    const opts = [[1, '掌握', 'good'], [0.5, '基本掌握', 'warn'], [0, '未掌握', 'bad']];
    return `<div class="self-grade"><span>自评：</span>${opts.map(([v, label, cls]) => `<button class="btn ${cls === 'good' ? 'good' : cls === 'warn' ? '' : 'bad'} sm ${a.self === v ? 'active' : ''}" data-action="self" data-score="${v}" data-id="${q.id}">${label}</button>`).join('')}<span style="margin-left:auto">自评会计入统计与错题本</span></div>`;
  }

  function renderFeedback(q, a, isReview) {
    if (SUBJECTIVE.has(q.type)) return '';
    const score = a.graded ? (a.score || 0) : 0;
    const cls = score >= 0.999 ? 'good' : score > 0 ? 'partial' : 'bad';
    const head = score >= 0.999 ? '回答正确' : score > 0 ? '部分正确' : (hasAnswer(q, a) ? '回答错误' : '本题未作答');
    let extra = '';
    if (q.type === 'fill' && a.detail) {
      extra = `<div class="fb-answer" style="margin-top:9px">${a.detail.map((d, i) => `<div style="display:flex;gap:8px;align-items:flex-start;padding:2px 0"><span style="color:${d.ok ? 'var(--good)' : 'var(--bad)'};flex:0 0 auto">${icon(d.ok ? 'check' : 'x')}</span><span>第 ${i + 1} 空：你的答案 <b>${esc(d.user || '（空）')}</b>，参考答案 <b>${esc(d.expected)}</b></span></div>`).join('')}</div>`;
    } else if (q.type === 'match' && a.detail) {
      extra = `<div class="fb-answer" style="margin-top:9px">${a.detail.map(d => `<div style="display:flex;gap:8px;align-items:flex-start;padding:2px 0"><span style="color:${d.ok ? 'var(--good)' : 'var(--bad)'};flex:0 0 auto">${icon(d.ok ? 'check' : 'x')}</span><span>${esc(d.left)} → 你的选择 <b>${esc(d.user || '未选')}</b>，正确 <b>${esc(d.expected)}</b></span></div>`).join('')}</div>`;
    } else {
      extra = `<div class="fb-answer"><b>正确答案：</b>${fmt(correctText(q))}</div>`;
    }
    return `<div class="feedback ${cls}">
      <div class="fb-head"><span class="fb-ico">${icon(score >= 0.999 ? 'check' : 'x')}</span><b>${head}</b><span class="fb-score">${Math.round(score * 100)}% · ${q.points} 分</span></div>
      <div class="fb-body">
        <p><b>你的作答：</b>${fmt(answerSummary(q, a))}</p>
        ${extra}
        ${q.explanation ? `<div class="fb-exp"><b>解析：</b>${fmt(q.explanation)}</div>` : ''}
        ${q.source ? `<div class="fb-exp">来源：${esc(q.source)}${q.knowledge ? ` · ${esc(q.knowledge)}` : ''}</div>` : ''}
        ${q.note ? `<div class="qnote" style="margin-top:9px">${fmt(q.note)}</div>` : ''}
      </div>
    </div>`;
  }

  function renderActions(q, a, exam, isReview, locked, showFeedback) {
    const last = session.idx >= session.ids.length - 1;
    const flagged = !!session.flagged[q.id];
    let main = '';
    if (isReview) {
      main = `<button class="btn primary" data-action="next">${last ? '返回结果' : '下一题'} ${icon('arrowRight')}</button>`;
    } else if (exam) {
      main = `<button class="btn primary" data-action="${last ? 'exam-submit' : 'next'}">${last ? '检查并交卷' : '保存并下一题'} ${icon('arrowRight')}</button>`;
    } else if (SUBJECTIVE.has(q.type)) {
      if (!a.revealed) main = `<button class="btn primary" data-action="reveal">${icon('light')} 查看参考答案</button>`;
      else if (a.self == null) main = `<button class="btn primary" data-action="next" disabled>请先完成自评</button>`;
      else main = `<button class="btn primary" data-action="next">${last ? '查看本次结果' : '下一题'} ${icon('arrowRight')}</button>`;
    } else if (!a.graded) {
      main = `<button class="btn primary" data-action="submit">${icon('check')} 提交答案</button>`;
    } else {
      main = `<button class="btn primary" data-action="next">${last ? '查看本次结果' : '下一题'} ${icon('arrowRight')}</button>`;
    }
    return `<div class="q-actions">
      <button class="btn ghost" data-action="prev" ${session.idx <= 0 ? 'disabled' : ''}>${icon('arrowLeft')} 上一题</button>
      <button class="btn ghost ${flagged ? 'is-flagged' : ''}" data-action="flag" data-id="${q.id}">${icon('flag')} ${flagged ? '已标记' : '标记'}</button>
      ${a.graded && !isReview && !exam ? `<button class="btn ghost" data-action="redo">${icon('refresh')} 重做</button>` : ''}
      <span class="spacer"></span>
      ${main}
    </div>`;
  }

  function renderNavigator(isReview, exam) {
    return `<div class="qnav-head"><b>答题卡</b><span>${session.idx + 1} / ${session.ids.length}</span></div>
      <div class="answer-grid">${session.ids.map((id, i) => {
        const qq = QBY.get(id); if (!qq) return '';
        const aa = getAnswer(qq);
        let cls = '';
        if (i === session.idx) cls += ' current';
        if (isReview || (!exam && aa.graded)) {
          if (aa.graded) {
            const s = aa.score || 0;
            if (s >= 0.999) cls += ' good'; else cls += ' bad';
          } else if (isReview) cls += ' answered';
        } else if (hasAnswer(qq, aa)) cls += ' answered';
        if (session.flagged[id]) cls += ' flagged';
        return `<button class="ag-btn${cls}" data-action="goto" data-i="${i}" title="${TYPE_LABEL[qq.type]} · ${esc(qq.knowledge)}">${i + 1}</button>`;
      }).join('')}</div>
      <div class="legend"><span><i class="done"></i>已答</span><span><i class="good"></i>正确</span><span><i class="bad"></i>错误</span><span><i class="flag"></i>标记</span></div>`;
  }

  function renderQuestionInfo(q) {
    return `<div class="qinfo">
      <div class="qi-row"><span>题型</span><b>${TYPE_FULL[q.type]}</b></div>
      <div class="qi-row"><span>章节</span><b>${esc(q.chapterName)}</b></div>
      <div class="qi-row"><span>知识点</span><b>${esc(q.knowledge)}</b></div>
      <div class="qi-row"><span>难度</span><b>${'★'.repeat(q.difficulty)}${'☆'.repeat(3 - q.difficulty)}</b></div>
      <div class="qi-row"><span>来源</span><b>${esc(q.source)}</b></div>
      ${q.paper ? `<div class="qi-row"><span>真题位置</span><b>${q.paper} · ${esc(q.paperSection || '')}${q.paperNo ? ` · ${esc(q.paperNo)}` : ''}</b></div>` : ''}
    </div>`;
  }

  // ---------------- 结果页 ----------------
  function renderResult() {
    if (!session || !session.result || !session.finished) {
      return `<div class="card empty"><div class="em-icon">${icon('chart')}</div><h3>还没有结果</h3><p>完成一次练习或模考后，这里会显示得分、分项统计和逐题解析。</p><a class="btn primary" href="#/home">回到首页</a></div>`;
    }
    const r = calculateResult(session.result.mode || 'practice');
    session.result = r;
    saveSession();
    const pct = r.percent;
    const color = pct >= 80 ? 'var(--good)' : pct >= 60 ? 'var(--warn)' : 'var(--bad)';
    const isExam = r.mode === 'exam';
    const pending = session.ids.map(id => QBY.get(id)).filter(q => q && SUBJECTIVE.has(q.type) && getAnswer(q).self == null);
    const title = isExam ? (pct >= 80 ? '这套卷，稳了。' : pct >= 60 ? '及格线附近，再补一轮。' : '先别急，把错题吃透。') : (pct >= 80 ? '本次练习完成得很好。' : '练习完成，继续巩固。');
    return `<div class="card result-hero">
      <div class="score-ring" style="--p:${pct};--sc:${color}"><div class="sr-inner"><b>${pct}<span style="font-size:16px">%</span></b><span>${isExam ? '卷面得分率' : '本次得分率'}</span></div></div>
      <div class="result-main">
        <span class="eyebrow">${isExam ? 'Exam Result' : 'Practice Result'}</span>
        <h1>${title}</h1>
        <p>${esc(session.title)} · ${r.total} 题 · ${r.score.toFixed(1)} / ${r.max} 分 · 用时 ${fmtTime(r.timeUsed)}</p>
        <div class="result-stats"><div><b>${r.correct}</b><span>完全正确</span></div><div><b>${r.graded}</b><span>已判分</span></div><div><b>${r.answered}</b><span>已作答</span></div><div><b>${r.pendingSubjective}</b><span>主观题待自评</span></div></div>
        <div class="row wrap mt20"><button class="btn primary" data-action="review">${icon('list')} 逐题解析</button><button class="btn ghost" data-action="retry-wrong">${icon('refresh')} 重练错题</button><button class="btn ghost" data-action="retry-same">${icon('play')} 再做一遍</button><a class="btn ghost" href="#/home">返回首页</a></div>
      </div>
    </div>
    <div class="grid grid-2 mt16" style="grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);align-items:start">
      <section class="card pad"><div class="section-head" style="margin-top:0"><div><h2>分项得分</h2><p>${isExam ? '按原卷题型' : '按章节'}</p></div></div><div class="result-sec">${r.bySection.map(s => `<div class="result-sec-row"><b>${esc(s.name)}</b><div class="progress thin"><i style="width:${s.max ? Math.round(s.score / s.max * 100) : 0}%"></i></div><span>${Math.round(s.score)} / ${s.max} 分</span></div>`).join('')}</div></section>
      <section class="card pad"><div class="section-head" style="margin-top:0"><div><h2>结果解读</h2><p>Next step</p></div></div><div class="small" style="line-height:1.9;color:var(--ink-2)">
        ${pct >= 80 ? '<p style="margin:0 0 8px"><b style="color:var(--good)">基础比较扎实。</b>建议把错题重做一遍，再挑战 2024 理论2；主观题注意关键词是否写全。</p>' : pct >= 60 ? '<p style="margin:0 0 8px"><b style="color:var(--warn)">主要框架有了，但细节不稳。</b>优先回看错题对应的章节，尤其是多选、填空和计算。</p>' : '<p style="margin:0 0 8px"><b style="color:var(--bad)">建议先回到章节练习。</b>把 PD2R、密码体制、Hash/签名、防火墙四块重新过一遍，再来做整卷。</p>'}
        <p style="margin:0 0 8px">主观题采用自评：先自己写，再对照参考答案标出漏掉的关键词。自评“基本掌握”会保留在错题本。</p><p style="margin:0">数据仅保存在本机浏览器；可在设置中导出备份。</p>
      </div></section>
    </div>
    ${pending.length ? `<section class="subjective-review"><div class="section-head"><div><h2>主观题自评</h2><p>还有 ${pending.length} 题未自评，完成后总分和统计会更新。</p></div></div>${pending.map(q => {
      const a = getAnswer(q);
      return `<div class="card sr-card"><div class="between mb8"><span class="badge brand">${TYPE_FULL[q.type]}</span><span class="small muted">${q.points} 分</span></div><div class="sr-q">${fmt(q.stem)}</div><div class="sr-a"><b style="color:var(--ink)">你的作答：</b>${esc(a.text || '（未作答）')}\n\n<b style="color:var(--ink)">参考答案：</b>${esc(q.model || q.answer || '')}</div>${renderSelfGrade(q, a)}</div>`;
    }).join('')}</section>` : ''}`;
  }


  // ---------------- 提示 / 弹窗 ----------------
  let toastTimer = null;
  function toast(msg, type = '') {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'toast show ' + (type || '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = 'toast'; }, 2400);
  }

  function openModal(html, cls = '') {
    const root = document.getElementById('modalRoot');
    root.innerHTML = `<div class="modal-mask" data-modal-mask><div class="modal ${cls}" role="dialog" aria-modal="true">${html}</div></div>`;
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    document.getElementById('modalRoot').innerHTML = '';
    document.body.style.overflow = '';
    pendingConfirm = null;
  }
  function openConfirm(title, body, okText, onOk, danger = false) {
    pendingConfirm = onOk;
    openModal(`<div class="modal-head"><b>${esc(title)}</b><button class="icon-btn" data-action="close-modal">${icon('close')}</button></div><div class="modal-body"><div class="confirm-text">${body}</div></div><div class="modal-foot"><button class="btn ghost" data-action="close-modal">取消</button><button class="btn ${danger ? 'bad' : 'primary'}" data-action="modal-confirm">${esc(okText)}</button></div>`);
  }

  function openSearch() {
    openModal(`<div class="modal-head"><b>搜索题库</b><span class="badge plain" style="margin-left:auto">Ctrl K</span><button class="icon-btn" data-action="close-modal">${icon('close')}</button></div><div class="modal-body"><div class="search-input-wrap">${icon('search')}<input class="search-input" id="searchInput" placeholder="输入关键词：RSA、数字签名、防火墙、病毒生命周期…" autocomplete="off"></div><div class="search-results" id="searchResults"></div></div>`, 'wide');
    const input = document.getElementById('searchInput');
    if (!input) return;
    input.focus();
    input.addEventListener('input', () => renderSearchResults(input.value));
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const first = document.querySelector('#searchResults .sr-item');
        if (first) first.click();
      }
    });
    renderSearchResults('');
  }

  function renderSearchResults(query) {
    const box = document.getElementById('searchResults');
    if (!box) return;
    const q = (query || '').trim().toLowerCase();
    if (!q) {
      box.innerHTML = `<div class="search-group-label">快速入口</div>
        <div class="sr-item" data-action="start-one" data-id="p2023-c3"><div class="sr-ico">素数</div><div class="sr-main"><b>2023 算法：isPrime 实现</b><span>试除到 i*i<=n · 回文质数</span></div><div class="sr-go">${icon('chevron')}</div></div>
        <div class="sr-item" data-action="start-one" data-id="p2024t2-c4"><div class="sr-ico">gcd</div><div class="sr-main"><b>2024 算法：非递归 gcd</b><span>辗转相除 · 闰年 + 最大公约数</span></div><div class="sr-go">${icon('chevron')}</div></div>
        <div class="sr-item" data-action="start-one" data-id="p2024t2-a2"><div class="sr-ico">栈</div><div class="sr-main"><b>2024 简答：栈区与活动记录</b><span>后进先出 · 函数嵌套调用</span></div><div class="sr-go">${icon('chevron')}</div></div>
        <div class="search-group-label">试试搜索</div>
        <div class="row wrap" style="gap:7px">${['数据类型', '数制转换', '活动记录', 'ASCII', 'switch', '函数原型', '回文质数'].map(t => `<button class="filter-chip" data-action="search-term" data-term="${t}">${t}</button>`).join('')}</div>`;
      return;
    }
    const terms = q.split(/\s+/).filter(Boolean);
    const results = QUESTIONS.filter(x => {
      const hay = [x.stem, x.knowledge, x.chapterName, x.source, x.type, x.paper || '', ...(x.options || []).map(o => o.text), ...(x.blanks || []).flatMap(b => b.answers)].join(' ').toLowerCase();
      return terms.every(t => hay.includes(t));
    }).slice(0, 30);
    if (!results.length) { box.innerHTML = `<div class="search-empty">没有找到与“${esc(query)}”匹配的题目。<br>试试更短的关键词，例如“数据类型”“活动记录”。</div>`; return; }
    box.innerHTML = `<div class="search-group-label">找到 ${results.length} 道题</div>${results.map(x => `<div class="sr-item" data-action="start-one" data-id="${x.id}"><div class="sr-ico">${TYPE_LABEL[x.type]}</div><div class="sr-main"><b>${fmt(x.stem).replace(/<br>/g, ' ')}</b><span>${esc(x.chapterName)} · ${esc(x.knowledge)} · ${esc(x.source)}</span></div><div class="sr-go">${icon('chevron')}</div></div>`).join('')}`;
  }

  function openHelp() {
    openModal(`<div class="modal-head"><b>键盘快捷键</b><button class="icon-btn" data-action="close-modal">${icon('close')}</button></div><div class="modal-body"><div class="kbd-list">
      <div><span>搜索题目</span><span><kbd>Ctrl</kbd><kbd>K</kbd></span></div>
      <div><span>选择选项</span><span><kbd>1</kbd>–<kbd>5</kbd></span></div>
      <div><span>提交 / 下一题</span><span><kbd>Enter</kbd></span></div>
      <div><span>上一题 / 下一题</span><span><kbd>←</kbd><kbd>→</kbd></span></div>
      <div><span>收藏本题</span><span><kbd>B</kbd></span></div>
      <div><span>查看参考答案</span><span><kbd>S</kbd></span></div>
      <div><span>快捷键帮助</span><span><kbd>?</kbd></span></div>
      <div><span>关闭弹窗</span><span><kbd>Esc</kbd></span></div>
    </div><p class="small muted mt16" style="line-height:1.8">在输入框、文本域或下拉框中输入时，数字与字母快捷键不会生效，避免误触。</p></div>`);
  }

  // ---------------- 操作 ----------------
  function toggleFlag(id) {
    if (!session) return;
    session.flagged[id] = !session.flagged[id];
    saveSession();
    saveAndRender();
  }
  function toggleFav(id) {
    if (store.fav[id]) delete store.fav[id]; else store.fav[id] = true;
    saveStore();
    toast(store.fav[id] ? '已收藏' : '已取消收藏');
    saveAndRender();
  }
  function masterQuestion(id) {
    store.wrong[id] = false;
    saveStore();
    toast('已移出错题本', 'good');
    render();
  }
  function redoCurrent() {
    if (!session) return;
    const q = currentQ();
    if (!q) return;
    session.answers[q.id] = freshAnswer(q);
    saveSession();
    saveAndRender();
  }
  function startRandom(n, mode, objectiveOnly, chapters) {
    let pool = QUESTIONS.filter(q => q.type !== 'open');
    if (objectiveOnly) pool = pool.filter(q => !SUBJECTIVE.has(q.type));
    if (chapters && chapters.length) pool = pool.filter(q => chapters.includes(q.chapter));
    if (!pool.length) { toast('当前范围没有题目'); return; }
    const picked = [];
    const copy = pool.slice();
    while (picked.length < n && copy.length) {
      const i = Math.floor(Math.random() * copy.length);
      picked.push(copy.splice(i, 1)[0].id);
    }
    startSession(picked, { examMode: mode === 'exam', title: `${picked.length} 题随机${mode === 'exam' ? '' : '练习'}`, mode: 'random', duration: mode === 'exam' ? Math.max(10, Math.round(picked.length * 1.5)) : null });
  }
  function smartStart() {
    const wrong = wrongIds();
    const unattempted = QUESTIONS.filter(q => q.type !== 'open' && !recordOf(q.id)).map(q => q.id);
    const picked = [];
    wrong.slice(0, 8).forEach(id => picked.push(id));
    const rest = unattempted.filter(id => !picked.includes(id));
    while (picked.length < 20 && rest.length) picked.push(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]);
    if (picked.length < 20) {
      const more = QUESTIONS.filter(q => q.type !== 'open' && !picked.includes(q.id)).map(q => q.id);
      while (picked.length < 20 && more.length) picked.push(more.splice(Math.floor(Math.random() * more.length), 1)[0]);
    }
    startSession(picked, { title: '今日训练 · 20 题', mode: 'smart' });
  }
  function startPaper(pid, mode) {
    const p = PAPERS.find(x => x.id === pid);
    if (!p) return;
    const ids = p.sections.flatMap(s => s.ids);
    startSession(ids, { examMode: mode === 'exam', title: mode === 'exam' ? `${paperLabel(p)} 期中` : `${paperLabel(p)} 期中 · 练习`, paperId: pid, duration: mode === 'exam' ? p.duration : null, mode: 'paper' });
  }
  function exitSession() {
    if (!session) { nav('/home'); return; }
    if (session.review) { nav('/result'); return; }
    if (session.examMode && !session.finished) {
      openConfirm('退出模考？', '当前模考尚未交卷。退出后进度会保留，可以稍后继续，但计时会继续走。', '退出到首页', () => { closeModal(); nav('/home'); }, true);
    } else nav('/home');
  }
  function exportData() {
    const payload = { app: 'cs-intro-quiz', version: 1, exportedAt: new Date().toISOString(), store };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `计算机导论与程序设计_刷题进度_${todayKey().replace(/-/g, '')}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('进度已导出', 'good');
  }
  function importData(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || '{}'));
        const incoming = data.store || data;
        if (!incoming || !incoming.records || typeof incoming.records !== 'object') throw new Error('格式不对');
        openConfirm('导入进度？', `将用文件中的记录覆盖当前数据（${Object.keys(incoming.records).length} 条作答记录）。此操作不可撤销。`, '覆盖导入', () => {
          store = normalizeStore(incoming);
          saveStore();
          applyTheme();
          closeModal();
          render();
          toast('进度已导入', 'good');
        }, true);
      } catch (e) { toast('导入失败：不是有效的进度文件', 'bad'); }
    };
    reader.readAsText(file);
  }
  function resetAll() {
    openConfirm('清空全部数据？', '<b>此操作不可撤销。</b>所有答题记录、错题、收藏、笔记和设置都会被删除，正在进行的练习也会丢失。', '确认清空', () => {
      try { localStorage.removeItem(STORE_KEY); localStorage.removeItem(SESSION_KEY); } catch (e) {}
      store = normalizeStore({});
      session = null;
      applyTheme();
      closeModal();
      nav('/home');
      render();
      toast('数据已清空');
    }, true);
  }
  function applyTheme() {
    document.documentElement.dataset.theme = store.settings.theme === 'dark' ? 'dark' : 'light';
  }

  // ---------------- 页面分发 ----------------
  function notFound() {
    return `<div class="card empty"><div class="em-icon">${icon('search')}</div><h3>页面不存在</h3><p>链接可能已经失效，回到首页继续复习。</p><a class="btn primary" href="#/home">回到首页</a></div>`;
  }

  function render() {
    route = parseRoute();
    const p = route.parts[0] || 'home';
    let content = '';
    if (p === 'home') content = renderHome();
    else if (p === 'chapters') content = renderChapters();
    else if (p === 'chapter') content = renderChapter(route.parts[1]);
    else if (p === 'types') content = renderTypes();
    else if (p === 'type') content = renderType(route.parts[1]);
    else if (p === 'papers') content = renderPapers();
    else if (p === 'paper') content = renderPaper(route.parts[1]);
    else if (p === 'random') content = renderRandom();
    else if (p === 'wrong') content = renderList('wrong');
    else if (p === 'favorites') content = renderList('favorites');
    else if (p === 'stats') content = renderStats();
    else if (p === 'settings') content = renderSettings();
    else if (p === 'about') content = renderAbout();
    else if (p === 'practice') content = renderPractice();
    else if (p === 'review') { if (session) session.review = true; content = renderPractice(); }
    else if (p === 'result') content = renderResult();
    else content = notFound();
    renderShell(content);
  }

  // ---------------- 全局事件 ----------------
  document.addEventListener('click', e => {
    const mask = e.target.closest('[data-modal-mask]');
    if (mask && e.target === mask) { closeModal(); return; }
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    const id = el.dataset.id;
    if (el.tagName === 'A' && (action === 'random20' || action === 'open-random')) e.preventDefault();
    switch (action) {
      case 'close-modal': closeModal(); break;
      case 'modal-confirm': { const fn = pendingConfirm; pendingConfirm = null; if (fn) fn(); break; }
      case 'open-search': openSearch(); break;
      case 'open-help': openHelp(); break;
      case 'search-term': { const input = document.getElementById('searchInput'); if (input) { input.value = el.dataset.term || ''; renderSearchResults(input.value); input.focus(); } break; }
      case 'toggle-theme': store.settings.theme = store.settings.theme === 'dark' ? 'light' : 'dark'; saveStore(); applyTheme(); saveAndRender(); break;
      case 'random20': startRandom(20, 'practice', false, null); break;
      case 'smart-start': smartStart(); break;
      case 'open-random': nav('/random'); break;
      case 'resume': if (session) nav('/practice'); break;
      case 'open-chapter': nav('/chapter/' + id); break;
      case 'open-type': nav('/type/' + id); break;
      case 'start-chapter': {
        const c = CHAPTERS.find(c => String(c.id) === String(id));
        startSession(QUESTIONS.filter(q => String(q.chapter) === String(id)).map(q => q.id), { title: `${c ? c.name : ''} · 章节练习` });
        break;
      }
      case 'start-type': startSession(QUESTIONS.filter(q => q.type === id).map(q => q.id), { title: `${TYPE_FULL[id] || id}专项` }); break;
      case 'start-one': if (id) { closeModal(); startSession([id], { title: '单题练习' }); } break;
      case 'start-paper': startPaper(el.dataset.pid, el.dataset.mode || 'practice'); break;
      case 'start-paper-wrong': {
        const p = PAPERS.find(x => x.id === el.dataset.pid);
        if (!p) break;
        const ids = p.sections.flatMap(s => s.ids).filter(qid => store.wrong[qid]);
        if (!ids.length) { toast('本卷暂无错题', 'good'); break; }
        startSession(ids, { title: `${p.id} 错题重练` });
        break;
      }
      case 'start-random': {
        const n = parseInt(el.dataset.n || '20', 10);
        const mode = el.dataset.mode || 'practice';
        const objective = !!el.dataset.objective;
        const boxes = $$('.rand-ch');
        const chapters = $$('.rand-ch:checked').map(x => parseInt(x.value, 10));
        if (boxes.length && !chapters.length) { toast('请至少选择一个章节'); break; }
        startRandom(n, mode, objective, chapters);
        break;
      }
      case 'start-wrong-all': startSession(wrongIds(), { title: '错题重练' }); break;
      case 'start-fav-all': startSession(favIds(), { title: '收藏题重练' }); break;
      case 'clear-wrong': openConfirm('清空错题本？', '所有错题标记都会被移除。答题记录仍会保留在统计中，但错题本将清空。', '清空错题', () => { Object.keys(store.wrong).forEach(k => delete store.wrong[k]); saveStore(); closeModal(); render(); toast('错题本已清空'); }, true); break;
      case 'master': masterQuestion(id); break;
      case 'unfav': delete store.fav[id]; saveStore(); render(); toast('已取消收藏'); break;
      case 'toggle-fav': if (id) toggleFav(id); break;
      case 'pick': {
        if (!session) break;
        const q = currentQ(); if (!q) break;
        const a = getAnswer(q);
        if (a.graded || session.review) break;
        if (q.type === 'multi') {
          const arr = Array.isArray(a.value) ? a.value.slice() : [];
          const i = arr.indexOf(el.dataset.key);
          if (i >= 0) arr.splice(i, 1); else arr.push(el.dataset.key);
          a.value = arr;
        } else a.value = el.dataset.key;
        saveSession();
        saveAndRender();
        break;
      }
      case 'submit': submitCurrent(); break;
      case 'reveal': { if (!session) break; const q = currentQ(); if (!q) break; getAnswer(q).revealed = true; saveAndRender(); break; }
      case 'self': { const q = QBY.get(el.dataset.id || currentQ()?.id); if (q) selfGrade(q.id, parseFloat(el.dataset.score)); break; }
      case 'next': nextQuestion(); break;
      case 'prev': prevQuestion(); break;
      case 'goto': goQuestion(parseInt(el.dataset.i, 10)); break;
      case 'flag': toggleFlag(el.dataset.id || currentQ()?.id); break;
      case 'redo': redoCurrent(); break;
      case 'exit-session': exitSession(); break;
      case 'exam-submit': confirmExamSubmit(); break;
      case 'review': startReview(); break;
      case 'retry-wrong': {
        if (!session) break;
        const ids = session.ids.filter(qid => { const q = QBY.get(qid); if (!q) return false; const a = getAnswer(q); return a.score == null || a.score < 0.999; });
        if (!ids.length) { toast('本次没有错题，太稳了', 'good'); break; }
        startSession(ids, { title: '错题重练' });
        break;
      }
      case 'retry-same': {
        if (!session) break;
        const wasExam = session.result?.mode === 'exam';
        const p = session.paperId ? PAPERS.find(x => x.id === session.paperId) : null;
        startSession(session.ids.slice(), { examMode: wasExam, title: session.title.replace(/ · 逐题解析$/, ''), paperId: session.paperId, duration: wasExam && p ? p.duration : null, mode: session.mode });
        break;
      }
      case 'export': exportData(); break;
      case 'reset': resetAll(); break;
      default: break;
    }
  });

  document.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('[data-match]') && session) {
      const q = currentQ(); if (!q) return;
      const a = getAnswer(q);
      if (!a.value) a.value = {};
      a.value[t.dataset.match] = t.value;
      saveSession();
      return;
    }
    if (t.matches('[data-setting]')) {
      const key = t.dataset.setting;
      store.settings[key] = t.type === 'checkbox' ? t.checked : t.value;
      saveStore();
      if (key === 'theme') applyTheme();
      saveAndRender();
      return;
    }
    if (t.matches('[data-import-file]') && t.files && t.files[0]) {
      importData(t.files[0]);
      t.value = '';
    }
  });

  document.addEventListener('input', e => {
    const t = e.target;
    if (t.matches('[data-fill]') && session) {
      const q = currentQ(); if (!q) return;
      const a = getAnswer(q);
      const i = parseInt(t.dataset.fill, 10);
      if (!Array.isArray(a.value)) a.value = [];
      a.value[i] = t.value;
      saveSession();
      return;
    }
    if (t.matches('[data-subjective]') && session) {
      const q = currentQ(); if (!q) return;
      const a = getAnswer(q);
      a.text = t.value;
      const counter = t.parentElement.querySelector('[data-count]');
      if (counter) counter.textContent = `${t.value.length} 字`;
      saveSession();
      return;
    }
    if (t.matches('[data-note]')) { store.notes[t.dataset.note] = t.value; saveStore(); }
  });

  document.addEventListener('submit', e => {
    if (e.target.matches('[data-search-form]')) {
      e.preventDefault();
      const input = e.target.querySelector('[data-list-search]');
      const q = input ? input.value.trim() : '';
      nav(`${route.path}${q ? '?q=' + encodeURIComponent(q) : ''}`);
    }
  });

  document.addEventListener('keydown', e => {
    const modalOpen = !!document.querySelector('.modal-mask');
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (modalOpen) closeModal(); else openSearch();
      return;
    }
    if (e.key === 'Escape') { if (modalOpen) closeModal(); return; }
    if (modalOpen) return;
    const tag = (e.target.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
    if (typing) return;
    if (e.key === '?') { e.preventDefault(); openHelp(); return; }
    if (!session || (route.parts[0] !== 'practice' && route.parts[0] !== 'review')) return;
    const q = currentQ(); if (!q) return;
    const a = getAnswer(q);
    if (e.key === 'ArrowLeft') { e.preventDefault(); prevQuestion(); return; }
    if (e.key === 'ArrowRight') { e.preventDefault(); nextQuestion(); return; }
    if (e.key === 'b' || e.key === 'B') { e.preventDefault(); toggleFlag(q.id); return; }
    if (e.key === 's' || e.key === 'S') {
      if (SUBJECTIVE.has(q.type) && !a.revealed && !session.examMode) { e.preventDefault(); a.revealed = true; saveAndRender(); }
      return;
    }
    if (e.key === 'Enter') {
      if (tag === 'button' || tag === 'a') return;
      e.preventDefault();
      if (session.review || session.examMode) nextQuestion();
      else if (a.graded || (SUBJECTIVE.has(q.type) && a.self != null)) nextQuestion();
      else submitCurrent();
      return;
    }
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 5) {
      if (session.review || a.graded) return;
      if (q.type === 'judge') { a.value = n === 1 ? 'T' : n === 2 ? 'F' : a.value; saveAndRender(); return; }
      if (q.type === 'single' || q.type === 'multi') {
        const opts = optionsFor(q);
        const o = opts[n - 1];
        if (!o) return;
        if (q.type === 'multi') {
          const arr = Array.isArray(a.value) ? a.value.slice() : [];
          const i = arr.indexOf(o.key);
          if (i >= 0) arr.splice(i, 1); else arr.push(o.key);
          a.value = arr;
        } else a.value = o.key;
        saveAndRender();
      }
    }
  });

  // ---------------- AI 桥接 ----------------
  window.CYBER_QUIZ = {
    getCurrent() {
      if (!session || session.finished) return null;
      const q = currentQ();
      if (!q) return null;
      const a = getAnswer(q);
      const visible = !!session.review || !!a.graded;
      const data = {
        id: q.id,
        type: q.type,
        typeName: TYPE_FULL[q.type] || q.type,
        stem: q.stem,
        options: q.options || [],
        context: q.context || '',
        code: q.code || '',
        knowledge: q.knowledge,
        chapter: q.chapterName,
        source: q.source,
        difficulty: q.difficulty,
        userAnswer: answerSummary(q, a),
        hasAnswer: hasAnswer(q, a),
        answerVisible: visible,
        examMode: !!session.examMode,
        index: session.idx + 1,
        total: session.ids.length,
        sessionTitle: session.title
      };
      if (visible) {
        data.correctAnswer = correctText(q);
        data.explanation = q.explanation || '';
        data.model = q.model || q.answer || '';
      }
      return data;
    },
    getBank() {
      return { questions: QUESTIONS, chapters: CHAPTERS, papers: PAPERS };
    }
  };

  // ---------------- 启动 ----------------
  applyTheme();
  if (!location.hash) location.hash = '#/home';
  window.addEventListener('hashchange', () => render());
  window.addEventListener('beforeunload', () => saveSession());
  render();
})();
