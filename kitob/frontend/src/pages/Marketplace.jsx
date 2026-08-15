import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import Page from '../components/Page';
import BookCard from '../components/BookCard';
import { Loader, EmptyState } from '../components/misc';
import api from '../lib/api';
import { CATEGORIES, CITIES, LANGUAGES, CONDITIONS, TYPE_META } from '../lib/helpers';

const TYPES = [['all', 'Hammasi'], ['exchange', '🔄 Almashish'], ['sell', '💰 Sotish'], ['rent', '📅 Ijara']];

export default function Marketplace() {
  const [params, setParams] = useSearchParams();
  const [books, setBooks] = useState(null);
  const [total, setTotal] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const filters = {
    q: params.get('q') || '',
    category: params.get('category') || 'all',
    city: params.get('city') || 'all',
    language: params.get('language') || 'all',
    condition: params.get('condition') || 'all',
    type: params.get('type') || 'all',
    sort: params.get('sort') || 'newest',
  };

  const update = (patch) => {
    const next = { ...filters, ...patch };
    const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v && v !== 'all' && !(v === 'newest')));
    setParams(clean, { replace: true });
  };

  const fetchBooks = useCallback(() => {
    setBooks(null);
    api.get('/books', { params: { ...filters, limit: 48 } }).then((r) => {
      setBooks(r.data.books); setTotal(r.data.total);
    }).catch(() => setBooks([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const activeFilterCount = ['category', 'city', 'language', 'condition'].filter((k) => filters[k] !== 'all').length;

  return (
    <Page>
      <div className="container-x py-8">
        <div className="mb-6">
          <h1 className="section-title">Kitoblar bozori</h1>
          <p className="text-navy-400 mt-1">Qidiring, filtrlang va egasi bilan bog'laning.</p>
        </div>

        {/* Search + type chips */}
        <div className="glass rounded-2xl p-4 mb-6 space-y-4">
          <div className="flex gap-3">
            <input className="input" placeholder="🔍 Kitob nomi yoki muallif..." defaultValue={filters.q}
              onChange={(e) => update({ q: e.target.value })} />
            <select className="input !w-auto" value={filters.sort} onChange={(e) => update({ sort: e.target.value })}>
              <option value="newest">Yangi</option>
              <option value="popular">Ommabop</option>
              <option value="priceLow">Arzon</option>
              <option value="priceHigh">Qimmat</option>
            </select>
            <button onClick={() => setShowFilters((s) => !s)} className="btn-ghost whitespace-nowrap">
              ⚙️ Filtr {activeFilterCount > 0 && <span className="badge-pill bg-gold-500 text-navy-950">{activeFilterCount}</span>}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {TYPES.map(([v, l]) => (
              <button key={v} onClick={() => update({ type: v })} className={`chip ${filters.type === v ? 'chip-active' : ''}`}>{l}</button>
            ))}
          </div>

          {showFilters && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-white/10">
              <Select label="Kategoriya" value={filters.category} opts={CATEGORIES} onChange={(v) => update({ category: v })} />
              <Select label="Shahar" value={filters.city} opts={CITIES} onChange={(v) => update({ city: v })} />
              <Select label="Til" value={filters.language} opts={LANGUAGES} onChange={(v) => update({ language: v })} />
              <Select label="Holati" value={filters.condition} opts={CONDITIONS} onChange={(v) => update({ condition: v })} />
            </div>
          )}
        </div>

        <p className="text-sm text-navy-400 mb-4"><b className="text-gold-600">{total}</b> ta kitob topildi</p>

        {!books ? <Loader /> : books.length === 0 ? (
          <EmptyState title="Hech narsa topilmadi" sub="Filtrlarni o'zgartirib ko'ring." />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {books.map((b, i) => <BookCard key={b._id} book={b} index={i} />)}
          </div>
        )}
      </div>
    </Page>
  );
}

function Select({ label, value, opts, onChange }) {
  return (
    <div>
      <label className="label">{label}</label>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="all">Barchasi</option>
        {opts.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}
