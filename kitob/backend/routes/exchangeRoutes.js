import { Router } from 'express';
import Exchange from '../models/Exchange.js';
import Book from '../models/Book.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// POST /api/exchanges — create a swap/buy/rent request
router.post('/', protect, async (req, res, next) => {
  try {
    const { requestedBook, offeredBook, type, message } = req.body;
    const book = await Book.findById(requestedBook).populate('owner');
    if (!book) return res.status(404).json({ message: 'Kitob topilmadi' });
    if (String(book.owner._id) === String(req.user._id))
      return res.status(400).json({ message: 'O\'z kitobingizga so\'rov yuborib bo\'lmaydi' });

    const exchange = await Exchange.create({
      sender: req.user._id, receiver: book.owner._id,
      requestedBook, offeredBook: offeredBook || undefined,
      type: type || book.listingType, message,
    });
    await Notification.create({
      user: book.owner._id, type: 'exchange',
      text: `${req.user.name} "${book.title}" kitobingizga so'rov yubordi`,
      link: `/exchanges`,
    });
    res.status(201).json(exchange);
  } catch (e) { next(e); }
});

// GET /api/exchanges — my exchanges (incoming + outgoing)
router.get('/', protect, async (req, res, next) => {
  try {
    const list = await Exchange.find({ $or: [{ sender: req.user._id }, { receiver: req.user._id }] })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .populate('requestedBook', 'title image')
      .populate('offeredBook', 'title image')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (e) { next(e); }
});

// PUT /api/exchanges/:id — accept / reject / complete
router.put('/:id', protect, async (req, res, next) => {
  try {
    const { status, meetingLocation } = req.body;
    const ex = await Exchange.findById(req.params.id).populate('requestedBook');
    if (!ex) return res.status(404).json({ message: 'Topilmadi' });

    const isReceiver = String(ex.receiver) === String(req.user._id);
    const isSender = String(ex.sender) === String(req.user._id);
    if (!isReceiver && !isSender) return res.status(403).json({ message: 'Ruxsat yo\'q' });

    if (status) ex.status = status;
    if (meetingLocation) ex.meetingLocation = meetingLocation;
    await ex.save();

    if (status === 'completed') {
      await User.updateMany({ _id: { $in: [ex.sender, ex.receiver] } }, { $inc: { successfulExchanges: 1 } });
      if (ex.requestedBook) await Book.findByIdAndUpdate(ex.requestedBook._id, { status: 'completed' });
    }
    if (status === 'accepted') {
      await Notification.create({ user: ex.sender, type: 'exchange', text: `So'rovingiz qabul qilindi! Chat ochildi.`, link: '/chat' });
    }
    res.json(ex);
  } catch (e) { next(e); }
});

export default router;
