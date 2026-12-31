const { useState, useEffect, useRef, useContext, createContext } = React;
const html = htm.bind(React.createElement);

/* ---------- Даты и формат ---------- */
const MON = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const MONG = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const WD = ['пн','вт','ср','чт','пт','сб','вс'];
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => new Date(s + 'T00:00:00');
const today = () => iso(new Date());
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const addMonth = s => { const d = parse(s); d.setMonth(d.getMonth() + 1); return iso(d); };
const diff = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const wd = s => (parse(s).getDay() + 6) % 7;
const fmt = s => parse(s).getDate() + ' ' + MONG[parse(s).getMonth()];
const fmtW = s => WD[wd(s)] + ', ' + fmt(s);
const fmtY = s => fmt(s) + ' ' + parse(s).getFullYear();
const mins = t => { const p = String(t).split(':'); return +p[0] * 60 + +p[1]; };
const hhmm = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
const monthDays = (y, m) => Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => iso(new Date(y, m, i + 1)));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const nf = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const plural = (n, a, b, c) => { const x = n % 100, y = n % 10; return n + ' ' + (x > 10 && x < 20 ? c : y === 1 ? a : y > 1 && y < 5 ? b : c); };
const daysW = n => plural(n, 'день', 'дня', 'дней');

/* ---------- IndexedDB ---------- */
const dbp = new Promise((res, rej) => {
  const r = indexedDB.open('lera-nails', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('photos'); };
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
const tx = (store, mode, fn) => dbp.then(db => new Promise((res, rej) => {
  const t = db.transaction(store, mode);
  const q = fn(t.objectStore(store));
  t.oncomplete = () => res(q ? q.result : undefined);
  t.onerror = t.onabort = () => rej(t.error);
}));
const photoCache = {};
const photoGet = id => tx('photos', 'readonly', s => s.get(id));
const photoPut = (id, v) => tx('photos', 'readwrite', s => s.put(v, id));
async function photoAll() {
  const keys = await tx('photos', 'readonly', s => s.getAllKeys());
  const vals = await tx('photos', 'readonly', s => s.getAll());
  const o = {}; keys.forEach((k, i) => { o[k] = vals[i]; }); return o;
}
function compress(file, max) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, max / im.naturalWidth), c = document.createElement('canvas');
      c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', 0.78));
    };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('image')); };
    im.src = u;
  });
}
function toFile(dataUrl, name) {
  const b = atob(dataUrl.split(',')[1]), u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return new File([u], name, { type: 'image/jpeg' });
}

/* ---------- Данные по умолчанию ---------- */
const TPLS = () => [
  { id: 'confirm', title: 'Подтверждение записи', text: 'Здравствуйте, {имя}! 🌸 Вы записаны на {дата} в {время}. До встречи! 💅' },
  { id: 'remind', title: 'Напоминание за день', text: 'Здравствуйте, {имя}! Напоминаю о вашей записи: {дата} в {время}. Всё в силе? 💕' },
  { id: 'back', title: 'Пора обновить маникюр', text: 'Здравствуйте, {имя}! 🌸 С вашего последнего визита прошло {дней} — пора обновить ноготки. Подобрать вам удобное окошко? 💅' },
  { id: 'bday', title: 'С днём рождения', text: '{имя}, с днём рождения! 🎉 Желаю радости, любви и красивых ноготков круглый год 💕' },
  { id: 'address', title: 'Адрес студии', text: 'Адрес студии: (впишите свой адрес)' },
  { id: 'care', title: 'Уход после маникюра', text: 'Как продлить красоту маникюра 💅\n• В первые сутки избегайте сауны и горячей ванны\n• Убирайтесь и мойте посуду в перчатках\n• Каждый день используйте масло для кутикулы\n• Не снимайте покрытие самостоятельно\n• Приходите на обновление примерно через 3 недели' }
];
const defaults = () => ({
  services: [
    { id: 's1', kind: 'mani', name: 'Классический маникюр', desc: '', price: 300 },
    { id: 's2', kind: 'mani', name: 'Маникюр + гель лак (снятие)', desc: '', price: 500 },
    { id: 's3', kind: 'mani', name: 'Наращивание ногтей', desc: '', price: 700 },
    { id: 's4', kind: 'design', name: 'Легкий дизайн / френч / втирка / кошачий глаз', desc: '', price: 100 },
    { id: 's5', kind: 'design', name: 'Особый дизайн', desc: '', price: 200 },
    { id: 's6', kind: 'pedi', name: 'Педикюр комбо', desc: 'обработка пальцев, обработка стоп, гель лак', price: 700 },
    { id: 's7', kind: 'pedi', name: 'Гигиенический педикюр', desc: '', price: 600 },
    { id: 's8', kind: 'pedi', name: 'Обработка пальцев + гель лак', desc: '', price: 500 }
  ],
  clients: [], appts: [], days: {},
  cats: [{ id: 'c1', name: 'Гели' }, { id: 'c2', name: 'Базы' }, { id: 'c3', name: 'Топы' }, { id: 'c4', name: 'Расходники' }],
  products: [],
  settings: { thousand: true, slots: ['10:00', '12:00', '14:00'], storyBg: null, storyTheme: 'lily', tpls: TPLS(), lastBackup: today() }
});
const RULE = 'Не работаю с вросшими ногтями, глубокими трещинами, грибковыми и другими заболеваниями ногтей.';
const NAILS = ['тонкие', 'сухие', 'влажные', 'ломкие', 'слоящиеся', 'крепкие', 'трапеция', 'короткие', 'широкие', 'растут вверх', 'растут вниз'];
const HELLO = [
  ['Лера, ты создаёшь красоту 🌷', 'flower'],
  ['Не забудь попить водички 💧', 'thirsty'],
  ['Кадир сейчас думает о тебе 💭', 'dreamy'],
  ['Да, сегодня ты выглядишь потрясающе 😍', 'wow'],
  ['Кадир — счастливчик 😎', 'cool'],
  ['И тебе с Кадиром тоже повезло 😄', 'happy'],
  ['Пусть день будет лёгким 🌸', 'stretch'],
  ['Красота начинается с твоих рук 💕', 'paw'],
  ['Сегодня всё получится ✨', 'star'],
  ['Кадир уже соскучился 🥺', 'miss'],
  ['Хорошего дня и приятных клиентов 🌿', 'meow'],
  ['Не забудь про чай и отдых ☕', 'nap'],
  ['Улыбнись — ты умница 💗', 'smile'],
  ['Кто тут самая красивая? Ты! 👑', 'queen'],
  ['Твои работы радуют людей 🌺', 'corgi'],
  ['Дыши глубже, всё под контролем 🧘‍♀️', 'zen'],
  ['Обнимашки от Кадира 🤗', 'hug'],
  ['Что, уже пора сделать перерыв? 👀', 'pug']
];
const SECTIONS = [['Маникюр', ['mani', 'design']], ['Педикюр', ['pedi']]];
const KINDS = [['mani', 'Маникюр'], ['design', 'Дизайн'], ['pedi', 'Педикюр']];
const CH = { wa: 'WhatsApp', tg: 'Telegram', ig: 'Instagram' };
const THEMES = [['lily', 'Лилии'], ['soft', 'Нежность'], ['mini', 'Минимал'], ['green', 'Фисташка']];

