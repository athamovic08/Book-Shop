import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Page from '../components/Page';
import { Avatar, EmptyState } from '../components/misc';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

export default function Chat() {
  const { userId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [convos, setConvos] = useState([]);
  const [messages, setMessages] = useState([]);
  const [active, setActive] = useState(null);
  const [text, setText] = useState('');
  const endRef = useRef();

  const loadConvos = () => api.get('/messages/conversations').then((r) => setConvos(r.data)).catch(() => {});
  useEffect(() => { loadConvos(); }, []);

  // resolve active user (from URL or first convo)
  useEffect(() => {
    if (userId) {
      const existing = convos.find((c) => String(c.user._id) === userId);
      if (existing) setActive(existing.user);
      else api.get(`/users/${userId}`).then((r) => setActive(r.data.user)).catch(() => {});
    }
  }, [userId, convos]);

  // poll messages for active convo
  useEffect(() => {
    if (!active) return;
    const load = () => api.get(`/messages/${active._id}`).then((r) => setMessages(r.data)).catch(() => {});
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [active]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim() || !active) return;
    const body = text; setText('');
    const { data } = await api.post('/messages', { receiver: active._id, text: body });
    setMessages((m) => [...m, data]);
    loadConvos();
  };

  const sendLocation = async () => {
    if (!active) return;
    const { data } = await api.post('/messages', { receiver: active._id, text: '', location: { lat: 41.311, lng: 69.24, label: 'Uchrashuv nuqtasi' } });
    setMessages((m) => [...m, data]);
  };

  return (
    <Page>
      <div className="container-x py-8">
        <div className="glass rounded-3xl overflow-hidden grid md:grid-cols-[300px_1fr] h-[70vh]">
          {/* Conversation list */}
          <div className={`border-r border-white/10 overflow-y-auto ${active ? 'hidden md:block' : ''}`}>
            <div className="p-4 font-bold border-b border-white/10">Xabarlar</div>
            {convos.length === 0 && <p className="p-4 text-sm text-navy-400">Hozircha suhbatlar yo'q.</p>}
            {convos.map((c) => (
              <button key={c.user._id} onClick={() => navigate(`/chat/${c.user._id}`)}
                className={`w-full flex items-center gap-3 p-3 hover:bg-navy-100 dark:hover:bg-white/5 text-left ${active?._id === c.user._id ? 'bg-gold-500/10' : ''}`}>
                <Avatar user={c.user} size="w-11 h-11" />
                <div className="min-w-0"><p className="font-semibold truncate">{c.user.name}</p><p className="text-xs text-navy-400 truncate">{c.lastMessage}</p></div>
              </button>
            ))}
          </div>

          {/* Message pane */}
          {!active ? (
            <div className="hidden md:grid place-items-center"><EmptyState icon="💬" title="Suhbatni tanlang" sub="Chapdan suhbat oching." /></div>
          ) : (
            <div className="flex flex-col">
              <div className="flex items-center gap-3 p-4 border-b border-white/10">
                <button onClick={() => navigate('/chat')} className="md:hidden">←</button>
                <Avatar user={active} size="w-10 h-10" />
                <div><p className="font-bold">{active.name}</p><p className="text-xs text-emerald-500">● onlayn</p></div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-navy-100/30 dark:bg-navy-950/30">
                {messages.map((m) => {
                  const mine = String(m.sender) === String(user._id);
                  return (
                    <div key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${mine ? 'bg-gold-500 text-navy-950 rounded-br-sm' : 'glass rounded-bl-sm'}`}>
                        {m.location ? <span>📍 {m.location.label}</span> : m.text}
                        <div className={`text-[10px] mt-0.5 ${mine ? 'text-navy-800/60' : 'text-navy-400'}`}>{new Date(m.createdAt).toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' })}</div>
                      </div>
                    </div>
                  );
                })}
                {messages.length === 0 && <p className="text-center text-sm text-navy-400 py-8">Suhbatni boshlang 👋</p>}
                <div ref={endRef} />
              </div>

              <form onSubmit={send} className="p-3 border-t border-white/10 flex items-center gap-2">
                <button type="button" onClick={sendLocation} className="btn-ghost !px-3" title="Joylashuv ulashish">📍</button>
                <button type="button" className="btn-ghost !px-3" title="Rasm">🖼</button>
                <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Xabar yozing..." />
                <button className="btn-primary !px-4">➤</button>
              </form>
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}
