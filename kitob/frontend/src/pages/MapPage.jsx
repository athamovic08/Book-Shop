import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Page from '../components/Page';
import MiniMap from '../components/MiniMap';
import { Loader } from '../components/misc';
import { priceLabel, TYPE_META } from '../lib/helpers';
import api from '../lib/api';

export default function MapPage() {
  const [books, setBooks] = useState(null);

  useEffect(() => {
    api.get('/books?limit=100').then((r) => setBooks(r.data.books)).catch(() => setBooks([]));
  }, []);

  if (!books) return <Loader />;

  const markers = books.map((b) => ({ lat: b.lat, lng: b.lng, label: b.title }));
  const center = markers[0] || { lat: 41.311, lng: 69.24 };

  return (
    <Page>
      <div className="container-x py-8">
        <h1 className="section-title">Kitoblar xaritasi</h1>
        <p className="text-navy-400 mt-1 mb-6">Yaqin atrofdagi kitoblarni ko'ring. Aniq manzil maxfiy — faqat taxminiy hudud.</p>

        <div className="grid lg:grid-cols-[1fr_340px] gap-6">
          <div className="glass rounded-3xl p-3">
            <MiniMap lat={center.lat} lng={center.lng} zoom={7} height="h-[70vh]" markers={markers} approximate={false} />
          </div>

          <div className="glass rounded-3xl p-4 h-[70vh] overflow-y-auto">
            <p className="font-bold mb-3">{books.length} ta kitob xaritada</p>
            <div className="space-y-2">
              {books.map((b) => {
                const t = TYPE_META[b.listingType];
                return (
                  <Link key={b._id} to={`/book/${b._id}`} className="flex items-center gap-3 p-2 rounded-xl hover:bg-navy-100 dark:hover:bg-white/5">
                    <span className="text-xl">{t.icon}</span>
                    <div className="flex-1 min-w-0"><p className="font-semibold text-sm truncate">{b.title}</p><p className="text-xs text-navy-400">📍 {b.city} · {priceLabel(b)}</p></div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Page>
  );
}