/* ---------- Логика ---------- */
const money = (n, d) => nf(n * (d.settings.thousand ? 1000 : 1)) + ' ₫';
const unit = d => d.settings.thousand ? 'тыс. ₫' : '₫';
const base = a => a.services.reduce((s, x) => s + x.price, 0) + (a.extra || 0);
const total = a => base(a) + (a.tip || 0);
const dur = a => { const k = a.services.map(s => s.kind); return k.includes('mani') && k.includes('pedi') ? 180 : 120; };
const range = a => [mins(a.time), mins(a.time) + dur(a)];
const active = d => d.appts.filter(a => !a.canceled);
const nameOf = (d, a) => { const c = d.clients.find(x => x.id === a.clientId); return c ? c.name : (a.name || 'Клиент'); };
const onDay = (d, date) => d.appts.filter(a => a.date === date).sort((a, b) => a.time.localeCompare(b.time));
const clash = (d, date, s, e, skip) => active(d).find(a => a.id !== skip && a.date === date && range(a)[0] < e && range(a)[1] > s);
const schedule = d => d.settings.slots.filter(Boolean).slice().sort().map(t => [t, hhmm(Math.min(mins(t) + 120, 1439))]);
function freeWin(d, date) {
  const x = d.days[date] || {};
  if (x.full) return [];
  let w = (x.win || []).map(p => [mins(p[0]), mins(p[1])]).filter(p => p[1] > p[0]);
  active(d).filter(a => a.date === date).map(range).forEach(([s, e]) => {
    w = w.flatMap(([a, b]) => e <= a || s >= b ? [[a, b]] : [[a, s], [e, b]].filter(p => p[1] - p[0] >= 120));
  });
  return w.sort((p, q) => p[0] - q[0]).map(p => [hhmm(p[0]), hhmm(p[1])]);
}
function dayState(d, date) {
  const x = d.days[date];
  if (!x) return 'none';
  if (x.full) return 'full';
  if (x.win && x.win.length) return freeWin(d, date).length ? 'free' : 'full';
  return 'none';
}
function stats(d, id) {
  const t = today(), all = active(d).filter(a => a.clientId === id);
  const past = all.filter(a => a.date <= t).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const next = all.filter(a => a.date > t).sort((a, b) => a.date.localeCompare(b.date))[0];
  return { past, next, sum: past.reduce((s, a) => s + total(a), 0), last: past[0] ? past[0].date : null };
}
function dueClients(d) {
  const t = today();
  return d.clients.map(c => { const s = stats(d, c.id); return { c, n: s.last ? diff(s.last, t) : 0, next: s.next }; })
    .filter(x => x.n >= 20 && !x.next && !(x.c.snooze && x.c.snooze > t)).sort((a, b) => b.n - a.n);
}
const dueStock = d => d.products.filter(p => p.remind && p.remind <= today());
const backupDue = d => d.clients.length + d.appts.length + d.products.length > 0 && diff(d.settings.lastBackup, today()) >= 30;
const dueTomorrow = d => active(d).filter(a => a.date === addDays(today(), 1) && !a.reminded).sort((a, b) => a.time.localeCompare(b.time));
function nextBday(md) {
  const p = md.split('-'), y = new Date().getFullYear(), s = iso(new Date(y, p[0] - 1, +p[1]));
  return s < today() ? iso(new Date(y + 1, p[0] - 1, +p[1])) : s;
}
const dueBdays = d => d.clients.filter(c => c.bday).map(c => { const date = nextBday(c.bday); return { c, date, n: diff(today(), date) }; })
  .filter(x => x.n <= 3 && x.c.bdayDone !== x.date.slice(0, 4)).sort((a, b) => a.n - b.n);
const lastColors = (d, clientId, skip) => {
  const a = active(d).filter(x => x.clientId === clientId && x.id !== skip && x.colors).sort((x, y) => (y.date + y.time).localeCompare(x.date + x.time))[0];
  return a ? a.colors : '';
};
const tpl = (d, id, vars) => {
  const t = d.settings.tpls.find(x => x.id === id) || TPLS().find(x => x.id === id);
  return t.text.replace(/\{([^}]+)\}/g, (m, k) => vars[k] !== undefined ? vars[k] : m);
};
const apptVars = (d, a) => ({ 'имя': nameOf(d, a), 'дата': fmtW(a.date), 'время': a.time, 'услуги': a.services.map(s => s.name).join(', ') });
const priceText = d => SECTIONS.map(([t, k]) => t + ':\n' + d.services.filter(s => k.includes(s.kind)).map(s => '• ' + s.name + (s.desc ? ' (' + s.desc + ')' : '') + ' — ' + s.price + ' vnd').join('\n')).join('\n\n') + '\n\n*' + RULE;

