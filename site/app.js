// 書庫網頁：讀 library.json（由 tools/books.py build 產生）與各章 Markdown，在瀏覽器排版。
{
const $ = id => document.getElementById(id);
const app = $('app'), q = $('q'), KEY = 'pro-books';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- 閱讀進度（只存在這個瀏覽器） ---------- */
const blank = { done: {}, last: '', at: {}, checks: {} };
let st = { ...blank };
try { st = { ...blank, ...JSON.parse(localStorage.getItem(KEY)) }; } catch (e) { /* 無法讀取時從空白開始 */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 無痕模式可能不能寫入 */ } };

/* ---------- 讀檔 ---------- */
let B = [];
const cache = new Map();
const get = path => {
  if (!cache.has(path)) {
    cache.set(path, fetch(path).then(r => {
      if (!r.ok) throw new Error(r.status + ' ' + path);
      return r.text();
    }).then(t => t.replace(/\r/g, '')).catch(e => { cache.delete(path); throw e; }));
  }
  return cache.get(path);
};
const dir = b => `books/${b.slug}/`;
const cid = (b, c) => b.slug + '-' + c.id;
const find = id => { for (const b of B) for (const c of b.chapters) if (cid(b, c) === id) return { b, c, i: b.chapters.indexOf(c) }; };

