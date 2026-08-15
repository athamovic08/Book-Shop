import { Link } from 'react-router-dom';
import Page from '../components/Page';

export default function NotFound() {
  return (
    <Page>
      <div className="container-x py-32 text-center">
        <div className="text-7xl mb-4">📚</div>
        <h1 className="font-display text-4xl font-extrabold">404 — Sahifa topilmadi</h1>
        <p className="text-navy-400 mt-2">Bu sahifa mavjud emas yoki ko'chirilgan.</p>
        <Link to="/" className="btn-primary mt-6 inline-flex">Bosh sahifaga qaytish</Link>
      </div>
    </Page>
  );
}