/* ---------- Действия ---------- */
function copy(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(() => true, () => false);
  return Promise.resolve(false);
}
function message(c, text, toast) {
  const raw = ((c && c.contact) || '').trim();
  if (!raw) { toast('Сначала добавьте контакт в профиле'); return false; }
  const user = raw.replace(/^https?:\/\/(www\.)?[^/]+\//, '').replace(/^@/, '').replace(/[/?].*$/, '');
  const digits = raw.replace(/\D/g, '').replace(/^00/, '');
  const q = text ? '?text=' + encodeURIComponent(text) : '';
  let url;
  if (c.channel === 'wa') url = 'https://wa.me/' + digits + q;
  else if (c.channel === 'tg') url = /^[+\d\s()-]+$/.test(raw) ? 'https://t.me/+' + digits : 'https://t.me/' + encodeURIComponent(user) + q;
  else url = 'https://ig.me/m/' + encodeURIComponent(user);
  if (text) { copy(text); toast('Текст скопирован — можно вставить в чат'); }
  window.open(url, '_blank');
  return true;
}
async function shareFile(f) {
  try {
    if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return true; }
  } catch (e) { if (e.name === 'AbortError') return false; }
  const u = URL.createObjectURL(f), a = document.createElement('a');
  a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 60000);
  return true;
}
function ics(title, date, note) {
  const e = s => String(s || '').replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
  const d = date.replace(/-/g, '');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//lera.nails.ist//RU', 'BEGIN:VEVENT', 'UID:' + uid() + '@lera.nails.ist', 'DTSTAMP:' + stamp,
    'DTSTART:' + d + 'T100000', 'DTEND:' + d + 'T101500', 'SUMMARY:' + e(title), 'DESCRIPTION:' + e(note),
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + e(title), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return shareFile(new File([txt], 'napominanie.ics', { type: 'text/calendar' }));
}

/* ---------- UI ---------- */
const Ctx = createContext(null);
const useApp = () => useContext(Ctx);
const IN = 'w-full rounded-2xl bg-white/90 border border-pink-100 px-4 py-3 text-base outline-none focus:border-pink-400 text-stone-800 placeholder-stone-400';
const BTN = 'inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 font-semibold active:scale-95 transition disabled:opacity-40 ';
const GREEN = BTN + 'bg-pist text-[#1f3a16] shadow-sm ';
const SOFT = BTN + 'bg-pink-50 text-pink-600 ';
const H = 'font-head font-bold text-pink-500 ';

