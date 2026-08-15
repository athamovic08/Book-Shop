import { Router } from 'express';
import User from '../models/User.js';
import Book from '../models/Book.js';
import Review from '../models/Review.js';
import Exchange from '../models/Exchange.js';
import { protect } from '../middleware/auth.js';
import { publicUser } from './authRoutes.js';

const router = Router();

// GET /api/users/:id — profile with books
router.get('/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Foydalanuvchi topilmadi' });
    const books = await Book.find({ owner: user._id }).sort({ createdAt: -1 });
    const reviews = await Review.find({ targetUser: user._id }).populate('author', 'name avatar').sort({ createdAt: -1 });
    res.json({ user: publicUser(user), books, reviews });
  } catch (e) { next(e); }
});

// PUT /api/users/me — update own profile
router.put('/me/update', protect, async (req, res, next) => {
  try {
    const allowed = ['name', 'phone', 'city', 'avatar', 'bio'];
    allowed.forEach((k) => { if (req.body[k] !== undefined) req.user[k] = req.body[k]; });
    await req.user.save();
    res.json({ user: publicUser(req.user) });
  } catch (e) { next(e); }
});

// POST /api/users/:id/follow
router.post('/:id/follow', protect, async (req, res, next) => {
  try {
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ message: 'Topilmadi' });
    const me = req.user;
    const i = me.following.findIndex((f) => String(f) === String(target._id));
    if (i >= 0) {
      me.following.splice(i, 1);
      target.followers = target.followers.filter((f) => String(f) !== String(me._id));
    } else {
      me.following.push(target._id);
      target.followers.push(me._id);
    }
    await me.save(); await target.save();
    res.json({ following: i < 0 });
  } catch (e) { next(e); }
});

// POST /api/users/wishlist/:bookId — toggle
router.post('/wishlist/:bookId', protect, async (req, res, next) => {
  try {
    const me = req.user;
    const i = me.wishlist.findIndex((b) => String(b) === req.params.bookId);
    if (i >= 0) me.wishlist.splice(i, 1);
    else me.wishlist.push(req.params.bookId);
    await me.save();
    res.json({ wishlist: me.wishlist, added: i < 0 });
  } catch (e) { next(e); }
});

// GET /api/users/me/wishlist
router.get('/me/wishlist', protect, async (req, res, next) => {
  try {
    const me = await req.user.populate({ path: 'wishlist', populate: { path: 'owner', select: 'name city avatar' } });
    res.json(me.wishlist);
  } catch (e) { next(e); }
});

// POST /api/users/:id/review
router.post('/:id/review', protect, async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ message: 'Topilmadi' });
    await Review.create({ author: req.user._id, targetUser: target._id, rating, comment });
    // recompute avg
    const reviews = await Review.find({ targetUser: target._id });
    target.reviewsCount = reviews.length;
    target.rating = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
    await target.save();
    res.status(201).json({ rating: target.rating, reviewsCount: target.reviewsCount });
  } catch (e) { next(e); }
});

export default router;
