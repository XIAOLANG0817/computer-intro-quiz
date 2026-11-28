/* ============================================================
   本地 AI 助教 · Qwen2.5-0.5B-Instruct (GGUF / llama.cpp)
   完全离线，请求只发往 127.0.0.1:8765
   ============================================================ */
(() => {
  'use strict';

  const PORT = 8765;
  const samePort = String(location.port) === String(PORT);
  const BASE = samePort ? '' : `http://127.0.0.1:${PORT}`;
  const HEALTH_URL = `${BASE}/health`;
  const ONLINE_HOSTED = location.protocol === 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const CHAT_URL = `${BASE}/v1/chat/completions`;
  const AI_KEY = 'csintro_quiz_ai_v1';
  const MAX_MESSAGES = 40;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const escMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => escMap[c]);

  const ICON_BOT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/><path d="M8 17h8"/></svg>';
  const ICON_SEND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m4 4 16 8-16 8 3-8-3-8Z"/><path d="M7 12h13"/></svg>';
  const ICON_STOP = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
  const ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  const ICON_TRASH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 15H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>';
  const ICON_REFRESH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/></svg>';

  const SYSTEM_PROMPT = [
    '你是《计算机导论与程序设计》课程的本地助教，面向本科生期中复习。',
    '回答规则：',
    '1. 只依据“课程资料”和“参考答案/解析”作答；资料没有的，明确说“资料里没有提到”，不要编造。',
    '2. 中文，先给结论，再用 1–3 句话解释；不超过 150 字，不要重复题干。',
    '3. 学生答错时，直接指出他混淆的概念，不要输出“学生问题”四个字。',
    '4. 参考答案是“错误”时，不要顺着学生说“正确”。资料与你的记忆冲突时，以资料为准。',
    '示例：',
    '学生问：a=b 和 a==b 有什么区别？参考答案：a=b 是赋值，值是 b；a==b 是比较，结果是 0/1。',
    '回答：a=b 把 b 赋给 a，整个表达式的值是 b；a==b 只比较是否相等，结果为 0 或 1。'
  ].join('\n');

  let aiMessages = loadMessages();
  let aiOnline = 'unknown';   // online / loading / offline / unknown
  let aiBusy = false;
  let aiController = null;
  let currentCtx = null;
  let lastCtxKey = '';
  let healthTimer = null;
  let healthInFlight = false;
  let lastCheck = 0;
  let streamFrame = 0;
  let pendingRefs = [];
  let pendingDocs = [];

  function loadMessages() {
    try {
      const arr = JSON.parse(localStorage.getItem(AI_KEY) || '[]');
      if (!Array.isArray(arr)) return [];
      return arr.filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
        .slice(-MAX_MESSAGES).map(m => ({ role: m.role, content: m.content, at: m.at || 0 }));
    } catch (e) { return []; }
  }
  function saveMessages() {
    try {
      localStorage.setItem(AI_KEY, JSON.stringify(aiMessages.slice(-MAX_MESSAGES).map(m => ({ role: m.role, content: m.content, at: m.at || Date.now() }))));
    } catch (e) {}
  }

  // ---------------- 界面骨架 ----------------
  const root = document.createElement('div');
  root.id = 'aiRoot';
  root.innerHTML = `
    <div class="ai-mask" data-ai-close></div>
    <aside class="ai-panel" id="aiPanel" aria-hidden="true" aria-label="AI 助教">
      <div class="ai-head">
        <div class="ai-head-row">
          <div class="ai-avatar">${ICON_BOT}</div>
          <div>
            <h3>AI 助教 · 小安</h3>
            <div class="ai-sub">QWEN2.5-0.5B · LOCAL OFFLINE</div>
          </div>
          <button class="ai-close" type="button" data-ai-close title="关闭">${ICON_CLOSE}</button>
        </div>
        <div class="ai-status-line">
          <i class="ai-status-dot" data-ai-status-dot></i>
          <span data-ai-status-text>检测本地模型…</span>
          <button class="ai-clear" type="button" data-ai-clear title="开始新对话">${ICON_TRASH} 新对话</button>
        </div>
      </div>
      <div class="ai-context" id="aiContext"></div>
      <div class="ai-body" id="aiBody"></div>
      <div class="ai-quick" id="aiQuick"></div>
      <div class="ai-compose">
        <div class="ai-input-wrap">
          <textarea class="ai-input" id="aiInput" rows="1" placeholder="问知识点、问错因、让 AI 帮你背…" maxlength="1200"></textarea>
          <button class="ai-send" id="aiSend" type="button" title="发送">${ICON_SEND}</button>
        </div>
        <div class="ai-foot-note"><span>本地 Qwen0.5B · 回答可能有误，以题库解析为准</span><span class="mono">CTX 4096 · CPU</span></div>
      </div>
    </aside>`;
  document.body.appendChild(root);

  const panel = $('#aiPanel', root);
  const body = $('#aiBody', root);
  const input = $('#aiInput', root);
  const sendBtn = $('#aiSend', root);
  const quick = $('#aiQuick', root);
  const contextBox = $('#aiContext', root);

  // ---------------- 渲染 ----------------
  function setStatus(status) {
    aiOnline = status;
    const cls = status === 'online' ? 'online' : status === 'loading' ? 'loading' : 'offline';
    $$('[data-ai-dot], [data-ai-status-dot]').forEach(el => {
      el.classList.remove('online', 'loading', 'offline');
      el.classList.add(cls);
    });
    $$('[data-ai-status-text]').forEach(el => {
      el.textContent = status === 'online' ? '在线 · 本地推理' : status === 'loading' ? '模型加载中…' : status === 'hosted' ? '在线版未启用 AI' : status === 'offline' ? '未连接本地模型' : '检测本地模型…';
    });
  }

  function renderMessages() {
    if (!aiMessages.length) {
      body.innerHTML = welcomeHTML();
      bindDynamic();
      return;
    }
    body.innerHTML = aiMessages.map((m, i) => messageHTML(m, i)).join('');
    bindDynamic();
    scrollBottom(true);
  }

  function welcomeHTML() {
    if (aiOnline === 'hosted') {
      return `<div class="ai-welcome">
        <div class="ai-welcome-card">
          <h4>GitHub Pages 在线版</h4>
          <p>题库、判分、错题本、搜索都可以正常使用。但静态托管不能运行本地 Qwen 模型，所以在线版不提供 AI 对话。</p>
          <p style="margin-top:8px">需要 AI 讲解时，请使用你本地的 <b>完整 AI 版 ZIP</b>，在电脑上解压后双击 <b>启动AI助教.bat</b>；模型只在本机运行，GitHub 仓库只托管静态题库。</p>
          <div class="aw-tags"><span>静态站点</span><span>无需登录</span><span>本地 AI 请用完整版</span></div>
        </div>
      </div>`;
    }
    const offline = aiOnline === 'offline';
    const loading = aiOnline === 'loading';
    return `<div class="ai-welcome">
      <div class="ai-welcome-card">
        <h4>${aiOnline === 'online' ? '本地助教已就绪' : loading ? '本地模型正在加载' : '本地助教 · 小安'}</h4>
        <p>${aiOnline === 'online' ? '我会结合题库里的题目、答案和解析回答，不联网。可以问我概念、错因、记忆口诀，或让我用一句话讲清一道题。' : loading ? '模型正在从硬盘加载到内存，通常需要几秒。加载完成后就可以提问。' : '当前还没有连上本地 Qwen2.5-0.5B。请先启动本地模型服务，再回来提问。'}</p>
        <div class="aw-tags"><span>Qwen2.5-0.5B</span><span>Q4_K_M</span><span>llama.cpp</span><span>离线</span></div>
      </div>
      ${offline ? offlineHTML() : ''}
      ${!offline && !loading ? `<div class="ai-offline" style="border-color:var(--line);background:var(--panel-2);color:var(--muted)"><b style="color:var(--brand)">提示：</b> 打开题目后点右上角的 AI 按钮，我会自动带入当前题目、你的作答和解析。</div>` : ''}
    </div>`;
  }

  function offlineHTML() {
    return `<div class="ai-offline">
      <b>本地模型未连接</b><br>
      请双击网站根目录下的 <b>启动AI助教.bat</b>，等待黑色窗口出现 <code>model loaded</code>，再点下面的按钮重试。<br>
      首次启动需要加载约 0.5B 参数，通常 5–15 秒；之后提问不会再联网。
      <div class="ai-retry"><button class="btn primary sm" type="button" data-ai-retry>${ICON_REFRESH} 重试连接</button></div>
    </div>`;
  }

  function messageHTML(m, i) {
    const isUser = m.role === 'user';
    const content = m.content || '';
    const streaming = m.streaming;
    return `<div class="ai-msg ${isUser ? 'user' : 'bot'}" data-mi="${i}">
      <div class="m-avatar">${isUser ? '我' : ICON_BOT}</div>
      <div>
        <div class="ai-bubble">${streaming ? (content ? renderMarkdown(content) + '<span class="ai-cursor">▍</span>' : '<span class="ai-typing"><i></i><i></i><i></i></span>') : renderMarkdown(content)}${m.refs && m.refs.length ? `<div class="ai-ref">参考：${m.refs.map(esc).join(' · ')}</div>` : ''}</div>
        <div class="ai-meta">${isUser ? '你' : '小安'}${m.at ? ' · ' + timeText(m.at) : ''}</div>
      </div>
    </div>`;
  }

  function timeText(ts) {
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function bindDynamic() {
    // 事件统一走 document 委托，这里只保留给动态内容用的钩子
  }

  function renderQuick() {
    const ctx = currentCtx;
    const prompts = ctx
      ? ['这题考什么？', '为什么不选其他选项？', '用一句话帮我记住', '我错在哪？']
      : ['数据类型三要素是什么？', 'a=b 和 a==b 有什么区别？', '活动记录是什么？', '帮我安排今晚的复习'];
    quick.innerHTML = prompts.map(p => `<button type="button" data-ai-prompt="${esc(p)}" ${aiBusy ? 'disabled' : ''}>${esc(p)}</button>`).join('');
  }

  function renderContext() {
    const q = currentCtx;
    if (!q) { contextBox.classList.remove('show'); contextBox.innerHTML = ''; return; }
    const hidden = !q.answerVisible;
    contextBox.classList.add('show');
    contextBox.innerHTML = `<div class="ac-top"><span>当前题目 · 第 ${q.index}/${q.total} 题</span><span style="margin-left:auto">${esc(q.typeName)}</span></div>
      <div class="ac-stem">${esc(q.stem)}</div>
      ${q.examMode ? '<div class="ac-warn"><b>考试中：</b>AI 只给思路，不公布答案。</div>' : hidden ? '<div class="ac-warn"><b>尚未提交：</b>AI 只给提示，不直接给答案。提交后可问解析。</div>' : ''}`;
  }

  function refreshContext() {
    const q = window.CYBER_QUIZ && window.CYBER_QUIZ.getCurrent ? window.CYBER_QUIZ.getCurrent() : null;
    currentCtx = q;
    const key = q ? `${q.id}|${q.index}|${q.answerVisible}|${q.userAnswer}` : 'none';
    if (key !== lastCtxKey) {
      lastCtxKey = key;
      renderContext();
      renderQuick();
    }
  }

  // ---------------- 状态检测 ----------------
  async function checkHealth(force) {
    if (ONLINE_HOSTED) { setStatus('hosted'); return; }
    if (healthInFlight) return;
    if (!force && Date.now() - lastCheck < 5000) return;
    healthInFlight = true;
    lastCheck = Date.now();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2500);
    try {
      const res = await fetch(HEALTH_URL, { cache: 'no-store', signal: ctrl.signal });
      if (res.status === 503) {
        let st = 'loading';
        try { const j = await res.json(); if (j && j.status && j.status !== 'ok') st = 'loading'; } catch (e) {}
        setStatus(st);
      } else if (res.ok) {
        let st = 'online';
        try { const j = await res.json(); if (j && j.status && j.status !== 'ok') st = 'loading'; } catch (e) {}
        setStatus(st);
      } else setStatus('offline');
    } catch (e) {
      setStatus('offline');
    } finally {
      clearTimeout(timer);
      healthInFlight = false;
      if (!aiMessages.length) renderMessages();
    }
  }

  // ---------------- 流式请求 ----------------
  async function streamChat(payloadMessages, onToken, signal) {
    const res = await fetch(CHAT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen2.5-0.5b-instruct',
        messages: payloadMessages,
        temperature: 0.1,
        top_p: 0.8,
        top_k: 20,
        repeat_penalty: 1.35,
        max_tokens: 140,
        stream: true
      }),
      signal
    });
    if (!res.ok) {
      let msg = `${res.status} ${res.statusText}`;
      try { const t = await res.text(); if (t) msg += ' · ' + t.slice(0, 160); } catch (e) {}
      throw new Error(msg);
    }
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.body || !res.body.getReader || ct.includes('application/json')) {
      const j = await res.json();
      const c = j.choices && j.choices[0] && (j.choices[0].message?.content || j.choices[0].text);
      if (c) onToken(c);
      return;
    }
    const reader = res.body.getReader();
    const dec = new TextDecoder('utf-8');
    let buf = '';
    let done = false;
    while (!done) {
      const r = await reader.read();
      if (r.done) break;
      buf += dec.decode(r.value, { stream: true });
      let idx;
      while ((idx = buf.indexOf('\n')) >= 0) {
        let line = buf.slice(0, idx).replace(/\r$/, '');
        buf = buf.slice(idx + 1);
        line = line.trim();
        if (!line || !line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (!data) continue;
        if (data === '[DONE]') { done = true; break; }
        try {
          const j = JSON.parse(data);
          if (j.error) throw new Error(j.error.message || '模型返回错误');
          const delta = j.choices && j.choices[0] && (j.choices[0].delta?.content || j.choices[0].text);
          if (delta) onToken(delta);
        } catch (e) {
          if (e && e.message && e.message.includes('模型返回错误')) throw e;
        }
      }
    }
  }

  // ---------------- 资料检索 ----------------
  function tokenize(text) {
    const s = String(text || '').toLowerCase();
    const latin = (s.match(/[a-z][a-z0-9_\-]{1,}/g) || []).filter(x => x.length >= 2);
    const cjk = (s.match(/[\u4e00-\u9fa5]+/g) || []).join('');
    const grams = new Set();
    const stop = new Set(['什么', '怎么', '为什', '么是', '这题', '一下', '可以', '帮我', '解释', '区别', '哪些', '一个', '的是', '如何', '请', '一题', '这道', '道题', '为什么', '是什么', '有什么']);
    for (let i = 0; i < cjk.length - 1; i++) {
      const g = cjk.slice(i, i + 2);
      if (!stop.has(g)) grams.add(g);
    }
    return { latin: Array.from(new Set(latin)), grams: Array.from(grams) };
  }

  function answerText(q) {
    if (!q) return '';
    if (q.type === 'judge') return q.answer === 'T' ? '正确' : '错误';
    if (q.type === 'single') {
      const o = (q.options || []).find(x => x.key === q.answer);
      return o ? `${q.answer}. ${o.text}` : q.answer;
    }
    if (q.type === 'multi') {
      return (q.answer || []).map(k => { const o = (q.options || []).find(x => x.key === k); return o ? `${k}. ${o.text}` : k; }).join('；');
    }
    if (q.type === 'fill') return (q.blanks || []).map((b, i) => `第${i + 1}空：${b.answers[0]}`).join('；');
    if (q.type === 'match') return (q.pairs || []).map(p => `${p.left}→${p.right}`).join('；');
    return q.model || q.answer || '';
  }

  function retrieve(query, currentQ, topK = 3) {
    const bank = window.CYBER_QUIZ && window.CYBER_QUIZ.getBank ? window.CYBER_QUIZ.getBank() : null;
    if (!bank || !bank.questions) return [];
    const terms = tokenize(query);
    if (!terms.latin.length && !terms.grams.length) return [];
    const scored = [];
    for (const q of bank.questions) {
      if (currentQ && q.id === currentQ.id) continue;
      if (q.type === 'open') continue;
      const hay = [q.stem, q.code || '', q.knowledge, q.chapterName, answerText(q), q.explanation, q.model || '', ...(q.options || []).map(o => o.text)].join(' ').toLowerCase();
      let score = 0;
      for (const t of terms.latin) if (hay.includes(t)) score += 5;
      for (const g of terms.grams) if (hay.includes(g)) score += 1;
      if (q.knowledge && query.includes(q.knowledge)) score += 4;
      const qk = (q.knowledge || '').toLowerCase();
      if (terms.latin.length && terms.latin.every(t => qk.includes(t))) score += 4;
      if (/区别|对比|异同|不同/.test(query) && /对比|区别|异同/.test(qk)) score += 7;
      if (/是什么|什么是|含义|定义|概念|解释|介绍一下/.test(query) && (q.type === 'term' || q.type === 'short')) score += 8;
      if (/是什么|什么是|含义|定义|概念|解释|介绍一下/.test(query) && q.type === 'fill') score += 3;
      if (score >= 3) scored.push({ q, score });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK).map(x => x.q);
  }

  function docText(q) {
    const ans = answerText(q);
    const exp = (q.explanation || '').replace(/\s+/g, ' ').slice(0, 220);
    return `题目：${q.stem.replace(/\s+/g, ' ').slice(0, 220)}\n答案：${ans.slice(0, 220)}\n解析：${exp || '（无）'}`;
  }

  function isQuestionHelp(text) {
    return /这题|该题|本题|题干|选项|选哪|选什么|答案|对不对|错在|为什么错|为什么不对|为什么不是|怎么选|考什么|判断对错|帮我记住|一句话|怎么记|口诀/.test(String(text || ''));
  }

  function buildHint(q) {
    const tips = {
      judge: '判断题先找绝对化表述（绝对、所有、一定、唯一），再核对定义里的限定条件；题干越绝对，越要警惕。',
      single: '单选题逐一对照定义和限定词，先排除明显不符的选项，再在剩下的选项里找课件原话。',
      multi: '多选题按全对计分，逐项找课件依据；宁少选一个，也不要选没把握的。',
      fill: '先在草稿上列出课件里的分类、数量或步骤，再逐空填写专业术语。',
      match: '先配对最有把握的，再用排除法处理剩下的项。',
      term: '术语解释按“定义 + 关键属性 + 作用/例子”三句话组织。',
      short: '简答题先列 3–5 个关键词，再按点展开；阅卷按点给分。',
      calc: '数制题按权展开或除基取余；表达式题注意类型/优先级；代码阅读先列变量值表。',
      analysis: '算法设计先写原型并解释参数/返回值，再写实现，最后写 main 调用。',
      open: '开放题结合课程知识点，写具体经历或建议，不要空泛。'
    };
    const lines = [`这题考的是「${q.knowledge || q.typeName}」。`, tips[q.type] || '先回到课件中的定义和分类，再对照题目条件。'];
    if (q.examMode) lines.push('考试模式下我只给思路，不公布答案。');
    else lines.push('先自己判断，提交后我可以结合正确答案和解析，帮你复盘错因。');
    return lines.join('\n\n');
  }

  function buildPrompt(userText) {
    refreshContext();
    const q = currentCtx;
    const help = q && isQuestionHelp(userText);
    pendingRefs = [];

    // 已提交且问的是本题：用干净的“答案/解析/错因”格式，避免模型复述长题干
    if (q && q.answerVisible && help) {
      const parts = [];
      if (q.code) parts.push(`代码：\n${q.code.slice(0, 700)}`);
      parts.push(`参考答案：${(q.correctAnswer || '').slice(0, 420)}`);
      if (q.explanation) parts.push(`解析：${q.explanation.slice(0, 420)}`);
      if (q.model && q.type !== 'judge' && q.type !== 'single' && q.type !== 'multi') parts.push(`参考要点：${q.model.slice(0, 500)}`);
      parts.push(`学生作答：${q.userAnswer || '未作答'}`);
      parts.push(`学生问题：${userText}`);
      pendingRefs.push(q.knowledge || q.typeName);
      return parts.join('\n');
    }

    const docs = retrieve(`${userText} ${q && q.answerVisible ? q.stem + ' ' + (q.knowledge || '') : ''}`, q, 3);
    pendingDocs = docs;
    docs.forEach(d => { if (d.knowledge && !pendingRefs.includes(d.knowledge)) pendingRefs.push(d.knowledge); });

    const blocks = [];
    if (docs.length) {
      blocks.push('【课程资料】\n' + docs.map((d, i) => `[${i + 1}] ${docText(d)}`).join('\n\n'));
    }
    if (q && q.answerVisible) {
      const opts = (q.options || []).map(o => `${o.key}. ${o.text}`).join('\n');
      let qb = `【当前题目】${q.stem}`;
      if (q.code) qb += `\n代码：\n${q.code.slice(0, 700)}`;
      if (q.context) qb += `\n背景：${q.context.slice(0, 260)}`;
      if (opts) qb += `\n选项：\n${opts}`;
      qb += `\n题型：${q.typeName}；知识点：${q.knowledge || '未标注'}；学生作答：${q.userAnswer || '未作答'}`;
      qb += `\n正确答案：${(q.correctAnswer || '').slice(0, 420)}`;
      if (q.explanation) qb += `\n解析：${q.explanation.slice(0, 420)}`;
      blocks.push(qb);
      if (q.knowledge && !pendingRefs.includes(q.knowledge)) pendingRefs.push(q.knowledge);
    }
    if (!blocks.length) blocks.push('【课程资料】未检索到直接相关的题库条目。');
    blocks.push(`【学生问题】${userText}`);
    return blocks.join('\n\n').slice(0, 5200);
  }

  // ---------------- 发送 ----------------
  function docsBlock(docs) {
    if (!docs || !docs.length) return '';
    const d = docs[0];
    const stem = (d.stem || '').replace(/\s+/g, ' ').slice(0, 220);
    const ans = answerText(d).replace(/\s+/g, ' ').slice(0, 300);
    const exp = (d.explanation || '').replace(/\s+/g, ' ').slice(0, 240);
    return `【题库依据 · ${d.knowledge || '相关知识点'}】\n题目：${stem}\n答案：${ans}${exp ? `\n解析：${exp}` : ''}`;
  }

  function referenceBlock(q) {
    if (!q) return '';
    const lines = [`【题库参考答案】${(q.correctAnswer || '').slice(0, 420)}`];
    if (q.userAnswer && q.userAnswer !== '未作答') lines.push(`【你的作答】${q.userAnswer.slice(0, 220)}`);
    if (q.explanation) lines.push(`【解析】${q.explanation.slice(0, 500)}`);
    return lines.join('\n');
  }

  async function send(text) {
    const value = String(text || '').trim();
    if (!value || aiBusy) return;
    refreshContext();
    if (ONLINE_HOSTED) {
      aiMessages.push({ role: 'user', content: value, at: Date.now() });
      aiMessages.push({
        role: 'assistant',
        content: '这是 GitHub Pages 在线静态版，不包含本地 Qwen 模型。\n\n题库、判分、错题本、搜索都可以正常使用；需要 AI 讲解，请使用你本地的完整 AI 版压缩包，在电脑上双击「启动AI助教.bat」运行。GitHub 仓库只托管静态题库。',
        at: Date.now(),
        refs: ['在线版说明']
      });
      saveMessages(); renderMessages(); renderQuick();
      return;
    }
    const ctxNow = currentCtx;
    if (ctxNow && !ctxNow.answerVisible && isQuestionHelp(value)) {
      aiMessages.push({ role: 'user', content: value, at: Date.now() });
      aiMessages.push({ role: 'assistant', content: buildHint(ctxNow), at: Date.now(), refs: [ctxNow.knowledge || ctxNow.typeName, '课件提示'].filter(Boolean) });
      saveMessages();
      renderMessages();
      renderQuick();
      return;
    }
    const helpVisible = !!(ctxNow && ctxNow.answerVisible && isQuestionHelp(value));
    const refPrefix = helpVisible ? referenceBlock(ctxNow) : '';
    pendingDocs = [];
    if (aiOnline !== 'online') {
      await checkHealth(true);
      if (aiOnline !== 'online') {
        aiMessages.push({ role: 'assistant', content: '本地模型未连接，暂时不能回答。请先双击网站根目录的「启动AI助教.bat」，等待模型加载完成后点“重试连接”。', at: Date.now(), error: true });
        saveMessages(); renderMessages(); return;
      }
    }
    const prompt = buildPrompt(value);
    const docPrefix = (!refPrefix && pendingDocs.length) ? docsBlock(pendingDocs) : '';
    const modelLabel = docPrefix ? '【小安讲解 · 0.5B，可能有误，以上方题库依据为准】' : '【小安讲解】';
    const prefix = refPrefix || docPrefix || '';
    const history = aiMessages.slice(-6).map(m => ({ role: m.role, content: m.content.slice(0, 500) }));
    aiMessages.push({ role: 'user', content: value, at: Date.now() });
    const assistant = {
      role: 'assistant',
      content: prefix ? prefix + '\n\n' + modelLabel + '\n' : '',
      prefix,
      modelLabel,
      at: Date.now(),
      streaming: true,
      refs: []
    };
    aiMessages.push(assistant);
    saveMessages();
    renderMessages();
    aiBusy = true;
    renderQuick();
    updateSendButton();
    const streamEl = body.querySelector(`[data-mi="${aiMessages.length - 1}"] .ai-bubble`);
    const ctrl = new AbortController();
    aiController = ctrl;
    let acc = '';
    let lastPaint = 0;
    const paint = (final) => {
      if (!streamEl) return;
      const base = assistant.prefix ? assistant.prefix + '\n\n' + assistant.modelLabel + '\n' : '';
      const content = final ? (assistant.content || base + acc) : base + acc;
      streamEl.innerHTML = renderMarkdown(content) + (final ? '' : '<span class="ai-cursor">▍</span>');
      scrollBottom();
    };
    try {
      if (assistant.prefix) paint(false);
      const payload = [{ role: 'system', content: SYSTEM_PROMPT }, ...history, { role: 'user', content: prompt }];
      await streamChat(payload, token => {
        acc += token;
        const now = performance.now();
        if (now - lastPaint > 45) { lastPaint = now; paint(false); }
      }, ctrl.signal);
      if (!acc.trim()) acc = '（模型没有返回内容，请换个问法再试。）';
      assistant.content = (assistant.prefix ? assistant.prefix + '\n\n' + assistant.modelLabel + '\n' : '') + acc.trim();
      assistant.streaming = false;
      assistant.refs = pendingRefs.slice(0, 4);
      paint(true);
      if (assistant.refs.length) {
        const ref = document.createElement('div');
        ref.className = 'ai-ref';
        ref.textContent = '参考：' + assistant.refs.join(' · ');
        streamEl.appendChild(ref);
      }
    } catch (e) {
      if (e.name === 'AbortError') {
        assistant.content = (assistant.prefix ? assistant.prefix + '\n\n' + assistant.modelLabel + '\n' : '') + (acc.trim() ? acc.trim() + '\n\n（已停止生成）' : '（已停止生成）');
      } else {
        assistant.content = (assistant.prefix ? assistant.prefix + '\n\n' + assistant.modelLabel + '\n' : '') + `连接本地模型失败：${e.message}\n\n请确认「启动AI助教.bat」的黑色窗口仍在运行，然后点上方状态或重试。`;
        setStatus('offline');
      }
      assistant.streaming = false;
      assistant.error = e.name !== 'AbortError';
      paint(true);
    } finally {
      aiBusy = false;
      aiController = null;
      saveMessages();
      renderMessages();
      renderQuick();
      updateSendButton();
      scrollBottom(true);
    }
  }

  function updateSendButton() {
    if (!sendBtn) return;
    if (aiBusy) {
      sendBtn.classList.add('stop');
      sendBtn.innerHTML = ICON_STOP;
      sendBtn.title = '停止生成';
      sendBtn.disabled = false;
    } else {
      sendBtn.classList.remove('stop');
      sendBtn.innerHTML = ICON_SEND;
      sendBtn.title = '发送';
      sendBtn.disabled = false;
    }
  }

  function scrollBottom(force) {
    if (!body) return;
    if (force || body.scrollHeight - body.scrollTop - body.clientHeight < 140) {
      body.scrollTop = body.scrollHeight;
    }
  }

  // ---------------- Markdown 轻渲染 ----------------
  function renderMarkdown(text) {
    let s = esc(text || '');
    const blocks = [];
    s = s.replace(/```([\s\S]*?)```/g, (m, code) => {
      const i = blocks.length;
      blocks.push(`<pre><code>${code.trim()}</code></pre>`);
      return `\u0000B${i}\u0000`;
    });
    const lines = s.split('\n');
    const out = [];
    let list = null;
    const closeList = () => { if (list) { out.push(`</${list}>`); list = null; } };
    const inline = (str) => str
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');
    for (let raw of lines) {
      const line = raw.replace(/\s+$/, '');
      const t = line.trim();
      if (!t) { closeList(); continue; }
      const bm = t.match(/^\u0000B(\d+)\u0000$/);
      if (bm) { closeList(); out.push(blocks[Number(bm[1])] || ''); continue; }
      const heading = t.match(/^#{1,4}\s+(.+)$/);
      if (heading) { closeList(); out.push(`<p><strong>${inline(heading[1])}</strong></p>`); continue; }
      const ul = t.match(/^[-*•]\s+(.+)$/);
      if (ul) { if (list !== 'ul') { closeList(); out.push('<ul>'); list = 'ul'; } out.push(`<li>${inline(ul[1])}</li>`); continue; }
      const ol = t.match(/^(\d+)[.、)]\s+(.+)$/);
      if (ol) { if (list !== 'ol') { closeList(); out.push('<ol>'); list = 'ol'; } out.push(`<li>${inline(ol[2])}</li>`); continue; }
      closeList();
      out.push(`<p>${inline(t)}</p>`);
    }
    closeList();
    return out.join('');
  }

  // ---------------- 打开/关闭 ----------------
  function openAI() {
    document.body.classList.add('ai-open');
    panel.setAttribute('aria-hidden', 'false');
    refreshContext();
    if (!aiMessages.length) renderMessages();
    renderQuick();
    updateSendButton();
    checkHealth(true);
    setTimeout(() => { input.focus(); }, 120);
  }
  function closeAI() {
    document.body.classList.remove('ai-open');
    panel.setAttribute('aria-hidden', 'true');
  }

  function newChat() {
    if (!aiMessages.length) { renderMessages(); return; }
    if (!window.confirm('清空当前 AI 对话？')) return;
    aiMessages = [];
    saveMessages();
    renderMessages();
    renderQuick();
    toastAI('已开始新对话');
  }

  function toastAI(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.className = 'toast show';
    clearTimeout(t._aiTimer);
    t._aiTimer = setTimeout(() => { t.className = 'toast'; }, 1800);
  }

  // ---------------- 事件 ----------------
  document.addEventListener('click', e => {
    if (e.target.closest('[data-ai-open]')) { e.preventDefault(); openAI(); return; }
    if (e.target.closest('[data-ai-close]')) { e.preventDefault(); closeAI(); return; }
    if (e.target.closest('[data-ai-clear]')) { e.preventDefault(); newChat(); return; }
    if (e.target.closest('[data-ai-retry]')) { e.preventDefault(); checkHealth(true); toastAI('正在重新连接…'); return; }
    const p = e.target.closest('[data-ai-prompt]');
    if (p && !aiBusy) { e.preventDefault(); const text = p.dataset.aiPrompt; input.value = ''; autoGrow(); send(text); return; }
    if (e.target.closest('#aiSend')) {
      e.preventDefault();
      if (aiBusy) { if (aiController) aiController.abort(); return; }
      const text = input.value.trim();
      if (!text) return;
      input.value = ''; autoGrow();
      send(text);
    }
  });

  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') {
      e.preventDefault();
      if (document.body.classList.contains('ai-open')) closeAI(); else openAI();
      return;
    }
    if (e.key === 'Escape' && document.body.classList.contains('ai-open')) {
      if (document.querySelector('.modal-mask')) return;
      closeAI();
    }
    if (e.key === 'Enter' && e.target === input && !e.shiftKey) {
      e.preventDefault();
      if (aiBusy) return;
      const text = input.value.trim();
      if (!text) return;
      input.value = ''; autoGrow();
      send(text);
    }
  });

  input.addEventListener('input', autoGrow);
  function autoGrow() {
    input.style.height = 'auto';
    input.style.height = Math.min(108, input.scrollHeight) + 'px';
  }

  // 每次页面重渲染后，补状态点 & 上下文
  let syncTimer = null;
  function syncLoop() {
    refreshContext();
    // 顶栏/练习页按钮是动态渲染的，状态点也会被替换，这里重新上色
    if (aiOnline !== 'unknown') {
      const cls = aiOnline === 'online' ? 'online' : aiOnline === 'loading' ? 'loading' : 'offline';
      $$('[data-ai-dot], [data-ai-status-dot]').forEach(el => {
        el.classList.remove('online', 'loading', 'offline');
        el.classList.add(cls);
      });
    }
  }
  syncTimer = setInterval(syncLoop, 1200);
  window.addEventListener('beforeunload', () => { if (syncTimer) clearInterval(syncTimer); });

  // 初始化
  updateSendButton();
  if (ONLINE_HOSTED) {
    setStatus('hosted');
    renderMessages();
  } else {
    setStatus('unknown');
    checkHealth(false);
  }
  if (!ONLINE_HOSTED) {
    healthTimer = setInterval(() => {
      if (document.body.classList.contains('ai-open') || aiOnline === 'unknown') checkHealth(false);
    }, 8000);
  }
  window.addEventListener('beforeunload', () => clearInterval(healthTimer));
})();
