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
    <button className=${GREEN + 'w-full'
