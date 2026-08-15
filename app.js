/* ================= Kitob — demo platforma logikasi ================= */

const COVERS = [
  'linear-gradient(135deg,#d9772e,#b85c1a)',
  'linear-gradient(135deg,#2f7d63,#1c5b47)',
  'linear-gradient(135deg,#7048e8,#4c2fb0)',
  'linear-gradient(135deg,#1c7ed6,#155ba3)',
  'linear-gradient(135deg,#e64980,#a61e4d)',
  'linear-gradient(135deg,#f08c00,#c26200)',
  'linear-gradient(135deg,#0ca678,#087f5b)',
  'linear-gradient(135deg,#4263eb,#2b3fa0)',
];
const coverFor = (s) => COVERS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COVERS.length];

const TYPE_LABEL = { swap: '🔄 Almashish', sell: '💰 Sotish', rent: '📅 Ijara' };

const SEED = [
  { title: 'Atomic Habits', author: 'James Clear', genre: 'Biznes', city: 'Toshkent', type: 'swap', condition: 'Yaxshi', owner: 'Aziz', rating: 4.9 },
  { title: 'Deep Work', author: 'Cal Newport', genre: 'Biznes', city: 'Toshkent', type: 'sell', price: 89000, condition: 'Yangidek', owner: 'Malika', rating: 4.7 },
  { title: 'Sapiens', author: 'Yuval Noah Harari', genre: 'Tarix', city: 'Samarqand', type: 'sell', price: 120000, condition: 'Yaxshi', owner: 'Bekzod', rating: 4.8 },
  { title: 'Zero to One', author: 'Peter Thiel', genre: 'Biznes', city: 'Toshkent', type: 'swap', condition: 'Yaxshi', owner: 'Dilnoza', rating: 4.6 },
  { title: 'The Lean Startup', author: 'Eric Ries', genre: 'Biznes', city: 'Buxoro', type: 'rent', price: 25000, condition: 'O\'rtacha', owner: 'Sardor', rating: 4.5 },
  { title: 'Clean Code', author: 'Robert C. Martin', genre: 'Dasturlash', city: 'Toshkent', type: 'sell', price: 150000, condition: 'Yangidek', owner: 'Jasur', rating: 5.0 },
  { title: 'The Pragmatic Programmer', author: 'Andrew Hunt', genre: 'Dasturlash', city: 'Namangan', type: 'swap', condition: 'Yaxshi', owner: 'Kamola', rating: 4.7 },
  { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', genre: 'Psixologiya', city: 'Toshkent', type: 'sell', price: 110000, condition: 'Yaxshi', owner: 'Nodir', rating: 4.8 },
  { title: 'The Power of Habit', author: 'Charles Duhigg', genre: 'Psixologiya', city: 'Andijon', type: 'rent', price: 20000, condition: 'Yaxshi', owner: 'Feruza', rating: 4.4 },
  { title: 'Dune', author: 'Frank Herbert', genre: 'Fantastika', city: 'Samarqand', type: 'swap', condition: 'O\'rtacha', owner: 'Otabek', rating: 4.9 },
  { title: '1984', author: 'George Orwell', genre: 'Fantastika', city: 'Toshkent', type: 'sell', price: 75000, condition: 'Yaxshi', owner: 'Gulnora', rating: 4.8 },
  { title: 'O\'tkan kunlar', author: 'Abdulla Qodiriy', genre: 'Badiiy', city: 'Toshkent', type: 'swap', condition: 'Yangidek', owner: 'Sherzod', rating: 5.0 },
  { title: 'Mehrobdan chayon', author: 'Abdulla Qodiriy', genre: 'Badiiy', city: 'Farg\'ona', type: 'rent', price: 15000, condition: 'Yaxshi', owner: 'Zarina', rating: 4.6 },
  { title: 'Rich Dad Poor Dad', author: 'Robert Kiyosaki', genre: 'Biznes', city: 'Toshkent', type: 'sell', price: 85000, condition: 'Yaxshi', owner: 'Ulugbek', rating: 4.5 },
  { title: 'Oliy matematika', author: 'N. Piskunov', genre: 'Darslik', city: 'Toshkent', type: 'rent', price: 30000, condition: 'O\'rtacha', owner: 'Diyor', rating: 4.3 },
  { title: 'Ikkinchi darajali tenglamalar', author: 'A. Azlarov', genre: 'Darslik', city: 'Namangan', type: 'swap', condition: 'Yaxshi', owner: 'Sevara', rating: 4.2 },
];

/* ---------- State ---------- */
let books = load('kitob_books', null) || SEED.map((b, i) => ({ id: i + 1, ...b, date: Date.now() - i * 86400000 }));
let wishlist = load('kitob_wishlist', []);
let swaps = load('kitob_swaps', 0);

function load(k, def) { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } }
function save() {
  localStorage.setItem('kitob_books', JSON.stringify(books));
  localStorage.setItem('kitob_wishlist', JSON.stringify(wishlist));
  localStorage.setItem('kitob_swaps', JSON.stringify(swaps));
}

