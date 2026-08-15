import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-white/40 dark:border-white/5 bg-navy-900 text-navy-200">
      <div className="container-x py-14 grid gap-10 md:grid-cols-[1.5fr_2fr]">
        <div>
          <div className="flex items-center gap-2 font-display font-extrabold text-xl text-white">
            <span className="w-9 h-9 rounded-xl bg-gold-500 grid place-items-center text-navy-950">📚</span>
            Kitob
          </div>
          <p className="mt-4 text-sm text-navy-400 max-w-xs">
            Kitoblar yangi hayot boshlaydigan platforma. O'zbekistondagi kitobxonlarni birlashtiruvchi ekotizim.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-sm">
          <div>
            <h4 className="text-white font-bold mb-3">Platforma</h4>
            {[['Bozor', '/marketplace'], ['Xarita', '/map'], ['AI yordamchi', '/ai']].map(([t, to]) => (
              <Link key={to} to={to} className="block py-1 text-navy-400 hover:text-gold-500">{t}</Link>
            ))}
          </div>
          <div>
            <h4 className="text-white font-bold mb-3">Hamjamiyat</h4>
            {[['Klublar', '/community'], ['Challenge', '/community'], ['Forum', '/community']].map(([t, to], i) => (
              <Link key={i} to={to} className="block py-1 text-navy-400 hover:text-gold-500">{t}</Link>
            ))}
          </div>
          <div>
            <h4 className="text-white font-bold mb-3">Kompaniya</h4>
            {['Biz haqimizda', 'Aloqa', 'Maxfiylik'].map((t) => (
              <a key={t} href="#" className="block py-1 text-navy-400 hover:text-gold-500">{t}</a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/5 py-5 text-center text-xs text-navy-500">
        © 2026 Kitob. Startup MVP demo · MERN stack bilan qurilgan.
      </div>
    </footer>
  );
}
