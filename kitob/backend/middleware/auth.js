import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export function signToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'dev-secret', {
    expiresIn: process.env.JWT_EXPIRES || '30d',
  });
}

export async function protect(req, res, next) {
  try {
    let token;
    const header = req.headers.authorization;
    if (header && header.startsWith('Bearer ')) token = header.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Avtorizatsiya talab qilinadi' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: 'Foydalanuvchi topilmadi' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Yaroqsiz token' });
  }
}

export function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin')
    return res.status(403).json({ message: 'Faqat admin uchun' });
  next();
}

// Attaches req.user if a valid token exists, but never blocks the request.
export async function optionalAuth(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (header?.startsWith('Bearer ')) {
      const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET || 'dev-secret');
      req.user = await User.findById(decoded.id);
    }
  } catch { /* ignore */ }
  next();
}

export const errorHandler = (err, req, res, next) => {
  console.error('API error:', err.message);
  if (err.code === 11000) return res.status(409).json({ message: 'Bu email allaqachon ro\'yxatdan o\'tgan' });
  res.status(err.status || 500).json({ message: err.message || 'Server xatosi' });
};