/* ---------- Elements ---------- */
const $ = (s) => document.querySelector(s);
const grid = $('#bookGrid');
const searchInput = $('#searchInput');
const cityFilter = $('#cityFilter');
const genreFilter = $('#genreFilter');
let activeType = 'all';

/* ---------- Render books ---------- */
function fmtPrice(b) {
  if (b.type === 'swap') return '🔄 Almashishga';
  if (b.type === 'rent') return `${(+b.price || 0).toLocaleString('ru')} so'm / muddat`;
  return `${(+b.price || 0).toLocaleString('ru')} so'm`;
}

function render() {
  const q = searchInput.value.trim().toLowerCase();
  const city = cityFilter.value, genre = genreFilter.value;
  const list = books.filter(b =>
    (activeType === 'all' || b.type === activeType) &&
    (city === 'all' || b.city === city) &&
    (genre === 'all' || b.genre === genre) &&
    (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
  ).sort((a, b) => b.date - a.date);

  $('#resultCount').textContent = list.length;
  $('#emptyState').hidden = list.length > 0;

  grid.innerHTML = list.map(b => {
    const wished = wishlist.includes(b.id);
    return `<article class="book-card" data-id="${b.id}">
      <div class="book-cover" style="background:${coverFor(b.title)}">
        <button class="wish-heart ${wished ? 'on' : ''}" data-wish="${b.id}" title="Wishlist">${wished ? '❤' : '🤍'}</button>
        <span class="type-tag">${TYPE_LABEL[b.type]}</span>
        <span>${b.title}</span>
      </div>
      <div class="book-body">
        <h4>${b.title}</h4>
        <div class="book-author">${b.author}</div>
        <div class="book-meta">
          <span class="tag">${b.genre}</span>
          <span class="tag">📍 ${b.city}</span>
          <span class="tag">⭐ ${b.rating}</span>
        </div>
        <div class="book-price ${b.type === 'swap' ? 'swap' : ''}">${fmtPrice(b)}</div>
      </div>
    </article>`;
  }).join('');
  updateStats();
}

/* ---------- Populate filters ---------- */
function fillFilters() {
  const cities = [...new Set(books.map(b => b.city))].sort();
  const genres = [...new Set(books.map(b => b.genre))].sort();
  cityFilter.innerHTML = '<option value="all">Barcha shaharlar</option>' + cities.map(c => `<option>${c}</option>`).join('');
  genreFilter.innerHTML = '<option value="all">Barcha janrlar</option>' + genres.map(g => `<option>${g}</option>`).join('');
}

/* ---------- Stats ---------- */
function updateStats() {
  const n = books.length;
  const swap = books.filter(b => b.type === 'swap').length;
  const sell = books.filter(b => b.type === 'sell').length;
  const rent = books.filter(b => b.type === 'rent').length;
  $('#scBooks').textContent = n;
  $('#scSwap').textContent = swap;
  $('#scSell').textContent = sell;
  $('#scRent').textContent = rent;
  $('#hsBooks').textContent = n;
  $('#hsSwaps').textContent = swaps;
  $('#wishCount').textContent = wishlist.length;

  // genre bars
  const counts = {};
  books.forEach(b => counts[b.genre] = (counts[b.genre] || 0) + 1);
  const max = Math.max(...Object.values(counts), 1);
  $('#genreBars').innerHTML = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([g, c]) =>
    `<div class="gb-row"><span>${g}</span><div class="gb-track"><div class="gb-fill" style="width:${c / max * 100}%"></div></div><span>${c}</span></div>`
  ).join('');
}

