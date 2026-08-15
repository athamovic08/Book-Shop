import { Router } from 'express';
import Book from '../models/Book.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/books  — with filters, search, pagination
router.get('/', async (req, res, next) => {
  try {
    const { q, category, city, language, condition, type, minPrice, maxPrice, sort, page = 1, limit = 24 } = req.query;
    const filter = {};
    if (q) filter.$or = [
      { title: new RegExp(q, 'i') },
      { author: new RegExp(q, 'i') },
    ];
    if (category && category !== 'all') filter.category = category;
    if (city && city !== 'all') filter.city = city;
    if (language && language !== 'all') filter.language = language;
    if (condition && condition !== 'all') filter.condition = condition;
    if (type && type !== 'all') filter.listingType = type;
    if (minPrice || maxPrice) filter.price = { ...(minPrice && { $gte: +minPrice }), ...(maxPrice && { $lte: +maxPrice }) };

    const sortMap = { newest: { createdAt: -1 }, priceLow: { price: 1 }, priceHigh: { price: -1 }, popular: { views: -1 } };
    const books = await Book.find(filter)
      .populate('owner', 'name city avatar rating')
      .sort(sortMap[sort] || { createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(+limit);
    const total = await Book.countDocuments(filter);
    res.json({ books, total, page: +page, pages: Math.ceil(total / limit) });
  } catch (e) { next(e); }
});

// GET /api/books/meta — categories, cities for filters
router.get('/meta', async (req, res, next) => {
  try {
    const [categories, cities, languages] = await Promise.all([
      Book.distinct('category'), Book.distinct('city'), Book.distinct('language'),
    ]);
    res.json({ categories, cities, languages });
  } catch (e) { next(e); }
});

// GET /api/books/:id
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true })
      .populate('owner', 'name city avatar rating successfulExchanges reviewsCount phone');
    if (!book) return res.status(404).json({ message: 'Kitob topilmadi' });
    res.json(book);
  } catch (e) { next(e); }
});

// POST /api/books
router.post('/', protect, async (req, res, next) => {
  try {
    const book = await Book.create({ ...req.body, owner: req.user._id, city: req.body.city || req.user.city });
    res.status(201).json(book);
  } catch (e) { next(e); }
});

// PUT /api/books/:id
router.put('/:id', protect, async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Kitob topilmadi' });
    if (String(book.owner) !== String(req.user._id) && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Ruxsat yo\'q' });
    Object.assign(book, req.body);
    await book.save();
    res.json(book);
  } catch (e) { next(e); }
});

// DELETE /api/books/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Kitob topilmadi' });
    if (String(book.owner) !== String(req.user._id) && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Ruxsat yo\'q' });
    await book.deleteOne();
    res.json({ message: 'O\'chirildi' });
  } catch (e) { next(e); }
});

export default router;
