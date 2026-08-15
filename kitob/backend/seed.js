import dotenv from 'dotenv';
import User from './models/User.js';
import Book from './models/Book.js';
import Review from './models/Review.js';

dotenv.config();

const CITY_COORDS = {
  Toshkent: [41.311, 69.24], Samarqand: [39.654, 66.975], Buxoro: [39.767, 64.421],
  Andijon: [40.783, 72.344], Namangan: [40.998, 71.672], "Farg'ona": [40.386, 71.787],
};

const jitter = (v) => v + (Math.random() - 0.5) * 0.08;

const USERS = [
  { name: 'Admin Kitob', email: 'admin@kitob.uz', password: 'admin123', city: 'Toshkent', role: 'admin', premium: true, badges: ['Book Master', 'Admin'], avatar: '' },
  { name: 'Aziz Karimov', email: 'aziz@kitob.uz', password: 'test123', city: 'Toshkent', successfulExchanges: 24, booksRead: 58, rating: 4.9, badges: ['Gold Reader'] },
  { name: 'Malika Yusupova', email: 'malika@kitob.uz', password: 'test123', city: 'Samarqand', successfulExchanges: 12, booksRead: 31, rating: 4.7, badges: ['Silver Reader'] },
  { name: 'Bekzod Toshmatov', email: 'bekzod@kitob.uz', password: 'test123', city: 'Buxoro', successfulExchanges: 8, booksRead: 19, rating: 4.6, badges: ['Bronze Reader'] },
  { name: 'Dilnoza Rahimova', email: 'dilnoza@kitob.uz', password: 'test123', city: 'Andijon', successfulExchanges: 15, booksRead: 40, rating: 4.8, badges: ['Silver Reader'] },
];

