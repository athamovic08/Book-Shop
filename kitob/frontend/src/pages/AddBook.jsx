import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Page from '../components/Page';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES, LANGUAGES, CONDITIONS, CITIES } from '../lib/helpers';
import api from '../lib/api';

const ISBN_DB = {
  '9781847941831': { title: 'Atomic Habits', author: 'James Clear', category: 'Biznes', language: 'Ingliz' },
  '9780062316097': { title: 'Sapiens', author: 'Yuval Noah Harari', category: 'Tarix', language: 'Ingliz' },
  '9780132350884': { title: 'Clean Code', author: 'Robert C. Martin', category: 'Dasturlash', language: 'Ingliz' },
};

export default function AddBook() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', author: '', category: 'Biznes', language: "O'zbek", condition: 'Yaxshi',
    description: '', listingType: 'exchange', price: '', rentPrice: '', exchangeAvailable: true,
    city: user?.city || 'Toshkent', image: '', isbn: '',
  });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const scanISBN = () => {
    const found = ISBN_DB[form.isbn.replace(/[- ]/g, '')];
    if (found) { setForm((f) => ({ ...f, ...found })); toast('📷 Kitob ma\'lumotlari topildi!'); }
    else toast('Bu ISBN bazada yo\'q — qo\'lda to\'ldiring (demo)', 'info');
  };

  const onImage = (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    const r = new FileReader(); r.onload = () => setForm((f) => ({ ...f, image: r.result })); r.readAsDataURL(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = { ...form, price: +form.price || 0, rentPrice: +form.rentPrice || 0 };
      const { data } = await api.post('/books', payload);
      toast('✅ Kitob joylashtirildi!');
      navigate(`/book/${data._id}`);
    } catch (err) {
      toast(err.response?.data?.message || 'Xatolik', 'error');
    } finally { setBusy(false); }
  };

  return (
    <Page>
      <div className="container-x py-8 max-w-3xl">
        <h1 className="section-title">Kitob qo'shish</h1>
        <p className="text-navy-400 mt-1 mb-6">E'loningizni to'ldiring — bir daqiqada tayyor bo'ladi.</p>

        {/* ISBN scanner */}
        <div className="glass rounded-2xl p-5 mb-6">
          <div className="flex items-center gap-2 mb-3"><span className="text-xl">📷</span><span className="font-bold">ISBN skaner</span>
            <span className="badge-pill bg-gold-500/15 text-gold-600 ml-auto">Avto-to'ldirish</span></div>
          <div className="flex gap-3">
            <input className="input" placeholder="ISBN (masalan 9781847941831)" value={form.isbn} onChange={set('isbn')} />
            <button type="button" onClick={scanISBN} className="btn-dark whitespace-nowrap">Aniqlash</button>
          </div>
          <p className="text-xs text-navy-400 mt-2">💡 Demo ISBN'lar: 9781847941831, 9780062316097, 9780132350884</p>
        </div>

        <form onSubmit={submit} className="glass rounded-2xl p-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">Kitob nomi *</label><input className="input" required value={form.title} onChange={set('title')} /></div>
            <div><label className="label">Muallif *</label><input className="input" required value={form.author} onChange={set('author')} /></div>
            <div><label className="label">Kategoriya</label><select className="input" value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label">Til</label><select className="input" value={form.language} onChange={set('language')}>{LANGUAGES.map((l) => <option key={l}>{l}</option>)}</select></div>
            <div><label className="label">Holati</label><select className="input" value={form.condition} onChange={set('condition')}>{CONDITIONS.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label">Shahar</label><select className="input" value={form.city} onChange={set('city')}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          </div>

          <div><label className="label">Tavsif</label><textarea className="input min-h-[90px]" value={form.description} onChange={set('description')} placeholder="Kitob haqida qisqacha..." /></div>

          <div>
            <label className="label">E'lon turi</label>
            <div className="flex flex-wrap gap-2">
              {[['exchange', '🔄 Almashish'], ['sell', '💰 Sotish'], ['rent', '📅 Ijara']].map(([v, l]) => (
                <button type="button" key={v} onClick={() => setForm({ ...form, listingType: v })}
                  className={`chip ${form.listingType === v ? 'chip-active' : ''}`}>{l}</button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {(form.listingType === 'sell' || form.listingType === 'rent') && (
              <div><label className="label">{form.listingType === 'rent' ? 'Sotish narxi (ixtiyoriy)' : 'Narx (so\'m)'}</label>
                <input className="input" type="number" value={form.price} onChange={set('price')} placeholder="95000" /></div>
            )}
            {form.listingType === 'rent' && (
              <div><label className="label">Ijara narxi (so'm / muddat)</label>
                <input className="input" type="number" value={form.rentPrice} onChange={set('rentPrice')} placeholder="20000" /></div>
            )}
          </div>

          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.exchangeAvailable} onChange={set('exchangeAvailable')} className="w-4 h-4 accent-gold-500" />
            Almashishga ham ruxsat berish
          </label>

          <div>
            <label className="label">Muqova rasmi</label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-28 rounded-xl bg-navy-100 dark:bg-white/5 grid place-items-center overflow-hidden text-2xl">
                {form.image ? <img src={form.image} className="w-full h-full object-cover" /> : '📖'}
              </div>
              <label className="btn-ghost cursor-pointer text-sm">Rasm yuklash<input type="file" accept="image/*" className="hidden" onChange={onImage} /></label>
            </div>
          </div>

          <button disabled={busy} className="btn-primary w-full py-3">{busy ? 'Joylashtirilmoqda...' : 'Kitobni joylashtirish'}</button>
        </form>
      </div>
    </Page>
  );
}
