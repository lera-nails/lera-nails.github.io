/* ---------- Материалы ---------- */
const TINT = ['bg-pink-100 text-pink-500', 'bg-lime-100 text-lime-600', 'bg-rose-100 text-rose-500', 'bg-amber-100 text-amber-600', 'bg-violet-100 text-violet-500'];
const tint = s => TINT[Array.from(s).reduce((a, c) => a + c.charCodeAt(0), 0) % TINT.length];
const Thumb = ({ p, c }) => p.photo ? html`<${Photo} id=${p.photo} c=${c + ' rounded-2xl'} />` : html`<div className=${c + ' rounded-2xl flex items-center justify-center ' + tint(p.name || 'x')}><${I} n="Package" s=${26} /></div>`;
function MaterialsTab() {
  const { data, open } = useApp(), [cat, setCat] = useState('all');
  const cats = data.cats.filter(c => cat === 'all' || c.id === cat);
  return html`<div className="space-y-4">
    <div className="flex gap-2 overflow-x-auto noscroll -mx-4 px-4">
      <${Chip} on=${cat === 'all'} onClick=${() => setCat('all')}>Все<//>
      ${data.cats.map(c => html`<${Chip} key=${c.id} on=${cat === c.id} onClick=${() => setCat(c.id)}>${c.name}<//>`)}
      <${Chip} onClick=${() => open('cat', {})}>+ Категория<//>
    </div>
    ${cats.map(c => { const ps = data.products.filter(p => p.catId === c.id); return html`<div key=${c.id}>
      <div className="flex justify-between items-center mb-2"><h2 className=${H + 'text-lg'}>${c.name}</h2><button aria-label="Изменить категорию" className="p-2 text-stone-400" onClick=${() => open('cat', { id: c.id })}><${I} n="Pencil" s=${16} /></button></div>
      <div className="grid grid-cols-3 gap-2">
        ${ps.map(p => html`<button key=${p.id} onClick=${() => open('product', { id: p.id })} className="glass rounded-3xl p-2 text-left min-w-0">
          <${Thumb} p=${p} c="w-full aspect-square" /><div className="text-sm font-medium text-stone-700 mt-2 truncate">${p.name}</div>
          ${p.remind ? html`<div className=${'text-xs ' + (p.remind <= today() ? 'text-pink-600 font-semibold' : 'text-stone-500')}>${p.remind <= today() ? 'Пора купить' : fmt(p.remind)}</div>` : null}</button>`)}
        <button aria-label="Добавить товар" onClick=${() => open('product', { catId: c.id })} className="rounded-3xl border-2 border-dashed border-pink-200 text-pink-400 min-h-[110px] flex items-center justify-center"><${I} n="Plus" /></button>
      </div></div>`; })}
    ${data.cats.length ? null : html`<${Empty} icon="Package">Создайте первую категорию<//>`}
  </div>`;
}
function CatSheet({ id }) {
  const { data, update, toast, close } = useApp(), old = data.cats.find(c => c.id === id), [name, setName] = useState(old ? old.name : '');
  const save = () => { if (!name.trim()) return toast('Введите название'); update(d => { if (old) d.cats.find(c => c.id === id).name = name.trim(); else d.cats.push({ id: uid(), name: name.trim() }); }); close(); };
  const del = () => { if (data.products.some(p => p.catId === id)) return toast('Сначала уберите товары из категории'); update(d => { d.cats = d.cats.filter(c => c.id !== id); }); close(); };
  return html`<${Sheet} title=${old ? 'Категория' : 'Новая категория'}>
    <input className=${IN} placeholder="Например, Перчатки" value=${name} onChange=${e => setName(e.target.value)} />
    <button className=${GREEN + 'w-full'} onClick=${save}>Сохранить</button>
    ${old ? html`<button className=${SOFT + 'w-full'} onClick=${del}><${I} n="Trash2" /> Удалить</button>` : null}<//>`;
}
function ProductSheet({ id, catId }) {
  const { data, update, toast, close } = useApp(), old = data.products.find(p => p.id === id);
  const [f, setF] = useState(() => old ? Object.assign({}, old) : { id: uid(), catId, name: '', photo: null, remind: null });
  const set = o => setF(p => Object.assign({}, p, o)), t = today();
  const opts = [['3 дня', addDays(t, 3)], ['1 неделя', addDays(t, 7)], ['2 недели', addDays(t, 14)], ['1 месяц', addMonth(t)]];
  const save = () => { if (!f.name.trim()) return toast('Введите название'); update(d => { const p = Object.assign({}, f, { name: f.name.trim() }), i = d.products.findIndex(x => x.id === p.id); if (i < 0) d.products.push(p); else d.products[i] = p; }); toast('Сохранено'); close(); };
  const del = () => { if (confirm('Удалить товар?')) { update(d => { d.products = d.products.filter(p => p.id !== f.id); d.clients.forEach(c => { c.materials = c.materials.filter(m => m !== f.id); }); }); close(); } };
  return html`<${Sheet} title=${old ? 'Товар' : 'Новый товар'}>
    <div className="flex gap-4 items-center"><${Thumb} p=${f} c="w-24 h-24 shrink-0" />
      <div className="flex flex-col gap-2 flex-1"><${PhotoPick} c=${SOFT} onPick=${p => set({ photo: p })}><${I} n="Camera" /> Фото<//>
      ${f.photo ? html`<button className="text-sm text-stone-500" onClick=${() => set({ photo: null })}>Убрать фото</button>` : null}</div></div>
    <${Field} label="Название"><input className=${IN} value=${f.name} onChange=${e => set({ name: e.target.value })} /><//>
    <${Field} label="Категория"><select className=${IN} value=${f.catId} onChange=${e => set({ catId: e.target.value })}>${data.cats.map(c => html`<option key=${c.id} value=${c.id}>${c.name}</option>`)}</select><//>
    <${Field} label="Напомнить через…"><div className="flex gap-2 flex-wrap mb-2">${opts.map(o => html`<${Chip} key=${o[0]} on=${f.remind === o[1]} onClick=${() => set({ remind: o[1] })}>${o[0]}<//>`)}${f.remind ? html`<${Chip} onClick=${() => set({ remind: null })}>Убрать<//>` : null}</div>
      <input type="date" className=${IN} value=${f.remind || ''} onChange=${e => set({ remind: e.target.value || null })} /><//>
    ${f.remind ? html`<button className=${SOFT + 'w-full'} onClick=${() => ics('Купить: ' + (f.name || 'материал'), f.remind, 'Пора пополнить запас')}><${I} n="CalendarPlus" /> Добавить в календарь iPhone</button>` : null}
    <button className=${GREEN + 'w-full'} onClick=${save}>Сохранить</button>
    ${old ? html`<button className=${SOFT + 'w-full'} onClick=${del}><${I} n="Trash2" /> Удалить</button>` : null}<//>`;
}

