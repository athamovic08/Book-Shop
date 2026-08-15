// Shared UI helpers

export const COVER_PAIRS = [
  ['#F59E0B', '#b45309'], ['#3a5386', '#152340'], ['#7048e8', '#4c2fb0'],
  ['#1c7ed6', '#155ba3'], ['#e64980', '#a61e4d'], ['#0ca678', '#087f5b'],
  ['#f76707', '#c26200'], ['#4263eb', '#2b3fa0'],
];

export function coverFor(str = '') {
  const i = [...str].reduce((a, c) => a + c.charCodeAt(0), 0) % COVER_PAIRS.length;
  return COVER_PAIRS[i];
}

export const TYPE_META = {
  exchange: { label: 'Almashish', icon: '🔄', color: 'bg-blue-500/15 text-blue-500' },
  sell: { label: 'Sotiladi', icon: '💰', color: 'bg-emerald-500/15 text-emerald-500' },
  rent: { label: 'Ijara', icon: '📅', color: 'bg-violet-500/15 text-violet-500' },
};

export const fmtSom = (n) => (n || 0).toLocaleString('ru-RU') + " so'm";

export function priceLabel(book) {
  if (book.listingType === 'exchange') return 'Almashishga';
  if (book.listingType === 'rent') return fmtSom(book.rentPrice) + ' / muddat';
  return fmtSom(book.price);
}

export const initials = (name = '?') =>
  name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

export const CITIES = ['Toshkent', 'Samarqand', 'Buxoro', 'Andijon', 'Namangan', "Farg'ona"];
export const CATEGORIES = ['Biznes', 'Psixologiya', 'Dasturlash', 'Fantastika', 'Tarix', 'Badiiy', 'Ilmiy', 'Darslik', 'Boshqa'];
export const LANGUAGES = ["O'zbek", 'Ingliz', 'Rus'];
export const CONDITIONS = ['Yangidek', 'Yaxshi', "O'rtacha", 'Eski'];