function I({ n, s = 20, c = '' }) {
  const node = window.lucide && lucide.icons && lucide.icons[n];
  const kids = !node ? [] : typeof node[0] === 'string' ? (node[2] || []) : node;
  return React.createElement('svg', { width: s, height: s, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', className: 'shrink-0 ' + c, 'aria-hidden': true },
    kids.map((k, i) => React.createElement(k[0], Object.assign({}, k[1], { key: i }))));
}
const Card = ({ children, c = '' }) => html`<div className=${'glass rounded-3xl p-4 ' + c}>${children}</div>`;
const Field = ({ label, children }) => html`<div className="min-w-0"><div className="text-sm text-stone-500 mb-1 ml-1">${label}</div>${children}</div>`;
const Chip = ({ on, onClick, children }) => html`<button type="button" onClick=${onClick} className=${'shrink-0 rounded-full px-4 py-2 text-sm font-medium border ' + (on ? 'bg-pink-500 text-white border-pink-500' : 'bg-white/80 text-stone-600 border-pink-100')}>${children}</button>`;
const Num = ({ v, on }) => html`<input className=${IN} inputMode="numeric" placeholder="0" value=${v || ''} onChange=${e => on(+e.target.value.replace(/\D/g, '') || 0)} />`;
const Empty = ({ icon, children }) => html`<div className="text-center text-stone-500 py-8"><div className="flex justify-center text-pink-300 mb-2"><${I} n=${icon} s=${36} /></div>${children}</div>`;

function Photo({ id, c = '' }) {
  const [src, set] = useState(photoCache[id] || null);
  useEffect(() => {
    let on = true;
    if (!id) { set(null); return; }
    if (photoCache[id]) { set(photoCache[id]); return; }
    photoGet(id).then(v => { photoCache[id] = v; if (on) set(v || null); });
    return () => { on = false; };
  }, [id]);
  return src ? html`<img src=${src} alt="" className=${'object-cover ' + c} />` : html`<div className=${'bg-pink-50 ' + c}></div>`;
}
const Avatar = ({ p, s }) => p.photo ? html`<${Photo} id=${p.photo} c=${s + ' shrink-0 rounded-full'} />` : html`<span className=${s + ' shrink-0 rounded-full bg-pink-100 text-pink-600 font-bold flex items-center justify-center'}>${(p.name || '?').slice(0, 1).toUpperCase()}</span>`;
function PhotoPick({ onPick, max = 600, c, children }) {
  const { toast } = useApp();
  const pick = async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try { const v = await compress(f, max), id = uid(); await photoPut(id, v); photoCache[id] = v; onPick(id); }
    catch (err) { toast('Не удалось загрузить фото'); }
  };
  return html`<label className=${c + ' cursor-pointer'}>${children}<input type="file" accept="image/*" className="hidden" onChange=${pick} /></label>`;
}
function Sheet({ title, children }) {
  const { close } = useApp();
  return html`<div className="fixed inset-0 z-40 flex items-end justify-center">
    <div className="absolute inset-0 bg-stone-900/30" onClick=${close}></div>
    <div className="relative w-full max-w-lg bg-[#FEF7F5] rounded-t-[2rem] overflow-y-auto" style=${{ maxHeight: '90%', paddingBottom: 'calc(24px + env(safe-area-inset-bottom))' }}>
      <div className="sticky top-0 z-10 bg-[#FEF7F5] flex items-center justify-between px-5 pt-5 pb-3">
        <h2 className=${H + 'text-xl'}>${title}</h2>
        <button aria-label="Закрыть" onClick=${close} className="p-2 rounded-full bg-pink-50 text-pink-500"><${I} n="X" /></button>
      </div>
      <div className="px-5 space-y-4">${children}</div>
    </div>
  </div>`;
}
function MonthNav({ ym, set }) {
  const go = k => { const d = new Date(ym[0], ym[1] + k, 1); set([d.getFullYear(), d.getMonth()]); };
  return html`<div className="flex items-center justify-between mb-3">
    <button aria-label="Предыдущий месяц" className="p-2 text-pink-500" onClick=${() => go(-1)}><${I} n="ChevronLeft" /></button>
    <div className=${H + 'text-lg'}>${MON[ym[1]]} ${ym[0]}</div>
    <button aria-label="Следующий месяц" className="p-2 text-pink-500" onClick=${() => go(1)}><${I} n="ChevronRight" /></button>
  </div>`;
}
function MonthGrid({ ym, sel, onSel }) {
  const { data } = useApp(), t = today();
  const days = monthDays(ym[0], ym[1]), off = wd(days[0]);
  return html`<div className="grid grid-cols-7 gap-1 text-center">
    ${WD.map(w => html`<div key=${w} className="text-xs text-stone-400 pb-1">${w}</div>`)}
    ${Array.from({ length: off }, (_, i) => html`<div key=${'e' + i}></div>`)}
    ${days.map(d => {
      const n = data.appts.filter(a => a.date === d && !a.canceled).length, st = dayState(data, d);
      const look = d === sel ? 'bg-pink-500 text-white' : st === 'free' ? 'bg-pist/30 text-stone-800' : d === t ? 'bg-pink-100 text-pink-600' : 'text-stone-700';
      return html`<button key=${d} onClick=${() => onSel(d)} className=${'h-11 rounded-2xl flex flex-col items-center justify-center text-base ' + look + (d < t && d !== sel ? ' opacity-50' : '')}>
        <span className=${st === 'full' ? 'line-through decoration-2 decoration-pink-400' : ''}>${+d.slice(8)}</span>
        <span className="flex gap-0.5 h-1.5">${Array.from({ length: Math.min(n, 4) }, (_, i) => html`<i key=${i} className=${'w-1.5 h-1.5 rounded-full ' + (d === sel ? 'bg-white' : 'bg-pink-400')}></i>`)}</span>
      </button>`;
    })}
  </div>`;
}

