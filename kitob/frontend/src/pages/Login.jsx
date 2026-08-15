import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Page from '../components/Page';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const loc = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(form.email, form.password);
      toast(`Xush kelibsiz, ${u.name}!`);
      navigate(loc.state?.from || `/profile/${u._id}`);
    } catch (err) {
      toast(err.response?.data?.message || 'Kirishda xatolik', 'error');
    } finally { setBusy(false); }
  };

  const demo = (email) => setForm({ email, password: email.includes('admin') ? 'admin123' : 'test123' });

  return (
    <Page>
      <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2">
        <div className="hidden lg:flex flex-col justify-center bg-navy-900 text-white p-16 relative overflow-hidden">
          <div className="absolute top-10 right-10 w-72 h-72 bg-gold-500/20 blur-3xl rounded-full" />
          <div className="relative">
            <div className="flex items-center gap-2 font-display font-extrabold text-2xl mb-8">
              <span className="w-10 h-10 rounded-xl bg-gold-500 grid place-items-center text-navy-950">📚</span> Kitob
            </div>
            <h2 className="font-display text-4xl font-extrabold leading-tight">Kitoblar dunyosiga <span className="text-gold-500">qayta</span> qadam qo'ying.</h2>
            <p className="mt-4 text-navy-300 max-w-md">Almashuvlar, kitob klublari va yaqin atrofdagi kitobxonlar — barchasi bir joyda.</p>
          </div>
        </div>

        <div className="flex items-center justify-center p-6">
          <form onSubmit={submit} className="w-full max-w-md glass rounded-3xl p-8">
            <h1 className="font-display text-2xl font-extrabold">Kirish</h1>
            <p className="text-navy-400 text-sm mt-1 mb-6">Hisobingizga kiring va davom eting.</p>

            <label className="label">Email</label>
            <input className="input mb-4" type="email" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="siz@email.uz" />

            <label className="label">Parol</label>
            <input className="input mb-6" type="password" required value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />

            <button disabled={busy} className="btn-primary w-full py-3">{busy ? 'Kirilmoqda...' : 'Kirish'}</button>

            <div className="flex items-center gap-3 my-5 text-xs text-navy-400">
              <div className="h-px flex-1 bg-navy-200 dark:bg-white/10" /> yoki <div className="h-px flex-1 bg-navy-200 dark:bg-white/10" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="btn-outline text-sm">🇬 Google</button>
              <button type="button" className="btn-outline text-sm">🍏 Apple</button>
            </div>

            <div className="mt-5 rounded-xl bg-gold-500/10 p-3 text-xs">
              <p className="font-semibold mb-1">Demo hisoblar (bosing):</p>
              <button type="button" onClick={() => demo('aziz@kitob.uz')} className="underline mr-3">aziz@kitob.uz</button>
              <button type="button" onClick={() => demo('admin@kitob.uz')} className="underline">admin@kitob.uz</button>
            </div>

            <p className="text-sm text-center mt-5 text-navy-400">
              Hisobingiz yo'qmi? <Link to="/register" className="text-gold-600 font-semibold">Ro'yxatdan o'ting</Link>
            </p>
          </form>
        </div>
      </div>
    </Page>
  );
}
