import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import Page from '../components/Page';
import BookCard from '../components/BookCard';
import { Loader } from '../components/misc';
import api from '../lib/api';
import { CATEGORIES } from '../lib/helpers';

const FLOAT_BOOKS = [
  { t: 'Atomic Habits', c: ['#F59E0B', '#b45309'], cls: 'top-0 left-6 rotate-[-8deg] animate-float' },
  { t: 'Deep Work', c: ['#3a5386', '#152340'], cls: 'top-16 right-4 rotate-[6deg] animate-float-slow' },
  { t: 'Sapiens', c: ['#7048e8', '#4c2fb0'], cls: 'bottom-6 left-24 rotate-[4deg] animate-float' },
  { t: 'Zero to One', c: ['#0ca678', '#087f5b'], cls: 'bottom-0 right-20 rotate-[-5deg] animate-float-slow' },
];

const STEPS = [
  { icon: '📷', title: 'Kitobingizni joylang', text: 'ISBN skaner yoki qo\'lda — bir daqiqada e\'lon tayyor.' },
  { icon: '🔍', title: 'Mos kitobni toping', text: 'Qidiruv, filtr va xarita orqali yaqin atrofdan izlang.' },
  { icon: '🤝', title: 'Kelishing', text: 'Almashuv so\'rovi yuboring, chatda gaplashing.' },
  { icon: '⭐', title: 'Baho bering', text: 'Bitimdan so\'ng reyting va sharh — ishonch oshadi.' },
];

const TESTIMONIALS = [
  { name: 'Aziz K.', city: 'Toshkent', text: 'Universitet darsliklarimni almashtirdim — juda tejamkor!', av: '🧑🏻' },
  { name: 'Malika Y.', city: 'Samarqand', text: 'Wishlist orqali qidirgan kitobimni bir kunda topdim.', av: '👩🏻' },
  { name: 'Bekzod T.', city: 'Buxoro', text: 'Ijara funksiyasi talabalar uchun ajoyib yechim.', av: '🧑🏽' },
];