/* ---------- Записи ---------- */
function TodayCard() {
  const { data, open } = useApp(), t = today(), n = new Date(), now = n.getHours() * 60 + n.getMinutes();
  const list = active(data).filter(a => a.date === t), sum = list.reduce((s, a) => s + total(a), 0);
  const next = active(data).filter(a => a.date > t || (a.date === t && range(a)[1] > now)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  const c = next && (data.clients.find(x => x.id === next.clientId) || { name: nameOf(data, next) });
  const when = next && (next.date === t ? (range(next)[0] <= now ? 'Сейчас, до ' + hhmm(range(next)[1]) : 'Сегодня в ' + next.time) : fmtW(next.date) + ' в ' + next.time);
  return html`<div className="rounded-3xl p-5 text-white shadow-lg bg-gradient-to-br from-pink-600 to-pink-400">
    <div className="flex justify-between gap-3">
      <div><div className="text-sm">Сегодня</div><div className="font-head font-bold text-xl">${list.length ? plural(list.length, 'запись', 'записи', 'записей') : 'Записей нет'}</div></div>
      <div className="text-right"><div className="text-sm">Ожидается</div><div className="font-bold text-xl">${money(sum, data)}</div></div>
    </div>
    ${next ? html`<button onClick=${() => open('appt', { id: next.id })} className="mt-4 w-full flex items-center gap-3 text-left bg-white/95 rounded-2xl p-3">
      <${Avatar} p=${c} s="w-11 h-11" /><span className="flex-1 min-w-0"><span className="block text-xs text-stone-500">Следующий клиент</span><span className="block font-semibold text-stone-800 truncate">${c.name}</span><span className="block text-sm text-pink-600">${when}</span></span><span className="text-pink-300"><${I} n="ChevronRight" /></span></button>` : null}
  </div>`;
}
function ApptCard({ a }) {
  const { data, open } = useApp(), r = range(a);
  return html`<button onClick=${() => open('appt', { id: a.id })} className=${'glass w-full text-left rounded-3xl p-4 flex gap-3 items-center ' + (a.canceled ? 'opacity-50' : '')}>
    <div className="w-14 shrink-0"><div className="font-bold text-stone-800">${a.time}</div><div className="text-xs text-stone-500">до ${hhmm(r[1])}</div></div>
    <div className="flex-1 min-w-0">
      <div className=${'font-semibold text-stone-800 truncate ' + (a.canceled ? 'line-through' : '')}>${nameOf(data, a)}</div>
      <div className="text-sm text-stone-500 truncate">${a.canceled ? 'Отменена' : a.services.map(s => s.name).join(', ') || 'Доп. услуга'}</div>
      <div className="text-sm font-semibold text-pink-500">${money(total(a), data)}</div>
    </div>
    ${a.photo ? html`<${Photo} id=${a.photo} c="w-14 h-14 rounded-2xl" />` : null}
  </button>`;
}
function CalendarTab() {
  const { data, update, open } = useApp();
  const [sel, setSel] = useState(today()), [mode, setMode] = useState('m');
  const n0 = new Date(), [ym, setYm] = useState([n0.getFullYear(), n0.getMonth()]);
  const pick = d => { setSel(d); setYm([+d.slice(0, 4), +d.slice(5, 7) - 1]); };
  const list = onDay(data, sel), full = !!(data.days[sel] && data.days[sel].full);
  const gaps = full ? [] : data.settings.slots.filter(t => t && !clash(data, sel, mins(t), mins(t) + 120));
  const rows = list.map(a => ({ t: a.time, a })).concat(gaps.map(t => ({ t }))).sort((x, y) => x.t.localeCompare(y.t));
  return html`<div className="space-y-4">
    <${TodayCard} />
    <div className="grid grid-cols-2 gap-3">
      <button className=${SOFT} onClick=${() => open('portfolio')}><${I} n="Images" /> Портфолио</button>
      <button className=${SOFT} onClick=${() => open('tpls')}><${I} n="FileText" /> Шаблоны</button>
    </div>
    <div className="flex gap-2">
      <${Chip} on=${mode === 'm'} onClick=${() => setMode('m')}>Месяц<//>
      <${Chip} on=${mode === 'd'} onClick=${() => setMode('d')}>День<//>
      <${Chip} on=${false} onClick=${() => pick(today())}>Сегодня<//>
    </div>
    ${mode === 'm' ? html`<${Card}><${MonthNav} ym=${ym} set=${setYm} /><${MonthGrid} ym=${ym} sel=${sel} onSel=${pick} /><//>`
      : html`<${Card} c="flex items-center justify-between">
        <button aria-label="Предыдущий день" className="p-2 text-pink-500" onClick=${() => pick(addDays(sel, -1))}><${I} n="ChevronLeft" /></button>
        <div className=${H + 'text-lg'}>${fmtW(sel)}</div>
        <button aria-label="Следующий день" className="p-2 text-pink-500" onClick=${() => pick(addDays(sel, 1))}><${I} n="ChevronRight" /></button><//>`}
    <div className="flex items-center justify-between">
      <h2 className=${H + 'text-lg'}>${sel === today() ? 'Сегодня, ' + fmt(sel) : fmtW(sel)}</h2>
      <button onClick=${() => update(d => { d.days[sel] = Object.assign({ win: [] }, d.days[sel], { full: !full }); })} className=${'text-sm rounded-full px-3 py-2 ' + (full ? 'bg-pink-500 text-white' : 'bg-white/80 text-stone-600')}>${full ? 'День закрыт' : 'Закрыть день'}</button>
    </div>
    <div className="space-y-2">
      ${rows.map((r, i) => r.a ? html`<${ApptCard} key=${r.a.id} a=${r.a} />`
        : html`<button key=${'g' + i} onClick=${() => open('appt', { date: sel, time: r.t })} className="w-full rounded-3xl border-2 border-dashed border-pink-200 p-4 flex justify-between text-stone-500"><span>${r.t} · свободно</span><span className="text-pink-500"><${I} n="Plus" /></span></button>`)}
      ${rows.length ? null : html`<${Empty} icon="Calendar">${full ? 'День закрыт для записи' : 'Записей нет'}<//>`}
    </div>
    <button className=${GREEN + 'w-full'} onClick=${() => open('appt', { date: sel })}><${I} n="Plus" /> Новая запись</button>
  </div>`;
}
function ApptSheet({ id, date, time, clientId, copyOf }) {
  const { data, update, toast, close, open } = useApp();
  const old = data.appts.find(a => a.id === id), src = data.appts.find(a => a.id === copyOf);
  const pre = data.clients.find(c => c.id === (old ? old.clientId : src ? src.clientId : clientId));
  const later = n => { const d = addDays(src.date, n * 7); return d < today() ? today() : d; };
  const [f, setF] = useState(() => old ? JSON.parse(JSON.stringify(old)) : {
    id: uid(), clientId: pre ? pre.id : null, date: src ? later(3) : date || today(), time: src ? src.time : time || '',
    services: src ? JSON.parse(JSON.stringify(src.services)) : [], extra: src ? src.extra || 0 : 0, tip: 0, colors: '', photo: null, canceled: false, reminded: false
  });
  const [name, setName] = useState(pre ? pre.name : old ? old.name || '' : src ? src.name || '' : '');
  const [ch, setCh] = useState('wa'), [contact, setContact] = useState('');
  const set = o => setF(p => Object.assign({}, p, o));
  const low = name.trim().toLowerCase();
  const found = !f.clientId && low ? data.clients.filter(c => c.name.toLowerCase().includes(low)).slice(0, 5) : [];
  const all = data.services.concat(f.services.filter(s => !data.services.some(x => x.id === s.id)));
  const prev = f.clientId ? lastColors(data, f.clientId, f.id) : '';
  const toggle = s => set({ services: f.services.some(x => x.id === s.id) ? f.services.filter(x => x.id !== s.id) : f.services.concat({ id: s.id, name: s.name, price: s.price, kind: s.kind }) });
  const save = () => {
    if (!name.trim()) return toast('Укажите имя клиента');
    if (!f.date || !f.time) return toast('Выберите дату и время');
    if (!f.services.length && !f.extra) return toast('Выберите услугу');
    const r = range(f), c = !f.canceled && clash(data, f.date, r[0], r[1], f.id);
    if (c && !confirm('Пересекается с записью: ' + nameOf(data, c) + ', ' + c.time + '. Всё равно сохранить?')) return;
    update(d => {
      let cl = d.clients.find(x => x.id === f.clientId) || d.clients.find(x => x.name.toLowerCase() === low);
      if (!cl) { cl = { id: uid(), name: name.trim(), channel: ch, contact: contact.trim(), nails: [], materials: [], snooze: null, photo: null, bday: '' }; d.clients.push(cl); }
      const a = Object.assign({}, f, { clientId: cl.id, name: cl.name }), i = d.appts.findIndex(x => x.id === a.id);
      if (i < 0) d.appts.push(a); else d.appts[i] = a;
    });
    toast('Запись сохранена'); close();
  };
  const send = k => {
    if (message(pre, tpl(data, k, apptVars(data, old)), toast) && k === 'remind') {
      set({ reminded: true }); update(d => { d.appts.find(x => x.id === old.id).reminded = true; });
    }
  };
  const del = () => { if (confirm('Удалить запись навсегда?')) { update(d => { d.appts = d.appts.filter(a => a.id !== f.id); }); close(); } };
  return html`<${Sheet} title=${old ? 'Запись' : src ? 'Повторная запись' : 'Новая запись'}>
    ${old && !old.canceled ? html`<div className="grid grid-cols-2 gap-2 text-sm">
      ${old.date >= today() ? html`<button className=${GREEN + '!px-2'} onClick=${() => send('confirm')}><${I} n="Send" s=${16} /> Подтвердить</button>` : null}
      ${old.date >= today() ? html`<button className=${SOFT + '!px-2'} onClick=${() => send('remind')}><${I} n=${f.reminded ? 'Check' : 'Bell'} s=${16} /> ${f.reminded ? 'Напомнили' : 'Напомнить'}</button>` : null}
      <button className=${SOFT + '!px-2 col-span-2'} onClick=${() => open('appt', { copyOf: old.id })}><${I} n="RefreshCw" s=${16} /> Записать снова через 3 недели</button></div>` : null}
    <${Field} label="Клиент">
      <div className="flex gap-2">
        <input className=${IN} placeholder="Имя клиента" value=${name} onChange=${e => { setName(e.target.value); set({ clientId: null }); }} />
        ${f.clientId && pre ? html`<button aria-label="Профиль" className=${SOFT} onClick=${() => open('client', { id: f.clientId })}><${I} n="User" /></button>` : null}
      </div>
      ${found.length ? html`<div className="flex flex-wrap gap-2 mt-2">${found.map(c => html`<${Chip} key=${c.id} onClick=${() => { setName(c.name); set({ clientId: c.id }); }}>${c.name}<//>`)}</div>` : null}
    <//>
    ${!f.clientId && low && !data.clients.some(c => c.name.toLowerCase() === low) ? html`<${Card} c="space-y-3">
      <div className="text-sm text-stone-500">Новый клиент — профиль создастся автоматически</div>
      <div className="flex gap-2 flex-wrap">${Object.keys(CH).map(k => html`<${Chip} key=${k} on=${ch === k} onClick=${() => setCh(k)}>${CH[k]}<//>`)}</div>
      <input className=${IN} placeholder=${ch === 'wa' ? '+84 … (с кодом страны)' : '@username'} value=${contact} onChange=${e => setContact(e.target.value)} /><//>` : null}
    ${src ? html`<div className="flex gap-2 flex-wrap">${[2, 3, 4].map(n => html`<${Chip} key=${n} on=${f.date === later(n)} onClick=${() => set({ date: later(n) })}>+${n} недели<//>`)}</div>` : null}
    <div className="grid grid-cols-2 gap-3">
      <${Field} label="Дата"><input type="date" className=${IN} value=${f.date} onChange=${e => set({ date: e.target.value, reminded: false })} /><//>
      <${Field} label="Время"><input type="time" className=${IN} value=${f.time} onChange=${e => set({ time: e.target.value, reminded: false })} /><//>
    </div>
    <div className="flex gap-2 flex-wrap">${data.settings.slots.filter(Boolean).map((t, i) => {
      const busy = f.date && clash(data, f.date, mins(t), mins(t) + dur(f), f.id);
      return html`<${Chip} key=${i} on=${f.time === t} onClick=${() => set({ time: t, reminded: false })}>${t}${busy ? ' · занято' : ''}<//>`;
    })}</div>
    ${SECTIONS.map(([title, kinds]) => html`<div key=${title}>
      <div className=${H + 'mb-2'}>${title}</div>
      <div className="space-y-2">${all.filter(s => kinds.includes(s.kind)).map(s => {
        const cur = f.services.find(x => x.id === s.id);
        return html`<button key=${s.id} onClick=${() => toggle(s)} className=${'w-full text-left rounded-2xl p-3 flex items-center gap-3 border ' + (cur ? 'bg-pink-50 border-pink-400' : 'bg-white/80 border-pink-100')}>
          <span className=${'w-6 h-6 shrink-0 rounded-full flex items-center justify-center ' + (cur ? 'bg-pink-500 text-white' : 'bg-stone-100 text-transparent')}><${I} n="Check" s=${14} /></span>
          <span className="flex-1 text-stone-700">${s.name}</span><span className="font-semibold text-stone-600">${cur ? cur.price : s.price}</span></button>`;
      })}</div></div>`)}
    <${Field} label="Цвета и гель-лаки">
      <input className=${IN} placeholder="Марка и номер, например Luxio 045" value=${f.colors || ''} onChange=${e => set({ colors: e.target.value })} />
      ${prev ? html`<button className="mt-2 text-sm text-pink-600 text-left" onClick=${() => set({ colors: prev })}>В прошлый раз: ${prev}</button>` : null}
    <//>
    <div className="grid grid-cols-2 gap-3">
      <${Field} label=${'Доп. услуга, ' + unit(data)}><${Num} v=${f.extra} on=${v => set({ extra: v })} /><//>
      <${Field} label=${'Чаевые, ' + unit(data)}><${Num} v=${f.tip} on=${v => set({ tip: v })} /><//>
    </div>
    <${Field} label="Фото работы">
      ${f.photo ? html`<${Photo} id=${f.photo} c="w-full max-h-80 rounded-3xl mb-2" />` : null}
      <div className="flex gap-2">
        <${PhotoPick} c=${SOFT + 'flex-1'} onPick=${p => set({ photo: p })}><${I} n="Camera" /> ${f.photo ? 'Заменить' : 'Добавить фото'}<//>
        ${f.photo ? html`<button aria-label="Убрать фото" className=${SOFT} onClick=${() => set({ photo: null })}><${I} n="Trash2" /></button>` : null}
      </div>
    <//>
    <${Card} c="flex justify-between items-center"><div><div className="text-sm text-stone-500">Итого · ${dur(f) / 60} часа</div><div className="text-2xl font-bold text-stone-800">${money(total(f), data)}</div></div>
      ${f.canceled ? html`<span className="text-pink-600 font-semibold">Отменена</span>` : null}<//>
    <button className=${GREEN + 'w-full'} onClick=${save}>Сохранить</button>
    ${old ? html`<div className="grid grid-cols-2 gap-3">
      <button className=${SOFT} onClick=${() => { update(d => { const a = d.appts.find(x => x.id === f.id); a.canceled = !a.canceled; }); toast(old.canceled ? 'Запись восстановлена' : 'Запись отменена'); close(); }}><${I} n=${old.canceled ? 'Check' : 'Ban'} /> ${old.canceled ? 'Вернуть' : 'Отменить'}</button>
      <button className=${SOFT} onClick=${del}><${I} n="Trash2" /> Удалить</button></div>` : null}
  <//>`;
}

/* ---------- Клиенты ---------- */
function DueRow({ x }) {
  const { data, update, toast, open } = useApp(), c = x.c, text = tpl(data, 'back', { 'имя': c.name, 'дней': daysW(x.n) });
  return html`<${Card} c="space-y-3">
    <button className="w-full text-left flex items-center gap-3" onClick=${() => open('client', { id: c.id })}><${Avatar} p=${c} s="w-11 h-11" /><span className="min-w-0"><span className="block font-semibold text-stone-800 truncate">${c.name}</span><span className="block text-sm text-pink-600">${daysW(x.n)} с последнего визита</span></span></button>
    <div className="grid grid-cols-3 gap-2 text-sm">
      <button className=${GREEN + '!px-2'} onClick=${() => message(c, text, toast)}><${I} n="MessageCircle" s=${16} /> Написать</button>
      <button className=${SOFT + '!px-2'} onClick=${() => ics('Написать клиенту: ' + c.name, addDays(today(), 1), text)}><${I} n="CalendarPlus" s=${16} /> .ics</button>
      <button className=${SOFT + '!px-2'} onClick=${() => { update(d => { d.clients.find(q => q.id === c.id).snooze = addDays(today(), 7); }); toast('Напомню через неделю'); }}><${I} n="Clock" s=${16} /> Позже</button>
    </div><//>`;
}
function ClientsTab() {
  const { data, open } = useApp(), [q, setQ] = useState(''), due = dueClients(data);
  const list = data.clients.filter(c => (c.name + ' ' + c.contact).toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  return html`<div className="space-y-4">
    <div className="flex gap-2"><input className=${IN} placeholder="Поиск клиента" value=${q} onChange=${e => setQ(e.target.value)} /><button aria-label="Новый клиент" className=${GREEN} onClick=${() => open('client', {})}><${I} n="Plus" /></button></div>
    ${due.length && !q ? html`<div className="space-y-2"><h2 className=${H + 'text-lg'}>Пора напомнить · ${due.length}</h2>${due.map(x => html`<${DueRow} key=${x.c.id} x=${x} />`)}</div>` : null}
    <h2 className=${H + 'text-lg'}>Все клиенты</h2>
    <div className="space-y-2">${list.map(c => {
      const s = stats(data, c.id);
      return html`<button key=${c.id} onClick=${() => open('client', { id: c.id })} className="glass w-full rounded-3xl p-4 flex items-center gap-3 text-left">
        <${Avatar} p=${c} s="w-11 h-11" />
        <span className="flex-1 min-w-0"><span className="block font-semibold text-stone-800 truncate">${c.name}</span><span className="block text-sm text-stone-500">${plural(s.past.length, 'визит', 'визита', 'визитов')}${s.next ? ' · запись ' + fmt(s.next.date) : ''}</span></span>
        <span className="text-stone-300"><${I} n="ChevronRight" /></span></button>`;
    })}${list.length ? null : html`<${Empty} icon="Users">${q ? 'Никого не нашли' : 'Клиенты появятся после первой записи'}<//>`}</div>
  </div>`;
}
function BdayPick({ v, on }) {
  const p = (v || '').split('-'), [m, setM] = useState(p[0] || ''), [d, setD] = useState(p[1] || '');
  const go = (mm, dd) => { setM(mm); setD(dd); on(mm && dd ? mm + '-' + dd : ''); };
  return html`<div className="grid grid-cols-2 gap-3">
    <select aria-label="День" className=${IN} value=${d} onChange=${e => go(m, e.target.value)}><option value="">День</option>${Array.from({ length: 31 }, (_, i) => html`<option key=${i} value=${pad(i + 1)}>${i + 1}</option>`)}</select>
    <select aria-label="Месяц" className=${IN} value=${m} onChange=${e => go(e.target.value, d)}><option value="">Месяц</option>${MONG.map((x, i) => html`<option key=${i} value=${pad(i + 1)}>${x}</option>`)}</select>
  </div>`;
}
function ClientSheet({ id }) {
  const { data, update, toast, close, open } = useApp(), old = data.clients.find(c => c.id === id);
  const [f, setF] = useState(() => old ? JSON.parse(JSON.stringify(old)) : { id: uid(), name: '', channel: 'wa', contact: '', nails: [], materials: [], snooze: null, photo: null, bday: '' });
  const [own, setOwn] = useState('');
  const set = o => setF(p => Object.assign({}, p, o));
  const flip = (k, v) => set({ [k]: f[k].includes(v) ? f[k].filter(x => x !== v) : f[k].concat(v) });
  const s = stats(data, f.id), photos = data.appts.filter(a => a.clientId === f.id && a.photo).sort((a, b) => b.date.localeCompare(a.date)), colors = lastColors(data, f.id);
  const save = () => {
    if (!f.name.trim()) return toast('Укажите имя');
    update(d => { const c = Object.assign({}, f, { name: f.name.trim() }), i = d.clients.findIndex(x => x.id === c.id); if (i < 0) d.clients.push(c); else d.clients[i] = c; });
    toast('Профиль сохранён'); close();
  };
  return html`<${Sheet} title=${old ? old.name : 'Новый клиент'}>
    <div className="flex items-center gap-4">
      <${Avatar} p=${f} s="w-20 h-20 text-2xl" />
      <${PhotoPick} c=${SOFT + 'flex-1'} onPick=${p => set({ photo: p })}><${I} n="Camera" /> ${f.photo ? 'Заменить фото' : 'Фото клиента'}<//>
      ${f.photo ? html`<button aria-label="Убрать фото" className=${SOFT} onClick=${() => set({ photo: null })}><${I} n="Trash2" /></button>` : null}
    </div>
    ${old ? html`<div className="grid grid-cols-2 gap-3">
      <button className=${GREEN} onClick=${() => message(f, '', toast)}><${I} n="MessageCircle" /> Написать</button>
      <button className=${SOFT} onClick=${() => open('appt', { clientId: old.id })}><${I} n="Plus" /> Записать</button></div>
      <${Card} c="grid grid-cols-2 gap-3"><div><div className="text-sm text-stone-500">Визитов</div><div className="text-xl font-bold text-stone-800">${s.past.length}</div></div><div><div className="text-sm text-stone-500">Всего оплачено</div><div className="text-xl font-bold text-stone-800">${money(s.sum, data)}</div></div>
        ${colors ? html`<div className="col-span-2"><div className="text-sm text-stone-500">Последние цвета</div><div className="font-semibold text-pink-600">${colors}</div></div>` : null}<//>` : null}
    <${Field} label="Имя"><input className=${IN} value=${f.name} onChange=${e => set({ name: e.target.value })} /><//>
    <${Field} label="Канал связи"><div className="flex gap-2 flex-wrap mb-2">${Object.keys(CH).map(k => html`<${Chip} key=${k} on=${f.channel === k} onClick=${() => set({ channel: k })}>${CH[k]}<//>`)}</div>
      <input className=${IN} placeholder=${f.channel === 'wa' ? '+84 … (с кодом страны)' : '@username'} value=${f.contact} onChange=${e => set({ contact: e.target.value })} /><//>
    <${Field} label="День рождения"><${BdayPick} v=${f.bday} on=${v => set({ bday: v, bdayDone: null })} /><//>
    <${Field} label="Тип ногтей"><div className="flex gap-2 flex-wrap">${NAILS.concat(f.nails.filter(n => !NAILS.includes(n))).map(n => html`<${Chip} key=${n} on=${f.nails.includes(n)} onClick=${() => flip('nails', n)}>${n}<//>`)}</div>
      <div className="flex gap-2 mt-2"><input className=${IN} placeholder="Свой вариант" value=${own} onChange=${e => setOwn(e.target.value)} /><button aria-label="Добавить" className=${SOFT} onClick=${() => { const v = own.trim(); if (v && !f.nails.includes(v)) flip('nails', v); setOwn(''); }}><${I} n="Plus" /></button></div><//>
    <${Field} label="Предпочитаемые материалы">${data.products.length ? html`<div className="flex gap-2 flex-wrap">${data.products.map(p => html`<${Chip} key=${p.id} on=${f.materials.includes(p.id)} onClick=${() => flip('materials', p.id)}>${p.name}<//>`)}</div>` : html`<div className="text-stone-500 text-sm ml-1">Добавьте товары в разделе «Материалы»</div>`}<//>
    <button className=${GREEN + 'w-full'} onClick=${save}>Сохранить</button>
    ${photos.length ? html`<div><div className=${H + 'mb-2'}>Галерея</div><div className="grid grid-cols-3 gap-2">${photos.map(a => html`<button key=${a.id} onClick=${() => open('photo', { id: a.photo, title: fmtY(a.date) })}><${Photo} id=${a.photo} c="w-full aspect-square rounded-2xl" /></button>`)}</div></div>` : null}
    ${s.past.length ? html`<div><div className=${H + 'mb-2'}>История визитов</div><div className="space-y-2">${s.past.map(a => html`<button key=${a.id} onClick=${() => open('appt', { id: a.id })} className="w-full flex justify-between gap-3 text-left bg-white/80 rounded-2xl p-3"><span className="min-w-0"><span className="block font-medium text-stone-700">${fmtY(a.date)}</span><span className="block text-sm text-stone-500 truncate">${a.services.map(x => x.name).join(', ')}</span>${a.colors ? html`<span className="block text-sm text-pink-600 truncate">${a.colors}</span>` : null}</span><span className="font-semibold text-pink-500 whitespace-nowrap">${money(total(a), data)}</span></button>`)}</div></div>` : null}
    ${old ? html`<button className=${SOFT + 'w-full'} onClick=${() => { if (confirm('Удалить профиль? Записи и выручка сохранятся.')) { update(d => { d.clients = d.clients.filter(c => c.id !== old.id); }); close(); } }}><${I} n="Trash2" /> Удалить профиль</button>` : null}
  <//>`;
}
/* КОНЕЦ app1.js */
