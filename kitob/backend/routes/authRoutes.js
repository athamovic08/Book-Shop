import { Router } from 'express';
import User from '../models/User.js';
import { signToken, protect } from '../middleware/auth.js';

const router = Router();

const publicUser = (u) => ({
  _id: u._id, name: u.name, email: u.email, phone: u.phone, city: u.city,
  avatar: u.avatar, bio: u.bio, rating: u.rating, reviewsCount: u.reviewsCount,
  successfulExchanges: u.successfulExchanges, booksRead: u.booksRead,
  badges: u.badges, premium: u.premium, role: u.role,
  followers: u.followers, following: u.following, wishlist: u.wishlist,
});

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone, city, avatar } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: 'Ism, email va parol majburiy' });
    if (await User.findOne({ email }))
      return res.status(409).json({ message: 'Bu email allaqachon band' });

    const user = await User.create({ name, email, password, phone, city, avatar, badges: ['Yangi kitobxon'] });
    res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
  } catch (e) { next(e); }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Email yoki parol noto\'g\'ri' });
    res.json({ token: signToken(user._id), user: publicUser(user) });
  } catch (e) { next(e); }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => res.json({ user: publicUser(req.user) }));

export { publicUser };
export default router;
