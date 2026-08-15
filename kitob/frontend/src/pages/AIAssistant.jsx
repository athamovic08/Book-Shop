import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Page from '../components/Page';
import BookCover from '../components/BookCover';
import { priceLabel } from '../lib/helpers';
import api from '../lib/api';

const SUGGESTIONS = ['Menga biznes kitobi kerak', 'Stressni kamaytiruvchi kitob', 'Dasturlash bo\'yicha', 'Tarixiy kitoblar'];

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Salom! Men Kitob AI yordamchisiman 🤖 Qanday kitob izlayapsiz? Masalan: "menga biznes bo\'yicha kitob kerak".' },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef();

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const ask = async (q) => {
    const query = q || input;
    if (!query.trim() || busy) return;
    setInput(''); setBusy(true);
    setMessages((m) => [...m, { role: 'user', text: query }, { role: 'ai', typing: true }]);
    try {
      const { data } = await api.post('/ai/recommend', { query });
      setMessages((m) => [...m.filter((x) => !x.typing), { role: 'ai', text: data.reply, books: data.books }]);
    } catch {
      setMessages((m) => [...m.filter((x) => !x.typing), { role: 'ai', text: 'Kechirasiz, xatolik yuz berdi.' }]);
    } finally { setBusy(false); }
  };

  return (
    <Page>
      <div className="container-x py-8 max-w-3xl">
        <div className="text-center mb-6">
          <div className="inline-grid place-items-center w-16 h-16 rounded-2xl bg-gold-500 text-3xl mb-3">🤖</div>
          <h1 className="section-title">AI kitob yordamchisi</h1>
          <p className="text-navy-400 mt-1">Nima o'qishni bilmayapsizmi? Yozing — mos kitob topamiz.</p>
        </div>

        <div className="glass rounded-3xl p-4 flex flex-col h-[62vh]">
          <div className="flex-1 overflow-y-auto space-y-4 p-2">
            {messages.map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] ${m.role === 'user' ? 'bg-gold-500 text-navy-950 rounded-2xl rounded-br-sm px-4 py-2.5' : 'glass rounded-2xl rounded-bl-sm px-4 py-3'}`}>
                  {m.typing ? (
                    <span className="flex gap-1">{[0, 1, 2].map((d) => <span key={d} className="w-2 h-2 rounded-full bg-navy-400 animate-bounce" style={{ animationDelay: `${d * 0.15}s` }} />)}</span>
                  ) : (
                    <>
                      <p className="text-sm">{m.text}</p>
                      {m.books && (
                        <div className="grid sm:grid-cols-2 gap-3 mt-3">
                          {m.books.map((b) => (
                            <Link key={b._id} to={`/book/${b._id}`} className="flex gap-3 glass-soft rounded-xl p-2 hover:scale-[1.02] transition">
                              <div className="w-12 h-16 rounded-lg overflow-hidden shrink-0"><BookCover book={b} className="h-16 w-12" showTitle={false} /></div>
                              <div className="min-w-0"><p className="font-bold text-sm truncate">{b.title}</p><p className="text-xs text-navy-400 truncate">{b.author}</p><p className="text-xs text-gold-600 font-semibold">{priceLabel(b)}</p></div>
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </motion.div>
            ))}
            <div ref={endRef} />
          </div>

          <div className="pt-3">
            <div className="flex flex-wrap gap-2 mb-3">
              {SUGGESTIONS.map((s) => <button key={s} onClick={() => ask(s)} className="chip text-xs">{s}</button>)}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); ask(); }} className="flex gap-2">
              <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Qanday kitob izlayapsiz?" />
              <button disabled={busy} className="btn-primary !px-5">Yuborish</button>
            </form>
          </div>
        </div>
      </div>
    </Page>
  );
}