export default function Landing() {
  const [popular, setPopular] = useState(null);
  const [stats, setStats] = useState({ books: 0, users: 0 });

  useEffect(() => {
    api.get('/books?sort=popular&limit=8').then((r) => {
      setPopular(r.data.books);
      setStats((s) => ({ ...s, books: r.data.total }));
    }).catch(() => setPopular([]));
  }, []);

  return (
    <Page>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-[-10%] right-[-5%] w-[46rem] h-[46rem] rounded-full bg-gold-500/20 blur-3xl" />
          <div className="absolute bottom-[-20%] left-[-10%] w-[40rem] h-[40rem] rounded-full bg-navy-500/20 blur-3xl" />
        </div>
        <div className="container-x grid lg:grid-cols-2 gap-12 items-center pt-16 pb-20">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <span className="badge-pill glass-soft rounded-full px-4 py-1.5 text-sm font-semibold text-gold-600">
              🇺🇿 O'zbekiston uchun kitob ekotizimi
            </span>
            <h1 className="mt-6 font-display text-4xl md:text-6xl font-extrabold leading-[1.05] tracking-tight">
              Kitob — kitoblar <span className="text-gold-500">yangi hayot</span> boshlaydigan platforma
            </h1>
            <p className="mt-6 text-lg text-navy-500 dark:text-navy-300 max-w-xl">
              Kitoblaringizni almashtiring, soting, ijaraga bering va yangi kitobxonlar bilan tanishing.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/add-book" className="btn-primary text-base px-6 py-3">📚 Kitob qo'shish</Link>
              <Link to="/marketplace" className="btn-dark text-base px-6 py-3">🔍 Kitob qidirish</Link>
            </div>
            <div className="mt-10 flex gap-8">
              {[[stats.books || '16', 'kitob'], ['1 200+', 'kitobxon'], ['4.8★', 'reyting'], ['12', 'shahar']].map(([n, l]) => (
                <div key={l}>
                  <div className="font-display text-2xl md:text-3xl font-extrabold">{n}</div>
                  <div className="text-sm text-navy-400">{l}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Floating 3D books */}
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.2 }}
            className="relative h-[26rem] hidden lg:block" style={{ perspective: '1000px' }}>
            <div className="absolute inset-0 glass rounded-[2rem] rotate-3" />
            {FLOAT_BOOKS.map((b, i) => (
              <div key={i}
                className={`absolute w-40 h-56 rounded-xl shadow-glass flex items-end p-4 text-white font-display font-extrabold ${b.cls}`}
                style={{ background: `linear-gradient(135deg, ${b.c[0]}, ${b.c[1]})` }}>
                {b.t}
              </div>
            ))}
            <div className="absolute bottom-6 right-6 glass rounded-2xl px-4 py-3 text-sm font-bold animate-float">
              🔄 Almashuv oson!
            </div>
          </motion.div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container-x py-16">
        <div className="text-center mb-12">
          <h2 className="section-title">Qanday ishlaydi?</h2>
          <p className="text-navy-400 mt-2">To'rt oddiy qadam bilan kitobingiz yangi kitobxon topadi.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.08 }} className="glass rounded-2xl p-6 card-hover relative">
              <div className="text-3xl mb-3">{s.icon}</div>
              <div className="absolute top-6 right-6 font-display text-4xl font-extrabold text-navy-100 dark:text-white/5">{i + 1}</div>
              <h3 className="font-bold text-lg mb-1">{s.title}</h3>
              <p className="text-sm text-navy-400">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* POPULAR BOOKS */}
      <section className="container-x py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="section-title">Ommabop kitoblar</h2>
            <p className="text-navy-400 mt-2">Hozir eng ko'p ko'rilayotgan e'lonlar.</p>
          </div>
          <Link to="/marketplace" className="btn-outline text-sm hidden sm:inline-flex">Barchasi →</Link>
        </div>
        {!popular ? <Loader /> : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {popular.slice(0, 8).map((b, i) => <BookCard key={b._id} book={b} index={i} />)}
          </div>
        )}
      </section>

      {/* CATEGORIES */}
      <section className="container-x py-16">
        <h2 className="section-title text-center mb-10">Kategoriyalar</h2>
        <div className="flex flex-wrap justify-center gap-3">
          {CATEGORIES.map((c, i) => (
            <motion.div key={c} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.03 }}>
              <Link to={`/marketplace?category=${encodeURIComponent(c)}`} className="glass rounded-2xl px-6 py-4 font-bold card-hover inline-block">
                {['💼', '🧠', '💻', '🚀', '📜', '📖', '🔬', '🎓', '📚'][i]} {c}
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="container-x py-16">
        <h2 className="section-title text-center mb-10">Kitobxonlar fikri</h2>
        <div className="grid md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-6">
              <div className="text-gold-500 text-lg mb-2">★★★★★</div>
              <p className="text-navy-600 dark:text-navy-200">"{t.text}"</p>
              <div className="mt-4 flex items-center gap-3">
                <span className="text-3xl">{t.av}</span>
                <div><p className="font-bold">{t.name}</p><p className="text-xs text-navy-400">{t.city}</p></div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-x py-12">
        <div className="relative overflow-hidden rounded-[2rem] bg-navy-900 text-white p-10 md:p-16 text-center">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gold-500/20 blur-3xl rounded-full" />
          <h2 className="section-title relative">Kitobingizni bugun aylantiring</h2>
          <p className="text-navy-300 mt-3 relative">Ro'yxatdan o'ting va birinchi kitobingizni joylashtiring — bepul.</p>
          <div className="mt-8 flex justify-center gap-3 relative">
            <Link to="/register" className="btn-primary text-base px-7 py-3">Boshlash</Link>
            <Link to="/ai" className="btn-ghost text-base px-7 py-3 !text-white">🤖 AI yordamchi</Link>
          </div>
        </div>
      </section>
    </Page>
  );
}
