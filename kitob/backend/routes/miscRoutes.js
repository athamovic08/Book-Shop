import { Router } from 'express';
import Book from '../models/Book.js';
import User from '../models/User.js';
import Exchange from '../models/Exchange.js';
import Notification from '../models/Notification.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

/* ---------------- Notifications ---------------- */
router.get('/notifications', protect, async (req, res, next) => {
  try {
    const items = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30);
    res.json(items);
  } catch (e) { next(e); }
});
router.put('/notifications/read', protect, async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

/* ---------------- AI Assistant (rule-based demo) ----------------
 * Scores the query against each category by matching whole words (or
 * word prefixes for stems ≥4 chars), so short keywords like "it" no
 * longer match unrelated words like "kitob". Falls back to a text
 * search over title/author/description when no category is confident.
 */

// Keys are the real categories stored on books. Each keyword is matched
// against query *tokens*, never as a raw substring of the whole query.
const CATEGORY_KEYWORDS = {
  Biznes: ['biznes', 'business', 'startup', 'startap', 'pul', 'boylik', 'invest', 'investitsiya', 'moliya', 'moliyaviy', 'iqtisod', 'tadbirkor', 'marketing', 'menejment', 'rahbar', 'lider', 'liderlik', 'muvaffaqiyat', 'karyera', 'sotuv'],
  Psixologiya: ['psixologiya', 'psychology', 'stress', 'stressni', 'odat', 'odatlar', 'habit', 'miya', 'his', 'hissiyot', 'tuyg', 'motivatsiya', 'motivation', 'motiv', 'shaxsiy', 'rivojlanish', 'fikr', 'ong', 'emotsiya', 'ruhiy', 'ilhom'],
  Dasturlash: ['dasturlash', 'dasturchi', 'dastur', 'kod', 'kodlash', 'programming', 'programmer', 'code', 'coding', 'developer', 'software', 'kompyuter', 'algoritm', 'python', 'java', 'frontend', 'backend'],
  Fantastika: ['fantastika', 'fantastik', 'fantasy', 'kosmos', 'sarguzasht', 'kelajak', 'robot', 'ilmiy-fantastik', 'antiutopiya', 'distopiya'],
  Tarix: ['tarix', 'tarixiy', 'history', 'insoniyat', 'sivilizatsiya', 'urush', 'qadimgi', 'otmish', "o'tmish", 'imperiya'],
  Badiiy: ['badiiy', 'roman', 'romanlar', 'sevgi', 'muhabbat', 'romantik', 'romantic', 'love', 'klassik', 'klassika', 'sher', "she'r", 'hikoya', 'qissa', 'adabiyot', 'drama', 'hayotiy'],
  Darslik: ['darslik', 'darsliklar', 'universitet', 'talaba', 'talabalar', 'matematika', 'fizika', 'kimyo', 'oquv', "o'quv", 'oliy', 'fan'],
};

// Human-readable label for each category (as it appears in books).
const CATEGORY_LABEL = {
  Biznes: 'Biznes', Psixologiya: 'Psixologiya', Dasturlash: 'Dasturlash',
  Fantastika: 'Fantastika', Tarix: 'Tarix', Badiiy: 'Badiiy / romantik', Darslik: 'Darslik',
};

// Words that carry no signal — ignored during text-search fallback.
const STOPWORDS = new Set(['man', 'men', 'menga', 'sen', 'senga', 'kitob', 'kitobi', 'kitoblar', 'kitoblarni',
  'kerak', 'tavsiya', 'qil', 'qiling', 'bering', 'bormi', 'bor', 'ol', 'olmoqchiman', 'izlayapman', 'oqimoqchiman',
  "o'qimoqchiman", 'yaxshi', 'biror', 'nima', 'qanday', 'uchun', 'haqida', 'boyicha', "bo'yicha", 'va', 'bilan', 'yoki']);

const tokenize = (s) => s.toLowerCase().normalize('NFC').split(/[^a-zа-яёʼ'`0-9-]+/i).filter(Boolean);

// A keyword matches a token if they're equal, or (for stems ≥4 chars)
// the token starts with the keyword — so "roman" hits "romanlar".
const matchesToken = (token, kw) => token === kw || (kw.length >= 4 && token.startsWith(kw));

function scoreCategories(tokens) {
  const scores = {};
  for (const [cat, words] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    for (const t of tokens) if (words.some((kw) => matchesToken(t, kw))) score++;
    if (score > 0) scores[cat] = score;
  }
  return scores;
}

// Detect an optional listing-type intent (exchange / sell / rent).
function detectListingType(tokens) {
  const has = (arr) => tokens.some((t) => arr.some((kw) => matchesToken(t, kw)));
  if (has(['almash', 'almashish', 'almashuv', 'swap'])) return 'exchange';
  if (has(['ijara', 'ijaraga', 'rent'])) return 'rent';
  if (has(['sotib', 'sotuv', 'xarid', 'sotilayotgan', 'buy'])) return 'sell';
  return null;
}

router.post('/ai/recommend', async (req, res, next) => {
  try {
    const raw = (req.body.query || '').trim();
    const tokens = tokenize(raw);
    const scores = scoreCategories(tokens);
    const listingType = detectListingType(tokens);

    // Best category = highest score (must be > 0 to be trusted).
    const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
    const category = best ? best[0] : null;

    // Only query by filter when we actually have a signal — an empty
    // filter would return every book and skip the text-search fallback.
    let books = [];
    if (category || listingType) {
      const baseFilter = {};
      if (category) baseFilter.category = category;
      if (listingType) baseFilter.listingType = listingType;
      books = await Book.find(baseFilter).populate('owner', 'name city').sort({ rating: -1 }).limit(4);
    }

    // Fallback 1: no category match → text search on meaningful words.
    let usedTextSearch = false;
    if (books.length === 0 && !category) {
      const terms = tokens.filter((t) => t.length >= 3 && !STOPWORDS.has(t));
      if (terms.length) {
        const rx = new RegExp(terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '')).join('|'), 'i');
        books = await Book.find({ $or: [{ title: rx }, { author: rx }, { description: rx }] })
          .populate('owner', 'name city').sort({ rating: -1 }).limit(4);
        usedTextSearch = books.length > 0;
      }
    }

    // Fallback 2: still nothing → top-rated books (drop the listingType filter too).
    let fellBack = false;
    if (books.length === 0) {
      books = await Book.find().populate('owner', 'name city').sort({ rating: -1 }).limit(4);
      fellBack = true;
    }

    const typeWord = { exchange: 'almashish', rent: 'ijara', sell: 'sotuv' }[listingType];
    let reply;
    if (category) {
      reply = `"${CATEGORY_LABEL[category]}"${typeWord ? ` (${typeWord})` : ''} yo'nalishi bo'yicha sizga mos kitoblar:`;
    } else if (usedTextSearch) {
      reply = `Siz izlagan "${raw}" bo'yicha mana bularni tavsiya qilaman:`;
    } else if (fellBack) {
      reply = raw
        ? `Aniq mos kelmadi, lekin platformadagi eng sara kitoblar mana bular. Yo'nalishni aniqroq yozing — masalan "romantik", "biznes", "dasturlash":`
        : `Mana platformadagi eng yuqori baholangan kitoblar:`;
    } else {
      reply = `Mana sizga mos kitoblar:`;
    }

    res.json({ reply, category, listingType, books });
  } catch (e) { next(e); }
});

/* ---------------- Admin dashboard ---------------- */
router.get('/admin/stats', protect, adminOnly, async (req, res, next) => {
  try {
    const [users, books, exchanges, premium] = await Promise.all([
      User.countDocuments(), Book.countDocuments(), Exchange.countDocuments(),
      User.countDocuments({ premium: true }),
    ]);
    const completed = await Exchange.countDocuments({ status: 'completed' });
    const revenue = premium * 25000 + completed * 5000; // demo formula
    const recentUsers = await User.find().sort({ createdAt: -1 }).limit(6).select('name email city createdAt');
    const recentBooks = await Book.find().sort({ createdAt: -1 }).limit(6).populate('owner', 'name');
    res.json({ users, books, exchanges, completed, premium, revenue, recentUsers, recentBooks });
  } catch (e) { next(e); }
});

export default router;