/* ---------- Book detail ---------- */
function openDetail(id) {
  const b = books.find(x => x.id === id);
  if (!b) return;
  $('#detailContent').innerHTML = `
    <button class="modal-close" data-close>✕</button>
    <div class="detail-cover" style="background:${coverFor(b.title)}">${b.title}</div>
    <h3 style="margin-bottom:4px">${b.title}</h3>
    <div class="book-author" style="margin-bottom:10px">${b.author}</div>
    <div class="owner">
      <div class="avatar">${b.owner[0]}</div>
      <div><strong>${b.owner}</strong><br><span style="color:var(--muted);font-size:.85rem">⭐ ${b.rating} · Ishonchli kitobxon</span></div>
    </div>
    <div class="detail-row"><span>Turi</span><span>${TYPE_LABEL[b.type]}</span></div>
    <div class="detail-row"><span>Janr</span><span>${b.genre}</span></div>
    <div class="detail-row"><span>Shahar</span><span>📍 ${b.city}</span></div>
    <div class="detail-row"><span>Holati</span><span>${b.condition}</span></div>
    <div class="detail-row"><span>Narx</span><span><strong>${fmtPrice(b)}</strong></span></div>
    <div class="detail-actions">
      <button class="btn btn-primary btn-lg" style="flex:1" data-action="${b.type}" data-id="${b.id}">
        ${b.type === 'swap' ? '🔄 Almashuv so\'rovi' : b.type === 'rent' ? '📅 Ijaraga olish' : '💰 Sotib olish'}
      </button>
      <button class="btn btn-ghost btn-lg" data-action="chat">💬 Chat</button>
    </div>`;
  show('#detailModal');
}

function handleDeal(type, id) {
  const b = books.find(x => x.id === id);
  swaps++;
  save();
  const msg = type === 'swap' ? `"${b.title}" uchun almashuv so'rovi ${b.owner}ga yuborildi! 💬 Chat ochildi.`
    : type === 'rent' ? `"${b.title}" ijaraga olindi! ${b.owner} bilan chat ochildi.`
      : `"${b.title}" xarid qilindi! ${b.owner} bilan aloqaga chiqing.`;
  hide('#detailModal');
  toast(msg);
  updateStats();
}

/* ---------- Wishlist ---------- */
function toggleWish(id) {
  const i = wishlist.indexOf(id);
  if (i >= 0) { wishlist.splice(i, 1); toast('Wishlist\'dan olib tashlandi'); }
  else { wishlist.push(id); toast('❤ Wishlist\'ga qo\'shildi'); }
  save(); render();
}
function openWishlist() {
  const items = wishlist.map(id => books.find(b => b.id === id)).filter(Boolean);
  $('#wishContent').innerHTML = items.length ? items.map(b =>
    `<div class="wish-item">
      <div class="mini" style="background:${coverFor(b.title)}"></div>
      <div><strong>${b.title}</strong><br><span style="color:var(--muted);font-size:.85rem">${b.author} · ${fmtPrice(b)}</span></div>
      <button class="wish-remove" data-wish="${b.id}">🗑</button>
    </div>`).join('')
    : '<p style="color:var(--muted)">Wishlist bo\'sh. Kitoblarni 🤍 tugmasi orqali qo\'shing.</p>';
  show('#wishModal');
}

/* ---------- AI recommend ---------- */
const AI_MAP = {
  biznes: ['Atomic Habits', 'Zero to One', 'The Lean Startup', 'Rich Dad Poor Dad'],
  stress: ['The Power of Habit', 'Deep Work', 'Thinking, Fast and Slow'],
  motivatsiya: ['Atomic Habits', 'The Power of Habit', 'Rich Dad Poor Dad'],
  dasturlash: ['Clean Code', 'The Pragmatic Programmer'],
  tarix: ['Sapiens'],
  psixologiya: ['Thinking, Fast and Slow', 'The Power of Habit'],
  fantastika: ['Dune', '1984'],
};
function aiRecommend(query) {
  const q = query.toLowerCase();
  let key = Object.keys(AI_MAP).find(k => q.includes(k));
  let titles = key ? AI_MAP[key] : null;
  const res = $('#aiResult');
  res.innerHTML = '<div class="ai-typing">🤖 O\'ylayapman...</div>';
  setTimeout(() => {
    if (!titles) {
      // fuzzy: match by genre words
      titles = books.slice(0, 3).map(b => b.title);
    }
    const recs = titles.map(t => books.find(b => b.title === t)).filter(Boolean).slice(0, 4);
    res.innerHTML = `<p style="margin-bottom:6px">Sizga mos tavsiyalar:</p>` + recs.map(b =>
      `<div class="ai-rec" data-id="${b.id}" style="cursor:pointer">
        <div class="mini" style="background:${coverFor(b.title)}"></div>
        <div><strong>${b.title}</strong><br><span style="color:var(--muted);font-size:.85rem">${b.author} · ${b.genre} · ${fmtPrice(b)}</span></div>
      </div>`).join('');
  }, 600);
}

