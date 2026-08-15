import mongoose from 'mongoose';

const exchangeSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    requestedBook: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    offeredBook: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
    type: { type: String, enum: ['exchange', 'sell', 'rent'], default: 'exchange' },
    message: { type: String, default: '' },
    meetingLocation: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Exchange', exchangeSchema);