/* ---------- Markdown 轉成畫面 ---------- */
// 中文標點旁的 ** 在 CommonMark 不算粗體，先換成 <strong>；程式碼區塊不動。
const bold = md => md.split(/(^ *```[\s\S]*?^ *```)/m).map((t, i) => i % 2 ? t : t.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')).join('');
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

const tableView = (t, mini) => {
  const heads = [...t.querySelectorAll('th')].map(x => x.innerHTML), rows = [...t.querySelectorAll('tbody tr')].map(r => [...r.children].map(x => x.innerHTML));
  if (t.closest('.fork')) return el(`<div class="fork"><h3 class="sl-text-title">卡住時</h3>${rows.map(r => `<div><div class="sl-card">${r[0]}</div><span class="to" aria-hidden="true">→</span><div class="sl-card"><strong>${r[1]}</strong></div></div>`).join('')}</div>`);
  if (mini && (heads.length > 2 || rows.length > 4)) return el(`<div class="sl-panel mini sl-text-label">${t.outerHTML}</div>`);
  return el(`<div class="sl-panel rows">${rows.map(r => `<div><div><div class="sl-card-label">${heads[0]}</div><div><strong>${r[0] || '&nbsp;'}</strong></div></div><div class="rest">${r.slice(1).map((v, i) => v.trim() ? `<div><div class="sl-card-label">${heads[i + 1]}</div><div>${v}</div></div>` : '').join('')}</div></div>`).join('')}</div>`);
};
// 倉庫內的相對連結換成本站的頁面，圖片補上資料夾。
const hrefOf = (href, b) => {
  if (/^([a-z]+:|#)/i.test(href)) return href;
  const path = new URL(href, 'https://x/' + dir(b)).pathname.slice(1);
  const m = path.match(/^books\/([^/]+)\/(?:(\d\d)-[^/]*|README)\.md$/);
  return m ? (m[2] ? `#read-${m[1]}-${m[2]}` : `#book-${m[1]}`) : path;
};
const render = (md, b, mini = false) => {
  const d = document.createElement('template');
  d.innerHTML = marked.parse(bold(md));
  const r = d.content, heads = [];
  r.querySelectorAll('table').forEach(t => { const f = t.closest('.fork'); (f || t).replaceWith(tableView(t, mini)); });
  r.querySelectorAll('h2').forEach((h, i) => { h.className = 'sl-text-title'; h.id = 's' + i; heads.push(h.textContent); });
  r.querySelectorAll('li > input[type=checkbox], li > p > input[type=checkbox]').forEach(x => {
    const li = x.closest('li'); x.remove();
    const text = li.querySelector('p') ? li.querySelector('p').innerHTML : li.innerHTML;
    li.innerHTML = `<label class="sl-check"><input type="checkbox"><span>${text}</span></label>`;
    li.parentElement.className = 'checks sl-card';
  });
  r.querySelectorAll('img').forEach(x => {
    x.setAttribute('src', dir(b) + x.getAttribute('src'));
    const f = document.createElement('figure'); f.className = 'sl-card fig';
    const p = x.parentElement; p.replaceWith(f); f.append(x);
  });
  r.querySelectorAll('p > em:first-child').forEach(x => { if (x.textContent.startsWith('圖：')) x.parentElement.className = 'sl-text-caption muted'; });
  r.querySelectorAll('pre').forEach(x => {
    const w = document.createElement('div'); w.className = 'sl-card code';
    x.replaceWith(w); w.append(x, el('<span><button class="sl-btn" data-copy>複製</button></span>'));
  });
  r.querySelectorAll('a').forEach(a => a.setAttribute('href', hrefOf(a.getAttribute('href'), b)));
  const box = document.createElement('div'); box.append(r);
  return { html: box.innerHTML, heads, text: box.textContent.replace(/\s+/g, ' ') };
};
const body = md => md.replace(/^# .*\n/, '').replace(/^\s*> .*\n/, '');

/* ---------- 圖解跨頁：spreads.md 用 {{代號}} 引用書稿 ---------- */
const expand = (text, src) => {
  const code = [...src.matchAll(/^( *)```text\n([\s\S]*?)^ *```/gm)].map(m => '```text\n' + m[2].replace(new RegExp('^' + m[1], 'gm'), '') + '```');
  const tables = (src.match(/(?:^ *\|.*\|\n?)+/gm) || []).map(t => t.replace(/^ +/gm, '').trim().split('\n'));
  return text.replace(/\{\{([a-z]+)(?::([\w-]+))?(?::(\d+)-(\d+))?\}\}/g, (all, k, a, x, y) => {
    if (k === 'img') return src.match(new RegExp(`!\\[[^\\]]*\\]\\(images/${a}\\.\\w+\\)\\n\\n\\*圖：.*\\*`))[0];
    if (k === 'code') return code[a - 1];
    if (k === 'checks') return src.match(/^- \[ \] .+/gm).join('\n');
    if (k === 'stuck') return '<div class="fork">\n\n' + tables[tables.length - 1].join('\n') + '\n\n</div>';
    const t = tables[a - 1];
    return (x ? [...t.slice(0, 2), ...t.slice(+x + 1, +y + 2)] : t).join('\n');
  });
};
const parts = (all, id) => {
  const m = all.match(new RegExp(`^# ${id}\\n([\\s\\S]*?)(?=^# \\d|(?![\\s\\S]))`, 'm'));
  return m ? m[1].split(/^## /m).slice(1).map(p => { const n = p.indexOf('\n'), [l, r] = p.slice(n + 1).split('\n>>>\n'); return { t: p.slice(0, n), l, r }; }) : [];
};
const spreadsOf = async (b, c) => b.spreads ? parts(await get(dir(b) + 'spreads.md'), c.id) : [];

/* ---------- 共用元件 ---------- */
const at = id => st.at[id] ? '-p' + (st.at[id] + 1) : '';
const count = b => b.chapters.filter(c => st.done[cid(b, c)]).length;
const progress = b => { const n = count(b), p = Math.round(n / b.chapters.length * 100);
  return `<div class="sl-progress"><div class="sl-progress-head"><span>已讀章節</span><span class="sl-progress-num">${n} / ${b.chapters.length}</span></div><div class="sl-progress-track" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(b.title)}閱讀進度"><div class="sl-progress-fill" style="width:${p}%"></div></div></div>`; };
const item = (hash, title, meta, badge = '', cur = false) => `<li><button class="sl-list-item" data-go="${hash}"${cur ? ' aria-current="page"' : ''}><span class="between"><span>${esc(title)}</span>${badge}</span>${meta ? `<span class="sl-list-meta">${esc(meta)}</span>` : ''}</button></li>`;
const problems = (b, n) => b.problems.slice(0, n).map(p => item(`read-${b.slug}-${p.to}`, p.q, `第 ${+p.to} 章　${b.chapters.find(c => c.id === p.to).name}`)).join('');
const READ = '<span class="sl-badge sl-badge-success">已讀</span>';

/* ---------- 幾何封面：book.json 的 cover 選一種 ---------- */
const COVER = {
  converge: ['t0', [[5, 34], [4, 68], [3, 102], [2, 136]].map(([n, y]) => Array.from({ length: n }, (_, i) => `<circle cx="${100 + (i - (n - 1) / 2) * 34}" cy="${y}" r="9" fill="var(--on-slate)"/>`).join('')).join('') + '<circle cx="100" cy="178" r="18" fill="var(--amber)"/>'],
  overlap: ['t1', '<circle cx="76" cy="104" r="50" fill="var(--surface-slate)"/><circle cx="124" cy="104" r="50" fill="var(--amber-soft)"/><path d="M100 60.1a50 50 0 0 1 0 87.8a50 50 0 0 1 0-87.8z" fill="var(--on-amber)"/>'],
  steps: ['t2', '<rect x="30" y="136" width="44" height="44" fill="var(--surface-slate)"/><rect x="78" y="92" width="44" height="88" fill="var(--surface-slate)"/><rect x="126" y="48" width="44" height="132" fill="var(--amber)"/>'],
};
const cover = b => COVER[b.cover] || COVER.steps;
const front = (b, tag) => `<${tag} class="front ${cover(b)[0]}"${tag === 'button' ? ` data-go="book-${b.slug}" aria-label="打開《${esc(b.title)}》"` : ''}><svg viewBox="0 0 200 206" aria-hidden="true">${cover(b)[1]}</svg><span class="sl-text-title">${esc(b.title)}</span></${tag}>`;

/* ---------- 首頁書架 ---------- */
const shelf = (b, n) => { const ls = b.chapters.map(c => c.size), lo = Math.min(...ls), hi = Math.max(...ls);
  return `<section class="shelf" aria-label="${esc(b.title)}"><div class="stand">${front(b, 'button')}</div>
  <ul class="spines">${b.chapters.map((c, i) => { const id = cid(b, c), k = (c.size - lo) / (hi - lo || 1), done = st.done[id], cur = st.last === id;
    return `<li style="flex:${(1 + k * .5).toFixed(2)} 1 0;height:${Math.round(212 + k * 48)}px"><button class="spine t${[0, 2, 3, 1, 3, 2][(i + n * 3) % 6]}" data-go="read-${id}" aria-label="第 ${+c.id} 章 ${esc(c.name)}${done ? '，已讀' : ''}${cur ? '，上次讀到' : ''}"><span class="sl-text-label">${+c.id}</span><span class="name sl-text-label">${esc(c.name)}</span><span class="mark sl-text-caption">${cur ? '讀' : done ? '✓' : ''}</span></button></li>`; }).join('')}</ul>
  <div class="info"><div class="tight"><h2 class="sl-text-title">${esc(b.title)}</h2><p class="sl-text-body muted long">${esc(b.description)}</p></div>${progress(b)}</div></section>`; };
const home = () => {
  const l = st.last && find(st.last);
  return `<div class="hello"><div class="tight"><h1 class="sl-text-display">今天想做出什麼？</h1><p class="sl-text-body muted">點封面看整本，點書背直接翻到那一章。書背越高，內容越長；✓ 是讀過的。</p></div>
  <section class="sl-card sl-card-slate resume">${l ? `<div><div class="sl-card-label">上次讀到第 ${+l.c.id} 章</div><div class="sl-text-body on-slate">${esc(l.c.name)}</div></div><button class="sl-btn sl-btn-primary" data-go="read-${st.last}${at(st.last)}">繼續閱讀</button>` : '<div><div class="sl-card-label">還沒有閱讀紀錄</div><div class="sl-text-body on-slate">從架上挑一本開始</div></div>'}</section></div>
  ${B.map(shelf).join('')}
  <section class="section stack"><h2 class="sl-text-title">從問題開始</h2><div class="ask">${B.filter(b => b.problems.length).map(b => `<div class="sl-panel"><h3 class="sl-text-label">${esc(b.title)}</h3><ul class="sl-list">${problems(b, 3)}</ul></div>`).join('')}</div></section>`;
};

/* ---------- 書籍頁 ---------- */
let tab = 'chapters';
const about = async b => { // README 去掉書名、目錄和已經做成分頁的問題表
  const md = (await get(dir(b) + 'README.md')).replace(/^# .*\n/, '').replace(/^## 目錄[\s\S]*$/m, '').replace(/^\|[^\n]*先看 \|\n(?:\|.*\n?)+/m, '');
  return `<div class="prose sl-text-body half">${render(md, b).html}</div>`;
};
const book = async b => {
  const n = count(b), nx = b.chapters.find(c => !st.done[cid(b, c)]) || b.chapters[0];
  const tabs = [['chapters', '章節'], ...(b.problems.length ? [['problems', '依問題查']] : []), ['about', '怎麼用'], ['agent', '給 agent 用']];
  const body = tab === 'about' ? await about(b)
    : tab === 'problems' ? `<div class="sl-panel half"><ul class="sl-list">${problems(b, 99)}</ul></div>`
    : tab === 'agent' ? `<div class="sl-panel half"><h2 class="sl-text-title">讓 agent 用這本書</h2><p class="sl-text-body">把這段話貼給 agent，它會先讀索引，再只讀需要的章節。</p><div class="sl-card code"><pre class="sl-text-body">請讀 ${esc(new URL('llms.txt', location.href.split('#')[0]).href)}，用《${esc(b.title)}》協助我。先問清楚我的目標，再挑需要的章節。</pre><span><button class="sl-btn" data-copy>複製</button></span></div></div>`
    : `<ul class="sl-list chapters">${b.chapters.map(c => item('read-' + cid(b, c), `第 ${+c.id} 章　${c.name}`, c.summary, st.done[cid(b, c)] ? READ : st.last === cid(b, c) ? '<span class="sl-badge sl-badge-amber">讀到這</span>' : '')).join('')}</ul>`;
  return `<div class="bookhead">${front(b, 'div')}<div class="stack"><div class="row"><span class="sl-badge">${esc(b.status)}</span></div><h1 class="sl-text-display">${esc(b.title)}</h1><p class="sl-text-body">${esc(b.description)}</p><div class="half">${progress(b)}</div><div class="row"><button class="sl-btn sl-btn-primary" data-go="read-${cid(b, nx)}${at(cid(b, nx))}">${n ? '繼續閱讀' : '開始閱讀'}</button><button class="sl-btn" data-go="home">返回書架</button></div></div></div>
  <section class="section"><div class="sl-tabs" role="tablist">${tabs.map(t => `<button class="sl-tab" role="tab" data-tab="${t[0]}" aria-selected="${tab === t[0]}">${t[1]}</button>`).join('')}</div>${body}</section>`;
};

/* ---------- 閱讀頁：跨頁與全文 ---------- */
const spread = async ({ b, c, i }, sp, k) => {
  const id = cid(b, c), m = sp.length, x = sp[k], p = b.chapters[i - 1], n = b.chapters[i + 1], pc = Math.round((k + 1) / m * 100);
  const src = await get(dir(b) + c.file), side = t => render(expand(t, src), b, true).html;
  const back = k ? `read-${id}-p${k}` : p ? `read-${cid(b, p)}-p${(await spreadsOf(b, p)).length}` : '';
  return `<div class="stack"><div class="bar"><button class="sl-btn" data-go="book-${b.slug}">返回本書</button><select class="sl-select pick" id="pick" aria-label="切換章節">${b.chapters.map(y => `<option value="read-${cid(b, y)}"${y === c ? ' selected' : ''}>第 ${+y.id} 章　${esc(y.name)}</option>`).join('')}</select><span class="sl-text-label muted pos">跨頁 ${k + 1} / ${m}</span><button class="sl-btn" data-go="read-${id}-full">讀全文</button></div>
  <article class="sl-card spread"><div class="page prose sl-text-body"><h1 class="sl-text-display">${esc(x.t)}</h1>${side(x.l)}</div><div class="page prose sl-text-body">${side(x.r)}</div></article>
  <div class="turn"><button class="sl-btn" id="prev" ${back ? `data-go="${back}"` : 'disabled'}>上一頁</button><div class="sl-progress"><div class="sl-progress-track" role="progressbar" aria-valuenow="${pc}" aria-valuemin="0" aria-valuemax="100" aria-label="本章翻到第 ${k + 1} 頁"><div class="sl-progress-fill" style="width:${pc}%"></div></div></div>${k < m - 1 ? `<button class="sl-btn sl-btn-primary" id="next" data-go="read-${id}-p${k + 2}">下一頁</button>` : `<button class="sl-btn sl-btn-primary" id="next" data-done="${id}">${n ? '讀完，下一章' : '讀完這本'}</button>`}</div></div>`;
};
const reader = async ({ b, c, i }, hasSpread) => {
  const id = cid(b, c), p = b.chapters[i - 1], n = b.chapters[i + 1], r = render(body(await get(dir(b) + c.file)), b);
  return `<div class="reader"><nav class="side stack" id="side" aria-label="章節"><button class="sl-btn" data-go="book-${b.slug}">返回本書</button><ul class="sl-list">${b.chapters.map(x => item('read-' + cid(b, x), +x.id + '　' + x.name, '', st.done[cid(b, x)] ? READ : '', x === c)).join('')}</ul></nav>
  <article class="stack"><div class="toggle"><button class="sl-btn" id="toc" aria-expanded="false" aria-controls="side">切換章節</button></div>${hasSpread ? `<div><button class="sl-btn" data-go="read-${id}${at(id)}">看跨頁</button></div>` : ''}<div class="tight"><span class="sl-text-label muted">${esc(b.title)}</span><h1 class="sl-text-display">第 ${+c.id} 章　${esc(c.name)}</h1><p class="sl-text-body muted">${esc(c.summary)}</p></div>
  <div class="prose sl-text-body">${r.html}</div>
  <div class="row section"><button class="sl-btn sl-btn-primary" data-done="${id}">${n ? '讀完，下一章' : '讀完這本'}</button>${p ? `<button class="sl-btn" data-go="read-${cid(b, p)}">看上一章</button>` : ''}</div></article>
  <aside class="side outline stack" aria-label="本頁大綱"><span class="sl-text-label muted">本頁大綱</span><ul class="sl-list">${r.heads.map((h, k) => `<li><button class="sl-list-item" data-jump="s${k}">${esc(h)}</button></li>`).join('')}</ul></aside></div>`;
};

/* ---------- 搜尋：第一次搜尋時才讀全部章節 ---------- */
let index;
const buildIndex = () => index = index || Promise.all(B.flatMap(b => b.chapters.map(async c => {
  const src = await get(dir(b) + c.file), sp = await spreadsOf(b, c);
  return { b, c, text: render(body(src), b).text, pages: sp.map(x => x.t + ' ' + render(expand(x.l + '\n\n' + x.r, src), b, true).text) };
}))).catch(e => { index = null; throw e; });
const results = async t => {
  const k = t.trim().toLowerCase(), hit = [];
  for (const { b, c, text, pages } of await buildIndex()) {
    const pos = text.toLowerCase().indexOf(k), top = (c.name + c.summary).toLowerCase().includes(k), pg = pages.findIndex(x => x.toLowerCase().includes(k)) + 1;
    if (!top && pos < 0 && !pg) continue;
    const from = pos >= 0 ? text : pages[pg - 1] || '', p = from.toLowerCase().indexOf(k);
    hit.push({ b, c, top, go: `read-${cid(b, c)}${pg ? '-p' + pg : b.spreads && pos >= 0 ? '-full' : ''}`, s: top ? c.summary : `…${from.slice(Math.max(0, p - 24), p + 50)}…` });
  }
  hit.sort((x, y) => y.top - x.top);
  return hit.length ? `<div class="stack"><h1 class="sl-text-display">找到 ${hit.length} 章</h1><div class="sl-panel"><ul class="sl-list">${hit.map(h => item(h.go, `第 ${+h.c.id} 章　${h.c.name}`, h.s, `<span class="sl-badge">${esc(h.b.short)}</span>`)).join('')}</ul></div></div>`
    : `<div class="stack half"><h1 class="sl-text-display">找不到「${esc(t.trim())}」</h1><p class="sl-text-body muted">換個說法，或從這些問題找起。</p><div class="sl-panel"><ul class="sl-list">${B.map(b => problems(b, 2)).join('')}</ul></div></div>`;
};

/* ---------- 換頁 ---------- */
const LOADING = '<div class="stack half" role="status"><h1 class="sl-text-title">載入中</h1></div>';
const ERROR = '<div class="stack half" role="alert"><h1 class="sl-text-title">內容載入失敗</h1><p class="sl-text-body muted">可能是網路中斷。你的閱讀進度沒有受影響。</p><div class="row"><button class="sl-btn sl-btn-primary" data-retry>重新載入</button><button class="sl-btn" data-go="home">返回書架</button></div></div>';
let turn = 0;
// 只有最後一次換頁能畫到畫面上；讀檔超過 0.2 秒才顯示載入中。
const show = async (make, { title = '', keep = false } = {}) => {
  const me = ++turn, y = scrollY, wait = setTimeout(() => { if (me === turn) app.innerHTML = LOADING; }, 200);
  let html;
  try { html = await make(); } catch (e) { console.error(e); html = ERROR; }
  clearTimeout(wait);
  if (me !== turn) return false;
  app.innerHTML = html; document.title = (title ? title + '｜' : '') + '專業書庫'; scrollTo(0, keep ? y : 0);
  return html !== ERROR;
};
// 舊版網址（#/books/<代號>/<檔名>）轉到新頁面。
const legacy = h => { const m = h.match(/^\/books\/([^/?]+)\/?(?:(\d\d)-)?/); return m ? (m[2] ? `read-${m[1]}-${m[2]}` : `book-${m[1]}`) : 'home'; };
const route = async (keep = false) => {
  let h = location.hash.slice(1);
  if (h.startsWith('/')) { h = legacy(h); history.replaceState(null, '', '#' + h); }
  q.value = '';
  const b = h.startsWith('book-') && B.find(x => x.slug === h.slice(5));
  if (b) return show(() => book(b), { title: b.title, keep });
  const m = h.match(/^read-(.+-\d\d)(?:-(full|p\d+))?$/), f = m && find(m[1]);
  if (!f) return show(home, { keep });
  const id = m[1]; let page = -1;
  const ok = await show(async () => {
    const sp = await spreadsOf(f.b, f.c);
    if (!sp.length || m[2] === 'full') return reader(f, sp.length);
    page = Math.min(Math.max(m[2] ? +m[2].slice(1) - 1 : 0, 0), sp.length - 1);
    return spread(f, sp, page);
  }, { title: f.c.name });
  if (!ok) return;
  st.last = id; if (page >= 0) st.at[id] = page; save();
  app.querySelectorAll('.checks input').forEach((x, k) => { const key = id + ':' + k; x.id = 'ck' + k; x.checked = !!st.checks[key]; x.onchange = () => { st.checks[key] = x.checked; save(); }; });
};
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };

/* ---------- 操作 ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if (d.go) { if (d.go.startsWith('book-')) tab = 'chapters'; go(d.go); }
  else if (d.tab) { tab = d.tab; await route(true); const n = app.querySelector(`[data-tab="${tab}"]`); if (n) n.focus({ preventScroll: true }); }
  else if (d.jump) $(d.jump).scrollIntoView();
  else if (d.done) { const f = find(d.done), n = f.b.chapters[f.i + 1]; st.done[d.done] = 1; delete st.at[d.done]; save(); tab = 'chapters'; go(n ? 'read-' + cid(f.b, n) : 'book-' + f.b.slug); }
  else if (t.id === 'toc') t.setAttribute('aria-expanded', $('side').classList.toggle('open'));
  else if ('copy' in d) { try { await navigator.clipboard.writeText(t.closest('.code').querySelector('pre').textContent); t.textContent = '已複製'; } catch (x) { t.textContent = '請手動選取'; } setTimeout(() => { t.textContent = '複製'; }, 1600); }
  else if ('retry' in d) start();
});
document.addEventListener('change', e => { if (e.target.id === 'pick') go(e.target.value); });
document.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  const t = e.key === 'ArrowRight' ? $('next') : e.key === 'ArrowLeft' ? $('prev') : null; if (t) t.click();
});
q.addEventListener('input', () => { const t = q.value; if (t.trim()) show(() => results(t), { title: '搜尋' }); else route(); });
addEventListener('hashchange', () => route());

const start = async () => {
  const ok = B.length || await show(async () => { B = JSON.parse(await get('library.json')); return LOADING; });
  if (ok) route();
};
start();
}