/* ---------- Modals ---------- */
function show(sel) { $(sel).hidden = false; document.body.style.overflow = 'hidden'; }
function hide(sel) { $(sel).hidden = true; document.body.style.overflow = ''; }
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(t._timer); t._timer = setTimeout(() => t.hidden = true, 3200);
}

/* ---------- Add book form ---------- */
const typeSelect = $('#typeSelect');
typeSelect.addEventListener('change', () => {
  $('#priceField').hidden = typeSelect.value === 'swap';
});
$('#addForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const b = {
    id: Date.now(),
    title: f.get('title'), author: f.get('author'), genre: f.get('genre'),
    city: f.get('city'), type: f.get('type'), condition: f.get('condition'),
    price: f.get('type') === 'swap' ? undefined : +f.get('price') || 0,
    owner: 'Siz', rating: 5.0, date: Date.now(),
  };
  books.unshift(b);
  save(); fillFilters(); render();
  e.target.reset(); $('#priceField').hidden = true;
  hide('#addModal');
  toast('✅ Kitob joylashtirildi!');
  document.querySelector('#browse').scrollIntoView({ behavior: 'smooth' });
});

/* ---------- Event wiring ---------- */
searchInput.addEventListener('input', render);
cityFilter.addEventListener('change', render);
genreFilter.addEventListener('change', render);

$('#typeFilters').addEventListener('click', (e) => {
  const btn = e.target.closest('.chip'); if (!btn) return;
  $('#typeFilters .chip.active')?.classList.remove('active');
  btn.classList.add('active'); activeType = btn.dataset.type; render();
});

grid.addEventListener('click', (e) => {
  const wish = e.target.closest('[data-wish]');
  if (wish) { e.stopPropagation(); toggleWish(+wish.dataset.wish); return; }
  const card = e.target.closest('.book-card');
  if (card) openDetail(+card.dataset.id);
});

document.body.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]') || e.target.classList.contains('modal-overlay')) {
    document.querySelectorAll('.modal-overlay').forEach(m => m.hidden = true);
    document.body.style.overflow = '';
  }
  const deal = e.target.closest('[data-action]');
  if (deal && ['swap', 'sell', 'rent'].includes(deal.dataset.action)) handleDeal(deal.dataset.action, +deal.dataset.id);
  if (deal && deal.dataset.action === 'chat') toast('💬 Chat ochildi (demo)');
  const wishBtn = e.target.closest('#wishContent [data-wish]');
  if (wishBtn) { toggleWish(+wishBtn.dataset.wish); openWishlist(); }
  const aiRec = e.target.closest('.ai-rec[data-id]');
  if (aiRec) { hide('#aiResult'); openDetail(+aiRec.dataset.id); }
});

// Add-book triggers
['#addBookBtn', '#heroAddBtn', '#ctaAddBtn'].forEach(s => $(s)?.addEventListener('click', () => show('#addModal')));
$('#wishlistBtn').addEventListener('click', openWishlist);

// AI
$('#aiBtn').addEventListener('click', () => aiRecommend($('#aiInput').value || 'biznes'));
$('#aiInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') aiRecommend($('#aiInput').value); });
document.querySelectorAll('.ai-chips .chip').forEach(c =>
  c.addEventListener('click', () => { $('#aiInput').value = c.textContent; aiRecommend(c.dataset.q); }));

// Nav toggle (mobile)
$('#navToggle').addEventListener('click', () => $('#mainNav').classList.toggle('open'));
$('#mainNav').addEventListener('click', () => $('#mainNav').classList.remove('open'));

// Esc closes modals
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { document.querySelectorAll('.modal-overlay').forEach(m => m.hidden = true); document.body.style.overflow = ''; }
});

/* ---------- Init ---------- */
fillFilters();
render();