/* ---------- Финансы ---------- */
function FinanceTab() {
  const { data } = useApp(), [k, setK] = useState('m'), [off, setOff] = useState(0), t = today(), n = new Date();
  const month = o => [iso(new Date(n.getFullYear(), n.getMonth() + o, 1)), iso(new Date(n.getFullYear(), n.getMonth() + o + 1, 0))];
  let r, title;
  if (k === 'd') { r = [addDays(t, off), addDays(t, off)]; title = off ? fmtW(r[0]) : 'Сегодня'; }
  else if (k === 'w') { const m = addDays(t, -wd(t) + off * 7); r = [m, addDays(m, 6)]; title = fmt(r[0]) + ' – ' + fmt(r[1]); }
  else { r = month(off); const d = parse(r[0]); title = MON[d.getMonth()] + ' ' + d.getFullYear(); }
  const inR = (a, x) => a.date >= x[0] && a.date <= x[1], sum = (l, fn) => l.reduce((s, a) => s + fn(a), 0);
  const act = active(data), list = act.filter(a => inR(a, r) && a.date <= t);
  const lost = data.appts.filter(a => a.canceled && inR(a, r)), all = sum(list, total), tips = sum(list, a => a.tip || 0);
  const cur = act.filter(a => inR(a, month(0))), done = sum(cur.filter(a => a.date <= t), total), plan = sum(cur, total);
  const bars = [-5, -4, -3, -2, -1, 0].map(o => { const m = month(o); return { l: MON[parse(m[0]).getMonth()].slice(0, 3), v: sum(act.filter(a => inR(a, m) && a.date <= t), total) }; });
  const max = Math.max(1, ...bars.map(b => b.v));
  return html`<div className="space-y-4">
    <div className="flex gap-2">${[['d', 'День'], ['w', 'Неделя'], ['m', 'Месяц']].map(x => html`<${Chip} key=${x[0]} on=${k === x[0]} onClick=${() => { setK(x[0]); setOff(0); }}>${x[1]}<//>`)}</div>
    <${Card}>
      <div className="flex justify-between items-center"><button aria-label="Назад" className="p-2 text-pink-500" onClick=${() => setOff(off - 1)}><${I} n="ChevronLeft" /></button><div className=${H}>${title}</div><button aria-label="Вперёд" disabled=${off >= 0} className="p-2 text-pink-500 disabled:opacity-20" onClick=${() => setOff(off + 1)}><${I} n="ChevronRight" /></button></div>
      <div className="text-center py-4"><div className="text-sm text-stone-500">Выручка с чаевыми</div><div className="text-3xl font-bold text-stone-800">${money(all, data)}</div></div>
      <div className="grid grid-cols-2 gap-3">
        ${[['Без чаевых', money(all - tips, data)], ['Чаевые', money(tips, data)], ['Записей', list.length], ['Средний чек', money(list.length ? all / list.length : 0, data)]].map(x => html`<div key=${x[0]} className="bg-white/80 rounded-2xl p-3"><div className="text-sm text-stone-500">${x[0]}</div><div className="font-bold text-stone-800">${x[1]}</div></div>`)}
      </div>
      ${lost.length ? html`<div className="text-sm text-pink-600 mt-3">Отменено: ${lost.length} · −${money(sum(lost, total), data)}</div>` : null}<//>
    <${Card} c="!bg-pist/25"><div className="font-head font-bold text-[#2f5a20]">Прогноз на месяц</div><div className="text-3xl font-bold text-stone-800 my-2">${money(plan, data)}</div><div className="text-sm text-stone-600">Уже ${money(done, data)} · впереди ${money(plan - done, data)}</div><//>
    <${Card}><div className=${H + 'mb-3'}>Последние 6 месяцев</div><div className="flex items-end gap-2 h-36">${bars.map((b, i) => html`<div key=${i} className="flex-1 flex flex-col items-center justify-end h-full"><div className="text-[10px] text-stone-500 mb-1">${b.v ? nf(b.v) : ''}</div><div className=${'w-full rounded-xl ' + (i === 5 ? 'bg-pink-500' : 'bg-pink-200')} style=${{ height: Math.max(3, b.v / max * 75) + '%' }}></div><div className="text-xs text-stone-500 mt-1">${b.l}</div></div>`)}</div><//>
  </div>`;
}

/* ---------- Рисование сторис ---------- */
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const font = (px, w = 700) => w + ' ' + px + 'px "Montserrat Alternates", sans-serif';
function fit(g, s, px, max) { g.font = font(px); while (px > 18 && g.measureText(s).width > max) { px -= 1; g.font = font(px); } }
function wrap(g, s, max) {
  const out = []; let line = '';
  s.split(' ').forEach(w => { const t = line ? line + ' ' + w : w; if (line && g.measureText(t).width > max) { out.push(line); line = w; } else line = t; });
  if (line) out.push(line);
  return out;
}
const loadImg = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
const loadPhoto = async id => { const s = id ? await photoGet(id) : null; return s ? loadImg(s) : null; };
function cover(g, im, x, y, w, h) { const k = Math.max(w / im.width, h / im.height), a = im.width * k, b = im.height * k; g.drawImage(im, x + (w - a) / 2, y + (h - b) / 2, a, b); }
function petal(g, r, w) { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * w, -r * .35, -r * w * .75, -r * .8, 0, -r); g.bezierCurveTo(r * w * .75, -r * .8, r * w, -r * .35, 0, 0); g.closePath(); }
function lily(g, x, y, r, rot, c1, c2) {
  g.save(); g.translate(x, y); g.rotate(rot);
  for (let i = 0; i < 6; i++) {
    g.save(); g.rotate(i * Math.PI / 3);
    const k = i % 2 ? 1 : .92, gr = g.createLinearGradient(0, 0, 0, -r); gr.addColorStop(0, '#FFF3F0'); gr.addColorStop(.45, c1); gr.addColorStop(1, c2);
    g.shadowColor = 'rgba(80,20,45,.22)'; g.shadowBlur = 24; g.fillStyle = gr; petal(g, r * k, .4); g.fill();
    g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = r * .018; g.beginPath(); g.moveTo(0, -r * .1); g.lineTo(0, -r * .82 * k); g.stroke();
    g.restore();
  }
  for (let i = 0; i < 6; i++) {
    g.save(); g.rotate(i * Math.PI / 3 + .5); g.strokeStyle = '#C9D99A'; g.lineWidth = r * .02; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * .06, -r * .22, 0, -r * .42); g.stroke();
    g.fillStyle = '#B9652B'; g.beginPath(); g.ellipse(0, -r * .43, r * .055, r * .024, .3, 0, 7); g.fill(); g.restore();
  }
  g.restore();
}
function leaf(g, x, y, r, rot, c) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = c; petal(g, r, .2); g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * .9); g.stroke(); g.restore(); }
function grad(g, a) { const x = g.createLinearGradient(0, 0, 1080, 1920); a.forEach((c, i) => x.addColorStop(i / (a.length - 1), c)); g.fillStyle = x; g.fillRect(0, 0, 1080, 1920); }
async function paintBg(g, data) {
  const im = await loadPhoto(data.settings.storyBg), th = data.settings.storyTheme;
  if (im) return cover(g, im, 0, 0, 1080, 1920);
  if (th === 'mini') {
    grad(g, ['#FFF9F5', '#FBEFEA']); g.strokeStyle = '#F4B6CB'; g.lineWidth = 5;
    [[1000, 120, 260], [1000, 120, 330], [60, 1810, 280], [60, 1810, 350]].forEach(c => { g.beginPath(); g.arc(c[0], c[1], c[2], 0, 7); g.stroke(); });
  } else if (th === 'green') {
    grad(g, ['#E4F3DA', '#B6DDA2', '#86C86B']); g.fillStyle = 'rgba(255,255,255,.28)';
    [[120, 160, 210], [980, 260, 150], [70, 1660, 170], [990, 1770, 240], [560, 60, 90]].forEach(c => { g.beginPath(); g.arc(c[0], c[1], c[2], 0, 7); g.fill(); });
  } else if (th === 'soft') {
    grad(g, ['#F9C6D8', '#FDEBE6', '#CFE8BE']);
    [[80, 170, 230, '#F28DB2'], [1010, 330, 260, '#F7B2CB'], [40, 1500, 270, '#F7A8C5'], [1020, 1740, 250, '#EE7FA9'], [560, 40, 170, '#FAD1DF']].forEach(([x, yy, r, c]) => {
      for (let i = 0; i < 6; i++) { g.save(); g.translate(x, yy); g.rotate(i * Math.PI / 3); g.globalAlpha = .5; g.fillStyle = c; g.beginPath(); g.ellipse(0, -r * .55, r * .24, r * .55, 0, 0, 7); g.fill(); g.restore(); }
      g.fillStyle = '#F5E08A'; g.beginPath(); g.arc(x, yy, r * .1, 0, 7); g.fill();
    });
  } else {
    grad(g, ['#4F5A3E', '#B79C90', '#6E8250']);
    [[200, 260, 420, -1, '#7F9A5A'], [900, 200, 460, .9, '#5F7A44'], [120, 1000, 460, -.5, '#6C8A4C'], [980, 1100, 480, .5, '#86A362'], [250, 1750, 460, -2.2, '#5F7A44'], [860, 1700, 480, 2.3, '#7F9A5A'], [540, 1900, 330, .2, '#93B06C']].forEach(a => leaf(g, ...a));
    lily(g, 130, 190, 330, .2, '#F6A9C2', '#E0668F'); lily(g, 930, 150, 300, .7, '#FBD3DE', '#EE92B0'); lily(g, 1050, 860, 280, .1, '#F6A9C2', '#E0668F');
    lily(g, 20, 1130, 280, .5, '#FBD3DE', '#F0A0BB'); lily(g, 120, 1780, 320, .9, '#F6A9C2', '#DD5F8A'); lily(g, 960, 1760, 340, .3, '#FBD3DE', '#EC87A9');
  }
}
function drawWindows(g, data, y, m) {
  const t = today();
  g.fillStyle = '#EC3F80'; fit(g, 'свободные окошки', 88, 820); g.fillText('свободные окошки', 540, 315);
  g.fillStyle = '#4A4044'; g.font = font(42); g.fillText(MON[m].toLowerCase() + ' ' + y, 540, 400);
  const days = monthDays(y, m), off = wd(days[0]), cx = i => 180 + (i % 7) * 120;
  g.font = font(28, 600); g.fillStyle = '#A3949A'; WD.forEach((w, i) => g.fillText(w, cx(i), 475));
  days.forEach((d, i) => {
    const n = i + off, x = cx(n), yy = 540 + Math.floor(n / 7) * 84, st = d < t ? 'past' : dayState(data, d);
    if (st === 'free') { g.fillStyle = '#86C86B'; g.beginPath(); g.arc(x, yy, 37, 0, 7); g.fill(); }
    g.fillStyle = st === 'free' ? '#fff' : st === 'full' ? '#8C7E84' : st === 'past' ? '#D8CDD1' : '#B5A8AD';
    g.font = font(36); g.fillText(String(i + 1), x, yy + 2);
    if (st === 'full') { g.strokeStyle = '#EC4899'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 28, yy + 22); g.lineTo(x + 28, yy - 22); g.stroke(); }
  });
  const start = 540 + Math.ceil((days.length + off) / 7) * 84 + 15, max = Math.floor((1585 - start) / 74);
  const free = days.filter(d => d >= t && dayState(data, d) === 'free'), show = free.length > max ? free.slice(0, max - 1) : free;
  show.forEach((d, i) => {
    const yy = start + i * 74 + 20, times = freeWin(data, d).map(w => w[0] + '–' + w[1]).join(', ');
    g.textAlign = 'left'; g.fillStyle = '#EC3F80'; fit(g, fmtW(d), 34, 270); g.fillText(fmtW(d), 125, yy);
    g.textAlign = 'right'; g.fillStyle = '#4A4044'; fit(g, times, 34, 545); g.fillText(times, 955, yy);
    g.strokeStyle = 'rgba(74,64,68,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(125, yy + 32); g.lineTo(955, yy + 32); g.stroke();
  });
  g.textAlign = 'center'; g.fillStyle = '#4A4044'; g.font = font(34);
  if (free.length > show.length) g.fillText('и ещё ' + daysW(free.length - show.length) + ' — пишите в директ', 540, start + show.length * 74 + 24);
  if (!free.length) { g.font = font(44); g.fillText('все окошки заняты 💕', 540, start + 110); }
}
function drawPrice(g, data, part) {
  g.fillStyle = '#EC3F80'; g.font = font(140); g.fillText('прайс', 540, 350);
  const items = data.services.filter(s => SECTIONS[part][1].includes(s.kind)), start = 490, end = part ? 1470 : 1575;
  let px = 54, rows, sum;
  do {
    px -= 2;
    g.font = font(px); rows = items.map(s => ({ s, names: wrap(g, s.name.toLowerCase(), 560) }));
    g.font = font(px * .56, 600); rows.forEach(r => { r.desc = r.s.desc ? wrap(g, r.s.desc.toLowerCase(), 780) : []; r.h = r.names.length * px * 1.15 + 14 + r.desc.length * px * .7; });
    sum = rows.reduce((a, r) => a + r.h, 0);
  } while (px > 20 && sum + rows.length * 26 > end - start);
  const gap = Math.min(90, Math.max(12, (end - start - sum) / Math.max(1, rows.length)));
  let y = start;
  rows.forEach(r => {
    g.textAlign = 'left'; g.fillStyle = '#EC3F80'; g.font = font(px);
    r.names.forEach((n, i) => g.fillText(n, 125, y + px * 1.15 * (i + .5)));
    y += r.names.length * px * 1.15;
    g.textAlign = 'right'; g.fillStyle = '#4A4044'; fit(g, r.s.price + ' vnd', px, 250); g.fillText(r.s.price + ' vnd', 955, y - px * .575);
    g.strokeStyle = '#4A4044'; g.lineWidth = 2; g.beginPath(); g.moveTo(125, y + 4); g.lineTo(955, y + 4); g.stroke();
    y += 14; g.textAlign = 'left'; g.font = font(px * .56, 600); r.desc.forEach((n, i) => g.fillText(n, 125, y + px * .7 * (i + .5)));
    y += r.desc.length * px * .7 + gap;
  });
  g.textAlign = 'center';
  if (part) { g.fillStyle = '#4A4044'; g.font = font(26, 600); wrap(g, '*' + RULE.toLowerCase().replace(/\.$/, ''), 780).forEach((l, i) => g.fillText(l, 540, 1505 + i * 34)); }
}
async function drawBA(g, a, b) {
  g.fillStyle = '#EC3F80'; g.font = font(88); g.fillText('до и после', 540, 310);
  const ims = [await loadPhoto(a), await loadPhoto(b)];
  ims.forEach((im, i) => {
    const y = 395 + i * 595, l = i ? 'после' : 'до';
    g.save(); rr(g, 110, y, 860, 570, 48); g.clip();
    if (im) cover(g, im, 110, y, 860, 570);
    else { g.fillStyle = '#FCE4EC'; g.fillRect(110, y, 860, 570); g.fillStyle = '#E58BAA'; g.font = font(40); g.fillText('добавьте фото «' + l + '»', 540, y + 285); }
    g.restore();
    g.font = font(40); const w = g.measureText(l).width + 64;
    g.fillStyle = '#EC4899'; rr(g, 140, y + 30, w, 72, 36); g.fill();
    g.fillStyle = '#fff'; g.fillText(l, 140 + w / 2, y + 67);
  });
}
async function drawStory(data, o) {
  try { await Promise.race([document.fonts.load(font(40), 'прайс Lera'), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920;
  const g = cv.getContext('2d');
  await paintBg(g, data);
  g.fillStyle = 'rgba(255,255,255,.88)'; rr(g, 70, 210, 940, 1460, 70); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (o.type === 'price') drawPrice(g, data, o.part);
  else if (o.type === 'ba') await drawBA(g, o.a, o.b);
  else drawWindows(g, data, o.y, o.m);
  g.textAlign = 'center';
  g.fillStyle = '#86C86B'; rr(g, 250, 1612, 580, 116, 58); g.fill();
  g.fillStyle = '#fff'; g.font = font(50); g.fillText('@lera.nails.ist', 540, 1672);
  return new Promise(res => cv.toBlob(res, 'image/png'));
}

/* ---------- Окошки ---------- */
function StoryTab() {
  const { data, update, toast } = useApp(), n = new Date();
  const [type, setType] = useState('win'), [part, setPart] = useState(0), [ba, setBa] = useState({ a: null, b: null });
  const [ym, setYm] = useState([n.getFullYear(), n.getMonth()]), [sel, setSel] = useState(today()), [out, setOut] = useState(null);
  useEffect(() => {
    let on = true, url;
    const timer = setTimeout(() => drawStory(data, { type, part, a: ba.a, b: ba.b, y: ym[0], m: ym[1] })
      .then(b => { if (on && b) { url = URL.createObjectURL(b); setOut({ b, url }); } })
      .catch(() => toast('Не удалось создать картинку')), 250);
    return () => { on = false; clearTimeout(timer); if (url) setTimeout(() => URL.revokeObjectURL(url), 5000); };
  }, [data, ym[0], ym[1], type, part, ba]);
  const s = data.settings, day = Object.assign({ win: [], full: false }, data.days[sel]), free = freeWin(data, sel);
  const edit = fn => update(d => { const x = Object.assign({ win: [], full: false }, d.days[sel]); fn(x); d.days[sel] = x; });
  const add = () => edit(x => { const l = x.win[x.win.length - 1], t = l && l[1] ? l[1] : '10:00'; x.full = false; x.win = x.win.concat([[t, hhmm(Math.min(mins(t) + 120, 1439))]]); });
  const fill = () => { update(d => { monthDays(ym[0], ym[1]).forEach(x => { if (x >= today() && !d.days[x]) d.days[x] = { full: false, win: schedule(d) }; }); }); toast('Пустые дни заполнены по графику'); };
  const share = () => shareFile(new File([out.b], { win: 'okoshki', price: 'price', ba: 'do-i-posle' }[type] + '.png', { type: 'image/png' }));
  return html`<div className="space-y-4">
    <div className="flex gap-2 overflow-x-auto noscroll">${[['win', 'Окошки'], ['price', 'Прайс'], ['ba', 'До и после']].map(x => html`<${Chip} key=${x[0]} on=${type === x[0]} onClick=${() => setType(x[0])}>${x[1]}<//>`)}</div>
    ${type === 'win' ? html`<${Card}><${MonthNav} ym=${ym} set=${setYm} /><${MonthGrid} ym=${ym} sel=${sel} onSel=${setSel} />
      <button className=${SOFT + 'w-full mt-3 text-sm'} onClick=${fill}>Заполнить пустые дни по графику</button><//>` : null}
    ${type === 'win' ? html`<${Card} c="space-y-3">
      <div className="flex justify-between items-center"><div className=${H + 'text-lg'}>${fmtW(sel)}</div><button onClick=${() => edit(x => { x.full = !x.full; })} className=${'text-sm rounded-full px-3 py-2 ' + (day.full ? 'bg-pink-500 text-white' : 'bg-white text-stone-600')}>${day.full ? 'День занят' : 'Отметить занятым'}</button></div>
      ${day.full ? null : html`<div className="space-y-2">
        ${day.win.map((w, i) => html`<div key=${i} className="flex items-center gap-2">
          <input aria-label="Начало" type="time" className=${IN} value=${w[0]} onChange=${e => { const v = e.target.value; edit(x => { x.win[i][0] = v; }); }} /><span>–</span>
          <input aria-label="Конец" type="time" className=${IN} value=${w[1]} onChange=${e => { const v = e.target.value; edit(x => { x.win[i][1] = v; }); }} />
          <button aria-label="Удалить окошко" className="p-2 text-pink-500" onClick=${() => edit(x => { x.win.splice(i, 1); })}><${I} n="X" /></button></div>`)}
        <div className="grid grid-cols-2 gap-2 text-sm"><button className=${GREEN} onClick=${add}><${I} n="Plus" s=${16} /> Окошко</button><button className=${SOFT} onClick=${() => edit(x => { x.win = schedule(data); })}>По графику</button></div>
        <div className="text-sm text-stone-500">${free.length ? 'В сторис: ' + free.map(w => w.join('–')).join(', ') : day.win.length ? 'Все окошки уже заняты записями' : 'Добавьте свободные часы для этого дня'}</div></div>`}<//>` : null}
    ${type === 'price' ? html`<div className="flex gap-2">${SECTIONS.map((x, i) => html`<${Chip} key=${i} on=${part === i} onClick=${() => setPart(i)}>${x[0]}<//>`)}</div>` : null}
    ${type === 'ba' ? html`<div className="grid grid-cols-2 gap-3">
      <${PhotoPick} max=${1080} c=${SOFT} onPick=${p => setBa(o => ({ a: p, b: o.b }))}><${I} n=${ba.a ? 'Check' : 'Camera'} /> Фото «до»<//>
      <${PhotoPick} max=${1080} c=${SOFT} onPick=${p => setBa(o => ({ a: o.a, b: p }))}><${I} n=${ba.b ? 'Check' : 'Camera'} /> Фото «после»<//></div>` : null}
    <div><div className=${H + 'text-lg mb-2'}>Дизайн</div><div className="flex gap-2 flex-wrap">
      ${THEMES.map(x => html`<${Chip} key=${x[0]} on=${!s.storyBg && s.storyTheme === x[0]} onClick=${() => update(d => { d.settings.storyTheme = x[0]; d.settings.storyBg = null; })}>${x[1]}<//>`)}
      <${PhotoPick} max=${1080} c=${'shrink-0 rounded-full px-4 py-2 text-sm font-medium border ' + (s.storyBg ? 'bg-pink-500 text-white border-pink-500' : 'bg-white/80 text-stone-600 border-pink-100')} onPick=${p => update(d => { d.settings.storyBg = p; })}>Своё фото<//>
    </div></div>
    ${out ? html`<img src=${out.url} alt="Предпросмотр сторис" className="w-full rounded-3xl shadow-lg" />` : html`<${Empty} icon="Sparkles">Создаём картинку…<//>`}
    <button disabled=${!out} className=${GREEN + 'w-full'} onClick=${share}><${I} n="Share2" /> Сохранить / поделиться</button>
  </div>`;
}

/* ---------- Портфолио и шаблоны ---------- */
function PortfolioSheet() {
  const { data, open } = useApp(), [k, setK] = useState('all');
  const list = data.appts.filter(a => a.photo && (k === 'all' || a.services.some(s => s.kind === k))).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  return html`<${Sheet} title="Портфолио">
    <div className="flex gap-2 overflow-x-auto noscroll">${[['all', 'Все']].concat(KINDS).map(x => html`<${Chip} key=${x[0]} on=${k === x[0]} onClick=${() => setK(x[0])}>${x[1]}<//>`)}</div>
    ${list.length ? html`<div className="grid grid-cols-3 gap-2">${list.map(a => html`<button key=${a.id} onClick=${() => open('photo', { id: a.photo, title: fmtY(a.date) })}><${Photo} id=${a.photo} c="w-full aspect-square rounded-2xl" /></button>`)}</div>`
      : html`<${Empty} icon="Images">Добавляйте фото работ в записи — они появятся здесь<//>`}<//>`;
}
function PhotoSheet({ id, title }) {
  const { toast } = useApp();
  const share = async () => { const v = photoCache[id] || await photoGet(id); if (v) shareFile(toFile(v, 'rabota.jpg')); else toast('Фото не найдено'); };
  return html`<${Sheet} title=${title}><${Photo} id=${id} c="w-full rounded-3xl" /><button className=${GREEN + 'w-full'} onClick=${share}><${I} n="Share2" /> Поделиться</button><//>`;
}
function TplsSheet() {
  const { data, open, toast } = useApp();
  const cp = async s => toast(await copy(s) ? 'Скопировано' : 'Не удалось скопировать');
  const row = (key, title, text, edit) => html`<${Card} key=${key} c="space-y-3">
    <div className="font-semibold text-stone-800">${title}</div><div className="text-sm text-stone-600 whitespace-pre-line">${text}</div>
    <div className="flex gap-2 text-sm"><button className=${GREEN + 'flex-1'} onClick=${() => cp(text)}><${I} n="Copy" s=${16} /> Скопировать</button>${edit ? html`<button aria-label="Изменить" className=${SOFT} onClick=${edit}><${I} n="Pencil" s=${16} /></button>` : null}</div><//>`;
  return html`<${Sheet} title="Шаблоны">
    ${data.settings.tpls.map(t => row(t.id, t.title, t.text, () => open('tpl', { id: t.id })))}
    ${row('price', 'Прайс', priceText(data))}
    ${row('rule', 'Правило', RULE)}
    <button className=${SOFT + 'w-full'} onClick=${() => open('tpl', {})}><${I} n="Plus" /> Новый шаблон</button><//>`;
}
function TplSheet({ id }) {
  const { data, update, toast, close } = useApp(), old = data.settings.tpls.find(t => t.id === id), sys = TPLS().some(t => t.id === id);
  const [title, setTitle] = useState(old ? old.title : ''), [text, setText] = useState(old ? old.text : '');
  const save = () => {
    if (!title.trim() || !text.trim()) return toast('Заполните название и текст');
    update(d => { const t = d.settings.tpls.find(x => x.id === id); if (t) { t.title = title.trim(); t.text = text; } else d.settings.tpls.push({ id: uid(), title: title.trim(), text }); });
    toast('Шаблон сохранён'); close();
  };
  return html`<${Sheet} title=${old ? 'Шаблон' : 'Новый шаблон'}>
    <${Field} label="Название"><input className=${IN} value=${title} onChange=${e => setTitle(e.target.value)} /><//>
    <${Field} label="Текст"><textarea rows="8" className=${IN} value=${text} onChange=${e => setText(e.target.value)}></textarea><//>
    ${sys ? html`<div className="text-sm text-stone-500">Слова в скобках, например {имя}, {дата} и {время}, подставляются автоматически</div>` : null}
    <button className=${GREEN + 'w-full'} onClick=${save}>Сохранить</button>
    ${old && !sys ? html`<button className=${SOFT + 'w-full'} onClick=${() => { update(d => { d.settings.tpls = d.settings.tpls.filter(t => t.id !== id); }); close(); }}><${I} n="Trash2" /> Удалить</button>` : null}<//>`;
}

/* ---------- Прайс, настройки, уведомления ---------- */
function PriceSheet() {
  const { data, open, toast } = useApp();
  const cp = async s => toast(await copy(s) ? 'Скопировано' : 'Не удалось скопировать');
  return html`<${Sheet} title="Прайс">
    ${SECTIONS.map(([t, k]) => html`<div key=${t}><div className=${H + 'mb-2'}>${t}</div><div className="space-y-2">${data.services.filter(s => k.includes(s.kind)).map(s => html`<button key=${s.id} onClick=${() => open('service', { id: s.id })} className="w-full text-left bg-white/80 rounded-2xl p-3 flex justify-between gap-3"><span><span className="block text-stone-700">${s.name}</span>${s.desc ? html`<span className="block text-sm text-stone-500">${s.desc}</span>` : null}</span><span className="font-semibold text-pink-500 whitespace-nowrap">${s.price} vnd</span></button>`)}</div></div>`)}
    <button className=${SOFT + 'w-full'} onClick=${() => open('service', {})}><${I} n="Plus" /> Добавить услугу</button>
    <${Card} c="space-y-3"><div className="text-stone-600">${RULE}</div><button className=${GREEN + 'w-full'} onClick=${() => cp(RULE)}><${I} n="Copy" /> Скопировать правило</button><//>
    <button className=${SOFT + 'w-full'} onClick=${() => cp(priceText(data))}><${I} n="Copy" /> Скопировать весь прайс</button><//>`;
}
function ServiceSheet({ id }) {
  const { data, update, toast, close } = useApp(), old = data.services.find(s => s.id === id);
  const [f, setF] = useState(() => old ? Object.assign({}, old) : { id: uid(), kind: 'mani', name: '', desc: '', price: 0 }), set = o => setF(p => Object.assign({}, p, o));
  const save = () => { if (!f.name.trim()) return toast('Введите название'); update(d => { const i = d.services.findIndex(s => s.id === f.id); if (i < 0) d.services.push(f); else d.services[i] = f; }); close(); };
  return html`<${Sheet} title=${old ? 'Услуга' : 'Новая услуга'}>
    <div className="flex gap-2">${KINDS.map(x => html`<${Chip} key=${x[0]} on=${f.kind === x[0]} onClick=${() => set({ kind: x[0] })}>${x[1]}<//>`)}</div>
    <${Field} label="Название"><input className=${IN} value=${f.name} onChange=${e => set({ name: e.target.value })} /><//>
    <${Field} label="Описание"><input className=${IN} value=${f.desc} onChange=${e => set({ desc: e.target.value })} /><//>
    <${Field} label=${'Цена, ' + unit(data)}><${Num} v=${f.price} on=${v => set({ price: v })} /><//>
    <button className=${GREEN + 'w-full'} onClick=${save}>Сохранить</button>
    ${old ? html`<button className=${SOFT + 'w-full'} onClick=${() => { if (confirm('Удалить услугу из прайса?')) { update(d => { d.services = d.services.filter(s => s.id !== id); }); close(); } }}><${I} n="Trash2" /> Удалить</button>` : null}<//>`;
}
async function backup(data, update, toast) {
  try {
    const txt = JSON.stringify({ app: 'lera-nails', version: 1, data, photos: await photoAll() });
    if (await shareFile(new File([txt], 'lera-nails-' + today() + '.json', { type: 'application/json' }))) { update(d => { d.settings.lastBackup = today(); }); toast('Резервная копия создана'); }
  } catch (e) { toast('Не удалось создать копию'); }
}
function SettingsSheet() {
  const { data, update, toast, replace } = useApp(), s = data.settings;
  const restore = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (j.app !== 'lera-nails' || !j.data || !Array.isArray(j.data.appts)) throw new Error('format');
      if (j.merge) {
        // импорт из Dikidi: только добавляет то, чего ещё нет
        const miss = (have, add) => { const ids = new Set(have.map(x => x.id)); return (add || []).filter(x => !ids.has(x.id)); };
        const nc = miss(data.clients, j.data.clients).length, na = miss(data.appts, j.data.appts).length;
        if (!confirm('Добавить клиентов: ' + nc + ', записей: ' + na + '? Текущие данные останутся.')) return;
        update(d => { d.clients = d.clients.concat(miss(d.clients, j.data.clients)); d.appts = d.appts.concat(miss(d.appts, j.data.appts)); });
        toast('Данные добавлены'); return;
      }
      if (!confirm('Заменить все текущие данные данными из копии?')) return;
      await tx('photos', 'readwrite', st => { st.clear(); Object.keys(j.photos || {}).forEach(k => st.put(j.photos[k], k)); });
      Object.keys(photoCache).forEach(k => delete photoCache[k]);
      replace(j.data); toast('Данные восстановлены');
    } catch (err) { toast('Файл не подходит'); }
  };
  return html`<${Sheet} title="Настройки">
    <${Card} c="space-y-3"><div className=${H}>График записи</div>${s.slots.map((t, i) => html`<div key=${i} className="flex gap-2"><input type="time" className=${IN} value=${t} onChange=${e => { const v = e.target.value; update(d => { d.settings.slots[i] = v; }); }} /><button aria-label="Удалить время" className="p-2 text-pink-500" onClick=${() => update(d => { d.settings.slots.splice(i, 1); })}><${I} n="X" /></button></div>`)}
      <button className=${SOFT + 'w-full'} onClick=${() => update(d => { d.settings.slots.push('16:00'); })}><${I} n="Plus" /> Добавить время</button><//>
    <${Card} c="space-y-2"><div className=${H}>Цены</div><button className="w-full flex justify-between items-center text-left" onClick=${() => update(d => { d.settings.thousand = !d.settings.thousand; })}><span className="text-stone-700">Цены в тысячах<span className="block text-sm text-stone-500">300 = ${s.thousand ? '300 000' : '300'} ₫</span></span><span className=${'w-12 h-7 rounded-full p-1 transition ' + (s.thousand ? 'bg-pist' : 'bg-stone-300')}><span className=${'block w-5 h-5 rounded-full bg-white transition ' + (s.thousand ? 'translate-x-5' : '')}></span></span></button><//>
    <${Card} c="space-y-3"><div className=${H}>Резервная копия (JSON)</div><div className="text-sm text-stone-500">Все данные хранятся только на этом телефоне. Сохраняйте копию в «Файлы» или iCloud.</div>
      <button className=${GREEN + 'w-full'} onClick=${() => backup(data, update, toast)}><${I} n="Download" /> Создать копию</button>
      <label className=${SOFT + 'w-full'}><${I} n="Upload" /> Восстановить<input type="file" accept=".json,application/json" className="hidden" onChange=${restore} /></label><//>
  <//>`;
}
function BellSheet() {
  const { data, update, toast, open } = useApp(), due = dueClients(data), st = dueStock(data), b = backupDue(data), tm = dueTomorrow(data), bd = dueBdays(data);
  const remind = a => { const c = data.clients.find(x => x.id === a.clientId); if (message(c, tpl(data, 'remind', apptVars(data, a)), toast)) update(d => { d.appts.find(x => x.id === a.id).reminded = true; }); };
  const skip = x => update(d => { d.clients.find(c => c.id === x.c.id).bdayDone = x.date.slice(0, 4); });
  const wish = x => { if (message(x.c, tpl(data, 'bday', { 'имя': x.c.name }), toast)) skip(x); };
  return html`<${Sheet} title="Уведомления">
    ${b ? html`<${Card} c="space-y-3"><div className="font-semibold text-stone-800">Пора сделать резервную копию</div><button className=${GREEN + 'w-full'} onClick=${() => backup(data, update, toast)}><${I} n="Download" /> Создать копию</button><//>` : null}
    ${tm.length ? html`<div className="space-y-2"><div className=${H}>Записи на завтра</div>${tm.map(a => html`<${Card} key=${a.id} c="flex items-center gap-3"><button className="flex-1 min-w-0 text-left" onClick=${() => open('appt', { id: a.id })}><span className="block font-semibold text-stone-800 truncate">${nameOf(data, a)}</span><span className="block text-sm text-stone-500">${a.time}</span></button><button className=${GREEN + 'text-sm'} onClick=${() => remind(a)}>Напомнить</button><//>`)}</div>` : null}
    ${bd.length ? html`<div className="space-y-2"><div className=${H}>Дни рождения</div>${bd.map(x => html`<${Card} key=${x.c.id} c="flex items-center gap-3"><${Avatar} p=${x.c} s="w-11 h-11" /><div className="flex-1 min-w-0"><div className="font-semibold text-stone-800 truncate">${x.c.name}</div><div className="text-sm text-pink-600">${x.n ? fmt(x.date) + ', через ' + daysW(x.n) : 'Сегодня 🎉'}</div></div>
      <button aria-label="Поздравить" className=${GREEN + '!px-3'} onClick=${() => wish(x)}><${I} n="Cake" /></button><button aria-label="Скрыть" className="p-2 text-stone-400" onClick=${() => skip(x)}><${I} n="X" /></button><//>`)}</div>` : null}
    ${st.length ? html`<div className="space-y-2"><div className=${H}>Материалы</div>${st.map(p => html`<${Card} key=${p.id} c="flex items-center gap-3"><${Thumb} p=${p} c="w-12 h-12 shrink-0" /><div className="flex-1 font-medium text-stone-700">${p.name}</div><button className=${GREEN + 'text-sm'} onClick=${() => update(d => { d.products.find(x => x.id === p.id).remind = null; })}>Куплено</button><//>`)}</div>` : null}
    ${due.length ? html`<div className="space-y-2"><div className=${H}>Пора напомнить</div>${due.map(x => html`<${DueRow} key=${x.c.id} x=${x} />`)}</div>` : null}
    ${!b && !tm.length && !bd.length && !st.length && !due.length ? html`<${Empty} icon="Bell">Всё спокойно, новых уведомлений нет<//>` : null}<//>`;
}

/* ---------- Приложение ---------- */
const SHEETS = { appt: ApptSheet, client: ClientSheet, product: ProductSheet, cat: CatSheet, price: PriceSheet, service: ServiceSheet, settings: SettingsSheet, bell: BellSheet, photo: PhotoSheet, portfolio: PortfolioSheet, tpls: TplsSheet, tpl: TplSheet };
const TABS = [['cal', 'Записи', 'Calendar', CalendarTab], ['cli', 'Клиенты', 'Users', ClientsTab], ['mat', 'Материалы', 'Package', MaterialsTab], ['fin', 'Финансы', 'Wallet', FinanceTab], ['sto', 'Окошки', 'Sparkles', StoryTab]];
const merge = d => { const b = defaults(); return Object.assign(b, d, { settings: Object.assign(b.settings, d && d.settings) }); };
// Приветствие: каждые 5 секунд новое сообщение и своя наклейка
function Hello() {
  const [i, set] = useState(() => Math.floor(Math.random() * HELLO.length));
  useEffect(() => {
    const t = setTimeout(function next() { if (document.hidden) setTimeout(next, 5000); else set(x => (x + 1) % HELLO.length); }, 5000);
    return () => clearTimeout(t);
  }, [i]);
  const [text, pic] = HELLO[i], src = (window.STICKERS || {})[pic];
  return html`<div className="flex items-center gap-3 mb-5" style=${{ height: '96px' }} onClick=${() => set(x => (x + 1) % HELLO.length)}>
    ${src ? html`<div className="w-24 h-24 shrink-0 flex items-center justify-center"><img key=${'p' + i} src=${src} alt="" draggable="false" className=${'max-w-full max-h-full sticker' + (i % 2 ? ' sticker-r' : '')} /></div>` : null}
    <div key=${'t' + i} className="hello-text glass rounded-3xl rounded-bl-md px-4 py-3 font-medium text-stone-700 leading-snug">${text}</div>
  </div>`;
}

function App() {
  const [data, setData] = useState(null), [tab, setTab] = useState('cal'), [stack, setStack] = useState([]), [msg, setMsg] = useState(''), [err, setErr] = useState(false), [, tick] = useState(0);
  const timer = useRef();
  const toast = s => { setMsg(s); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(''), 2600); };
  useEffect(() => {
    tx('kv', 'readonly', s => s.get('data')).then(async v => {
      const d = merge(v); setData(d);
      const used = new Set(d.appts.map(a => a.photo).concat(d.products.map(p => p.photo), d.clients.map(c => c.photo), d.settings.storyBg));
      const keys = await tx('photos', 'readonly', s => s.getAllKeys());
      const junk = keys.filter(k => !used.has(k));
      if (junk.length) await tx('photos', 'readwrite', s => { junk.forEach(k => s.delete(k)); });
    }).catch(() => setErr(true));
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    const wake = () => { if (!document.hidden) tick(x => x + 1); };
    document.addEventListener('visibilitychange', wake);
    return () => document.removeEventListener('visibilitychange', wake);
  }, []);
  useEffect(() => { if (data) tx('kv', 'readwrite', s => s.put(data, 'data')).catch(() => toast('Ошибка сохранения: проверьте память телефона')); }, [data]);
  useEffect(() => { document.body.style.overflow = stack.length ? 'hidden' : ''; }, [stack.length]);
  if (err) return html`<div className="p-8 text-center text-stone-600">Не удалось открыть хранилище. Закройте приватный режим и попробуйте снова.</div>`;
  if (!data) return html`<div className=${H + 'p-10 text-center'}>Загрузка…</div>`;
  const update = fn => setData(p => { const n = JSON.parse(JSON.stringify(p)); fn(n); return n; });
  const ctx = { data, update, toast, replace: d => { setData(merge(d)); setStack([]); }, open: (type, props) => setStack(s => s.concat({ type, props, key: uid() })), close: () => setStack(s => s.slice(0, -1)) };
  const count = dueClients(data).length + dueStock(data).length + dueTomorrow(data).length + dueBdays(data).length + (backupDue(data) ? 1 : 0), Tab = TABS.find(t => t[0] === tab)[3];
  const ib = 'relative w-10 h-10 rounded-full bg-white/80 text-pink-500 flex items-center justify-center';
  return html`<${Ctx.Provider} value=${ctx}>
    <div className="max-w-lg mx-auto px-4" style=${{ paddingTop: 'calc(12px + env(safe-area-inset-top))', paddingBottom: 'calc(110px + env(safe-area-inset-bottom))' }}>
      <header className="flex items-center justify-between gap-2 mb-3">
        <div className="min-w-0"><h1 id="brand" className=${H + 'text-xl truncate'}>Lera Nails</h1></div>
        <div className="flex gap-2 shrink-0">
          <button aria-label="Прайс" className=${ib} onClick=${() => ctx.open('price')}><${I} n="Tag" /></button>
          <button aria-label="Уведомления" className=${ib} onClick=${() => ctx.open('bell')}><${I} n="Bell" />${count ? html`<span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center">${count}</span>` : null}</button>
          <button aria-label="Настройки" className=${ib} onClick=${() => ctx.open('settings')}><${I} n="Settings" /></button>
        </div>
      </header>
      <${Hello} />
      <main><${Tab} /></main>
    </div>
    <nav className="glass fixed bottom-0 inset-x-0 z-30 rounded-t-3xl" style=${{ paddingBottom: 'env(safe-area-inset-bottom)' }}><div className="max-w-lg mx-auto grid grid-cols-5">
      ${TABS.map(t => html`<button key=${t[0]} onClick=${() => { setTab(t[0]); window.scrollTo(0, 0); }} className=${'py-3 flex flex-col items-center gap-1 text-[11px] font-medium ' + (tab === t[0] ? 'text-pink-500' : 'text-stone-500')}><${I} n=${t[2]} s=${22} />${t[1]}</button>`)}
    </div></nav>
    ${stack.map(x => html`<${SHEETS[x.type]} key=${x.key} ...${x.props || {}} />`)}
    ${msg ? html`<div role="status" className="fixed z-50 left-4 right-4 mx-auto max-w-sm bg-stone-800 text-white text-center rounded-2xl px-4 py-3" style=${{ top: 'calc(16px + env(safe-area-inset-top))' }}>${msg}</div>` : null}
  <//>`;
}
ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} />`);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
/* КОНЕЦ app2.js */
