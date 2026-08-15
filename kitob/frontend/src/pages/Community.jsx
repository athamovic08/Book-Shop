import { useState } from 'react';
import { motion } from 'framer-motion';
import Page from '../components/Page';
import { useToast } from '../context/ToastContext';

const CLUBS = [
  { name: 'Biznes kitoblari klubi', icon: '💼', members: 1240, color: '#F59E0B', desc: 'Startap, moliya va liderlik kitoblari muhokamasi.' },
  { name: 'Dasturchilar kutubxonasi', icon: '💻', members: 980, color: '#0ca678', desc: 'IT, kod va texnologiya bo\'yicha kitoblar.' },
  { name: 'Psixologiya', icon: '🧠', members: 1560, color: '#e64980', desc: 'O\'z-o\'zini rivojlantirish va inson ruhiyati.' },
  { name: 'Fantastika olami', icon: '🚀', members: 720, color: '#7048e8', desc: 'Ilmiy-fantastika va sarguzasht.' },
  { name: 'Ingliz tili', icon: '🇬🇧', members: 2100, color: '#1c7ed6', desc: 'Original tilda o\'qish va til o\'rganish.' },
  { name: 'Manga & Comics', icon: '🎌', members: 640, color: '#f76707', desc: 'Manga, komiks va grafik romanlar.' },
];

const CHALLENGES = [
  { title: '30 kunlik kitob challenge', goal: '30 kunda 3 ta kitob', joined: 342, progress: 60 },
  { title: 'Yillik 50 kitob', goal: 'Bir yilda 50 ta kitob', joined: 189, progress: 24 },
  { title: 'Klassika oyi', goal: 'Oyiga 2 ta klassik asar', joined: 271, progress: 45 },
];

const DISCUSSIONS = [
  { user: 'Aziz K.', q: 'Biznesni endi boshlayotganlar uchun qaysi kitobni tavsiya qilasiz?', replies: 24 },
  { user: 'Malika Y.', q: 'Eng yaxshi motivatsion kitob qaysi deb hisoblaysiz?', replies: 41 },
  { user: 'Bekzod T.', q: '"Atomic Habits" haqiqatan ham ishlaydimi?', replies: 18 },
];

export default function Community() {
  const { toast } = useToast();
  const [joined, setJoined] = useState({});

  return (
    <Page>
      <div className="container-x py-8">
        <div className="rounded-[2rem] bg-navy-900 text-white p-10 mb-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-gold-500/20 blur-3xl rounded-full" />
          <h1 className="font-display text-3xl md:text-4xl font-extrabold relative">Kitobxonlar hamjamiyati</h1>
          <p className="text-navy-300 mt-2 relative max-w-lg">Klublarga qo'shiling, challenge'larda qatnashing va boshqa kitobxonlar bilan fikr almashing.</p>
        </div>

        {/* Clubs */}
        <h2 className="section-title mb-5">📚 Kitob klublari</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-14">
          {CLUBS.map((c, i) => (
            <motion.div key={c.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl p-6 card-hover border-l-4" style={{ borderLeftColor: c.color }}>
              <div className="text-3xl mb-2">{c.icon}</div>
              <h3 className="font-bold text-lg">{c.name}</h3>
              <p className="text-sm text-navy-400 mt-1">{c.desc}</p>
              <div className="flex items-center justify-between mt-4">
                <span className="text-sm text-navy-400">👥 {c.members.toLocaleString()} a'zo</span>
                <button onClick={() => { setJoined((j) => ({ ...j, [c.name]: !j[c.name] })); toast(joined[c.name] ? 'Klubdan chiqdingiz' : `"${c.name}"ga qo'shildingiz! 🎉`); }}
                  className={joined[c.name] ? 'btn-ghost text-sm !py-1.5' : 'btn-primary text-sm !py-1.5'}>
                  {joined[c.name] ? '✓ A\'zo' : 'Qo\'shilish'}
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Challenges */}
        <h2 className="section-title mb-5">🏆 Reading Challenge</h2>
        <div className="grid sm:grid-cols-3 gap-5 mb-14">
          {CHALLENGES.map((ch, i) => (
            <motion.div key={ch.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl p-6">
              <h3 className="font-bold">{ch.title}</h3>
              <p className="text-sm text-navy-400 mt-1">{ch.goal}</p>
              <div className="mt-4 h-2.5 rounded-full bg-navy-200 dark:bg-white/10 overflow-hidden">
                <motion.div initial={{ width: 0 }} whileInView={{ width: `${ch.progress}%` }} viewport={{ once: true }} transition={{ duration: 1 }}
                  className="h-full bg-gradient-to-r from-gold-500 to-gold-400 rounded-full" />
              </div>
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-navy-400">{ch.joined} ishtirokchi</span>
                <button onClick={() => toast('Challenge\'ga qo\'shildingiz! 💪')} className="btn-outline text-xs !py-1">Qatnashish</button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Badges */}
        <h2 className="section-title mb-5">🎖 Badge tizimi</h2>
        <div className="flex flex-wrap gap-3 mb-14">
          {[['🥉', 'Bronze Reader'], ['🥈', 'Silver Reader'], ['🥇', 'Gold Reader'], ['💎', 'Platinum Reader'], ['👑', 'Book Master']].map(([e, t]) => (
            <div key={t} className="glass rounded-2xl px-5 py-3 font-bold flex items-center gap-2">{e} {t}</div>
          ))}
        </div>

        {/* Forum */}
        <h2 className="section-title mb-5">💬 Muhokamalar</h2>
        <div className="space-y-3">
          {DISCUSSIONS.map((d, i) => (
            <div key={i} className="glass rounded-2xl p-5 flex items-start gap-4 card-hover">
              <span className="w-10 h-10 rounded-full bg-navy-900 dark:bg-white text-white dark:text-navy-900 grid place-items-center font-bold shrink-0">{d.user[0]}</span>
              <div className="flex-1">
                <p className="font-semibold">{d.q}</p>
                <p className="text-xs text-navy-400 mt-1">{d.user} · 💬 {d.replies} javob</p>
              </div>
              <button onClick={() => toast('Muhokama ochildi (demo)')} className="btn-ghost text-sm !py-1.5">Javob berish</button>
            </div>
          ))}
        </div>
      </div>
    </Page>
  );
}