// `isbn` is used to pull a real cover image from OpenLibrary (see coverUrl below).
// Books without an isbn (e.g. local Uzbek titles) keep the gradient placeholder.
const BOOKS = [
  { title: 'Atomic Habits', author: 'James Clear', category: 'Biznes', language: 'Ingliz', condition: 'Yaxshi', listingType: 'exchange', isbn: '9780735211292', description: 'Kichik odatlar orqali katta natijalarga erishish haqidagi bestseller.' },
  { title: 'Deep Work', author: 'Cal Newport', category: 'Biznes', language: 'Ingliz', condition: 'Yangidek', listingType: 'sell', price: 89000, isbn: '9781455586691', description: "Diqqatni jamlab, chuqur ishlash san'ati." },
  { title: 'Sapiens', author: 'Yuval Noah Harari', category: 'Tarix', language: "O'zbek", condition: 'Yaxshi', listingType: 'sell', price: 120000, isbn: '9780062316097', description: 'Insoniyatning qisqacha tarixi.' },
  { title: 'Zero to One', author: 'Peter Thiel', category: 'Biznes', language: 'Ingliz', condition: 'Yaxshi', listingType: 'exchange', isbn: '9780804139298', description: 'Startaplar va kelajakni qurish haqida.' },
  { title: 'The Lean Startup', author: 'Eric Ries', category: 'Biznes', language: 'Ingliz', condition: "O'rtacha", listingType: 'rent', rentPrice: 25000, isbn: '9780307887894', description: 'Zamonaviy biznesni tez sinovdan o\'tkazish.' },
  { title: 'Clean Code', author: 'Robert C. Martin', category: 'Dasturlash', language: 'Ingliz', condition: 'Yangidek', listingType: 'sell', price: 150000, isbn: '9780132350884', description: 'Toza va sifatli kod yozish tamoyillari.' },
  { title: 'The Pragmatic Programmer', author: 'Andrew Hunt', category: 'Dasturlash', language: 'Ingliz', condition: 'Yaxshi', listingType: 'exchange', isbn: '9780201616224', description: 'Amaliy dasturchi bo\'lish yo\'li.' },
  { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', category: 'Psixologiya', language: "O'zbek", condition: 'Yaxshi', listingType: 'sell', price: 110000, isbn: '9780374533557', description: 'Miyaning ikki tizimi va qaror qabul qilish.' },
  { title: 'The Power of Habit', author: 'Charles Duhigg', category: 'Psixologiya', language: 'Ingliz', condition: 'Yaxshi', listingType: 'rent', rentPrice: 20000, isbn: '9780812981605', description: 'Odatlar qanday ishlaydi va ularni o\'zgartirish.' },
  { title: 'Dune', author: 'Frank Herbert', category: 'Fantastika', language: 'Ingliz', condition: "O'rtacha", listingType: 'exchange', isbn: '9780441172719', description: 'Klassik ilmiy-fantastik epik.' },
  { title: '1984', author: 'George Orwell', category: 'Fantastika', language: "O'zbek", condition: 'Yaxshi', listingType: 'sell', price: 75000, isbn: '9780451524935', description: 'Distopik dunyoning mash\'hur romani.' },
  { title: "O'tkan kunlar", author: 'Abdulla Qodiriy', category: 'Badiiy', language: "O'zbek", condition: 'Yangidek', listingType: 'exchange', description: 'O\'zbek adabiyotining durdona asari.' },
  { title: 'Rich Dad Poor Dad', author: 'Robert Kiyosaki', category: 'Biznes', language: "O'zbek", condition: 'Yaxshi', listingType: 'sell', price: 85000, isbn: '9781612680194', description: 'Moliyaviy savodxonlik haqida.' },
  { title: 'Mehrobdan chayon', author: 'Abdulla Qodiriy', category: 'Badiiy', language: "O'zbek", condition: 'Yaxshi', listingType: 'rent', rentPrice: 15000, description: 'Tarixiy roman.' },
  { title: 'Ego is the Enemy', author: 'Ryan Holiday', category: 'Psixologiya', language: 'Ingliz', condition: 'Yaxshi', listingType: 'exchange', isbn: '9781591847816', description: 'Ego bilan kurashish falsafasi.' },
  { title: 'Oliy matematika', author: 'N. Piskunov', category: 'Darslik', language: "O'zbek", condition: "O'rtacha", listingType: 'rent', rentPrice: 30000, description: 'Universitet darsligi.' },
];

// OpenLibrary cover by ISBN (large). Returns '' when there is no isbn.
const coverUrl = (isbn) => (isbn ? `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg` : '');

export async function runSeed(force = false) {
  const count = await Book.countDocuments();
  if (count > 0 && !force) return;
  if (force) { await Promise.all([User.deleteMany({}), Book.deleteMany({}), Review.deleteMany({})]); }

  console.log('🌱  Seeding demo data...');
  const created = [];
  for (const u of USERS) {
    const doc = await User.create(u); // password hashed by pre-save hook
    created.push(doc);
  }
  const owners = created.slice(1); // exclude admin as owner

  for (let i = 0; i < BOOKS.length; i++) {
    const b = BOOKS[i];
    const owner = owners[i % owners.length];
    const [lat, lng] = CITY_COORDS[owner.city] || CITY_COORDS.Toshkent;
    await Book.create({
      ...b, owner: owner._id, city: owner.city,
      image: coverUrl(b.isbn),
      lat: jitter(lat), lng: jitter(lng),
      rating: +(4.2 + Math.random() * 0.8).toFixed(1),
      views: Math.floor(Math.random() * 200),
    });
  }

  // a few reviews
  await Review.create({ author: owners[0]._id, targetUser: owners[1]._id, rating: 5, comment: 'Zo\'r kitobxon, kitob toza holatda edi!' });
  await Review.create({ author: owners[1]._id, targetUser: owners[0]._id, rating: 5, comment: 'Tez va ishonchli almashuv. Rahmat!' });

  console.log(`🌱  Seeded ${USERS.length} users and ${BOOKS.length} books.`);
  console.log('    Login: aziz@kitob.uz / test123  ·  Admin: admin@kitob.uz / admin123');
}

// allow `npm run seed` to force reseed
if (process.argv[1]?.includes('seed.js')) {
  const { connectDB } = await import('./config/db.js');
  await connectDB();
  await runSeed(true);
  process.exit(0);
}
