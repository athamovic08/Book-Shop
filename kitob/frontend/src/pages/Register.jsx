import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Page from '../components/Page';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CITIES } from '../lib/helpers';

export default function Register() {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', city: 'Toshkent', avatar: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const onAvatar = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, avatar: reader.result }));
    reader.readAsDataURL(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast('Parol kamida 6 belgi bo\'lsin', 'error');
    setBusy(true);
    try {
      const u = await register(form);
      toast(`Xush kelibsiz, ${u.name}! 🎉`);
      navigate(`/profile/${u._id}`);
    } catch (err) {
      toast(err.response?.data?.message || 'Ro\'yxatdan o\'tishda xatolik', 'error');
    } finally { setBusy(false); }
  };

  return (
    <Page>
      <div className="container-x py-12 flex justify-center">
        <form onSubmit={submit} className="w-full max-w-xl glass rounded-3xl p-8">
          <h1 className="font-display text-2xl font-extrabold">Ro'yxatdan o'tish</h1>
          <p className="text-navy-400 text-sm mt-1 mb-6">Bepul hisob yarating va kitob almashuvni boshlang.</p>

          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-2xl bg-navy-100 dark:bg-white/5 grid place-items-center overflow-hidden text-2xl">
              {form.avatar ? <img src={form.avatar} className="w-full h-full object-cover" /> : '🧑'}
            </div>
            <label className="btn-ghost text-sm cursor-pointer">
              Rasm yuklash
              <input type="file" accept="image/*" className="hidden" onChange={onAvatar} />
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">To'liq ism</label><input className="input" required value={form.name} onChange={set('name')} placeholder="Ism Familiya" /></div>
            <div><label className="label">Telefon</label><input className="input" value={form.phone} onChange={set('phone')} placeholder="+998 90 123 45 67" /></div>
            <div><label className="label">Email</label><input className="input" type="email" required value={form.email} onChange={set('email')} placeholder="siz@email.uz" /></div>
            <div><label className="label">Shahar</label>
              <select className="input" value={form.city} onChange={set('city')}>
                {CITIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2"><label className="label">Parol</label><input className="input" type="password" required value={form.password} onChange={set('password')} placeholder="Kamida 6 belgi" /></div>
          </div>

          <button disabled={busy} className="btn-primary w-full py-3 mt-6">{busy ? 'Yaratilmoqda...' : 'Ro\'yxatdan o\'tish'}</button>
          <div className="grid grid-cols-2 gap-3 mt-4">
            <button type="button" className="btn-outline text-sm">🇬 Google bilan</button>
            <button type="button" className="btn-outline text-sm">🍏 Apple bilan</button>
          </div>
          <p className="text-sm text-center mt-5 text-navy-400">
            Hisobingiz bormi? <Link to="/login" className="text-gold-600 font-semibold">Kirish</Link>
          </p>
        </form>
      </div>
    </Page>
  );
}
