import { Router } from 'express';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = Router();
const convId = (a, b) => [String(a), String(b)].sort().join('_');

// GET /api/messages/conversations — list of people I've chatted with
router.get('/conversations', protect, async (req, res, next) => {
  try {
    const msgs = await Message.find({ $or: [{ sender: req.user._id }, { receiver: req.user._id }] })
      .sort({ createdAt: -1 })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar');
    const map = new Map();
    for (const m of msgs) {
      const other = String(m.sender._id) === String(req.user._id) ? m.receiver : m.sender;
      if (!map.has(String(other._id)))
        map.set(String(other._id), { user: other, lastMessage: m.text || '📷 Rasm', at: m.createdAt });
    }
    res.json([...map.values()]);
  } catch (e) { next(e); }
});

// GET /api/messages/:userId — conversation with a user
router.get('/:userId', protect, async (req, res, next) => {
  try {
    const messages = await Message.find({ conversation: convId(req.user._id, req.params.userId) })
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (e) { next(e); }
});

// POST /api/messages — send
router.post('/', protect, async (req, res, next) => {
  try {
    const { receiver, text, image, bookRef, location } = req.body;
    const msg = await Message.create({
      conversation: convId(req.user._id, receiver),
      sender: req.user._id, receiver, text, image, bookRef, location,
    });
    res.status(201).json(msg);
  } catch (e) { next(e); }
});

export default router;
